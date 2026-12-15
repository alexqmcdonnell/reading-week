// ZIP32, stored entries. The trailers, PNG and JPEG files are compressed
// already. Keep their bytes unchanged and assemble the ZIP from Blob slices.
const limit = 0xffffffff
const block = 512 * 1024
const table = Uint32Array.from({length: 256}, (_, i) => {
  for (let j = 0; j < 8; ++j) i = (i >>> 1) ^ (i & 1 ? 0xedb88320 : 0)
  return i
})

function segment(s) {
  return typeof s === 'string' && s.length > 0 && s.length <= 255 &&
    !/[^\x20-\x7e]|[\\/:*?"<>|]|[. ]$/.test(s) &&
    !/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\.|$)/i.test(s)
}

function local(href) {
  if (typeof href !== 'string' || !href || href.trim() !== href ||
      /^(?:\/\/|[a-z][a-z0-9+.-]*:)|[\0-\x1f\\]/i.test(href)) return false
  const path = href.split(/[?#]/, 1)[0]
  return path && !/(^|\/)(\.|%2e){2}(\/|$)|%(2f|5c)/i.test(path)
}

function describe({src, name, size, crc32}) {
  // Snapshot every source before the first request. A bad final piece
  // should fail before we start downloading the first trailer.
  const sources = Array.isArray(src) ? [...src] : [src]
  if (!sources.length || !sources.every(local)) throw new Error('Expected a local asset')
  if (typeof name !== 'string' || name.length > 65535 || !name.split('/').every(segment))
    throw new Error('Unsafe archive path')
  if (size != null && (!Number.isSafeInteger(size) || size < 0))
    throw new Error('Invalid size for ' + name)
  if (crc32 != null && (!Number.isInteger(crc32) || crc32 < 0 || crc32 > limit))
    throw new Error('Invalid checksum for ' + name)
  // A store link can use just the filename while the ZIP adds a folder.
  // Only join reads with identical content checks and MIME behaviour.
  const id = JSON.stringify([sources, size, crc32, /\.mp4$/i.test(name), /\.html?$/i.test(name)])
  return {sources, name, size, crc32, id}
}

function manifest(root, files) {
  if (!segment(root) || !Array.isArray(files) || !files.length || files.length >= 65535)
    throw new Error('Invalid archive name or file count')
  const encoder = new TextEncoder()
  const paths = new Set()
  const dirs = new Set()
  let overhead = 22 // end of central directory
  let declared = 0
  const entries = files.map(input => {
    const entry = describe(input)
    const {name, size} = entry
    if (root.length + name.length + 1 > 65535) throw new Error('Unsafe archive path')
    const key = name.toLowerCase()
    if (paths.has(key) || dirs.has(key)) throw new Error('Conflicting archive path ' + name)
    paths.add(key)
    for (let i = key.indexOf('/'); i >= 0; i = key.indexOf('/', i + 1)) {
      const dir = key.slice(0, i)
      if (paths.has(dir)) throw new Error('Conflicting archive path ' + name)
      dirs.add(dir)
    }
    const path = encoder.encode(root + '/' + name)
    overhead += 30 + 46 + 2 * path.length
    declared += size || 0
    if (overhead + declared >= limit) throw new Error('Archive too large')
    return {...entry, path}
  })
  const total = entries.every(e => e.size != null) ? declared : 0
  return {entries, overhead, total}
}

async function scan(file, visit) {
  for (let i = 0; i < file.size; i += block)
    visit(new Uint8Array(await file.slice(i, i + block).arrayBuffer()), file.size)
}

// Commit small blocks to immutable Blob storage as they arrive. Avoid a
// second JS buffer spanning a trailer. The fallback scans a native Blob.
async function part(src, name, remaining, visit) {
  const response = await fetch(src, {
    mode: 'same-origin', credentials: 'same-origin', redirect: 'error', cache: 'no-store'
  })
  const header = key => response.headers?.get?.(key)
  const length = header('content-length')
  const encoded = header('content-encoding')
  const expected = length && (!encoded || encoded === 'identity') ? Number(length) : null
  const html = /\btext\/html\b/i.test(header('content-type')) && !/\.html?$/i.test(name)
  const failed = !response.ok || (response.status != null && response.status !== 200)
  if (failed || html || expected > remaining) {
    await response.body?.cancel?.()
    if (failed) throw new Error('HTTP ' + response.status)
    if (html) throw new Error('Unexpected web page')
    throw new Error('Archive too large')
  }
  let count = 0
  function accept(bytes) {
    count += bytes.byteLength
    if (count > remaining) throw new Error('Archive too large')
    if (expected != null && count > expected) throw new Error('Size mismatch')
    visit(bytes, expected)
  }
  let file
  if (response.body?.getReader) {
    const reader = response.body.getReader()
    const blobs = [], chunks = []
    let held = 0
    function flush() {
      if (held) blobs.push(new Blob(chunks))
      held = chunks.length = 0
    }
    try {
      for (;;) {
        const {done, value} = await reader.read()
        if (done) break
        for (let i = 0; i < value.length;) {
          const slice = value.subarray(i, i + block - held)
          accept(slice)
          chunks.push(slice)
          held += slice.length
          i += slice.length
          if (held === block) flush()
        }
      }
    } catch (error) {
      await reader.cancel().catch(() => {})
      throw error
    } finally {
      reader.releaseLock()
    }
    flush()
    file = new Blob(blobs, {type: header('content-type') || ''})
  } else {
    file = await response.blob()
    await scan(file, accept)
  }
  if ((expected != null && count !== expected) || count !== file.size) throw new Error('Size mismatch')
  return file
}

// CRC and size span all pieces in order. A piece's HTTP length applies
// only to that response. Repeated paths reuse the same immutable bytes.
async function assemble({sources, name, size, crc32}, remaining, report) {
  const pieces = []
  const seen = new Map()
  let crc = -1, count = 0
  for (const [i, src] of sources.entries()) {
    const before = count
    function consume(bytes, length) {
      count += bytes.byteLength
      if (count > remaining) throw new Error('Archive too large')
      if (size != null && count > size) throw new Error('Size mismatch')
      for (let j = 0; j < bytes.length; ++j)
        crc = (crc >>> 8) ^ table[(crc ^ bytes[j]) & 255]
      if (size) report(count / size)
      else if (length) report((i + (count - before) / length) / sources.length)
    }
    try {
      let piece = seen.get(src)
      if (piece) await scan(piece, consume)
      else {
        piece = await part(src, name, remaining - before, consume)
        seen.set(src, piece)
      }
      pieces.push(piece)
    } catch (error) {
      if (sources.length === 1) throw error
      throw new Error('Part ' + (i + 1) + '/' + sources.length + ' — ' + error.message, {cause: error})
    }
    if (!size) report((i + 1) / sources.length)
  }
  crc = ~crc >>> 0
  if (size != null && count !== size) throw new Error('Size mismatch')
  if (crc32 != null && crc !== crc32) throw new Error('Checksum mismatch')
  const type = /\.mp4$/i.test(name) ? 'video/mp4' : pieces[0].type
  const file = new Blob(pieces, {type})
  if (count !== file.size) throw new Error('Size mismatch')
  return {file, crc}
}

// Share concurrent requests from the ZIP and the single-file link.
// Drop the promise (including any rejection) as soon as it settles.
const pending = new Map()
async function asset(entry, remaining, progress) {
  let task = pending.get(entry.id)
  if (!task) {
    task = {views: new Set(), ratio: 0}
    task.promise = assemble(entry, remaining, ratio => {
      task.ratio = ratio
      for (const view of task.views) view(ratio)
    }).finally(() => pending.delete(entry.id))
    pending.set(entry.id, task)
  }
  let failed
  function observe(ratio) {
    // One interrupted progress display must not cancel another reader.
    try { progress(ratio) } catch (error) { failed = error; task.views.delete(observe) }
  }
  task.views.add(observe)
  observe(task.ratio)
  try {
    const result = await task.promise
    if (failed) throw failed
    return result
  } catch (error) {
    throw new Error(entry.name + ' — ' + error.message, {cause: error})
  } finally {
    task.views.delete(observe)
  }
}

function headers(path, size, crc, stamp, offset) {
  const local = new Uint8Array(30 + path.length)
  const l = new DataView(local.buffer)
  l.setUint32(0, 0x04034b50, true)
  l.setUint16(4, 20, true)
  l.setUint32(10, stamp, true)
  l.setUint32(14, crc, true)
  l.setUint32(18, size, true)
  l.setUint32(22, size, true)
  l.setUint16(26, path.length, true)
  local.set(path, 30)

  const central = new Uint8Array(46 + path.length)
  const c = new DataView(central.buffer)
  c.setUint32(0, 0x02014b50, true)
  c.setUint16(4, 20, true)
  central.set(local.subarray(4, 30), 6) // identical flags, time, CRC, lengths
  c.setUint32(42, offset, true)
  central.set(path, 46)
  return {local, central}
}

function end(count, length, offset) {
  const result = new Uint8Array(22)
  const v = new DataView(result.buffer)
  v.setUint32(0, 0x06054b50, true)
  v.setUint16(8, count, true)
  v.setUint16(10, count, true)
  v.setUint32(12, length, true)
  v.setUint32(16, offset, true)
  return result
}

function meter(callback) {
  let last = 0
  callback(0)
  return ratio => {
    if (ratio < 1 && ratio >= last + .001) callback(last = ratio)
  }
}

// src can be a local href or an ordered list of parts. Metadata always
// describes the reconstructed file. Completion follows integrity checks.
export async function readFile(entry, progress = () => {}) {
  const source = describe(entry)
  const {file} = await asset(source, Number.MAX_SAFE_INTEGER, meter(progress))
  progress(1)
  return file
}

// files = [{src, name, size?, crc32?}]. size counts decoded asset bytes.
// When every size is present progress is byte-based, otherwise file-based.
export async function bundle(rootName, files, onprogress = () => {}) {
  const {entries, overhead, total} = manifest(rootName, files)
  const now = new Date()
  const stamp = ((now.getFullYear() - 1980) << 25) | ((now.getMonth() + 1) << 21) |
    (now.getDate() << 16) | (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1)
  const parts = [], index = []
  const included = new Map()
  let bytes = 0, offset = 0
  const report = meter(onprogress)
  for (const entry of entries) {
    const remaining = limit - 1 - overhead - bytes
    // A shared artwork asset can appear under two Steamworks names.
    const record = included.get(entry.id) ?? await asset(entry, remaining, ratio => {
      if (ratio < 1) report(total ? (bytes + ratio * entry.size) / total : (index.length + ratio) / entries.length)
    })
    included.set(entry.id, record)
    const {file, crc} = record
    if (file.size > remaining) throw new Error('Archive too large')
    const {local, central} = headers(entry.path, file.size, crc, stamp, offset)
    parts.push(local, file)
    index.push(central)
    bytes += file.size
    offset += local.length + file.size
    report(total ? bytes / total : index.length / entries.length)
  }
  const directorySize = index.reduce((n, header) => n + header.length, 0)
  const footer = end(index.length, directorySize, offset)
  const zip = new Blob([...parts, ...index, footer], {type: 'application/zip'})
  if (zip.size !== overhead + bytes) throw new Error('Archive size mismatch')
  onprogress(1)
  return zip
}
