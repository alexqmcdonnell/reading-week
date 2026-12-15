// With a single entry the browser can begin compiling while still downloading.
// The same complete ES modules remain the source of every publication.
import fs from 'node:fs/promises'
import path from 'node:path'
import {createRequire} from 'node:module'
const req=createRequire(process.env.BUILDER_HOME?path.join(process.env.BUILDER_HOME,'package.json'):import.meta.url)
const {build}=req('esbuild-wasm')
const files=await fs.readdir('src',{recursive:true,withFileTypes:true})
let count=0,modules=0
for(const d of files)if(d.isFile()){
  const s=path.join(d.parentPath||d.path,d.name),r=path.relative('src',s),o=path.join('dist',r)
  if(r.endsWith('.js')){modules++;continue}
  if(r==='index.html')continue
  if(!/\.(bin|webp|svg|land|mp3|woff2|txt|ttf|css)$/.test(r))throw Error('Review static file '+r)
  await fs.mkdir(path.dirname(o),{recursive:true})
  await fs.copyFile(s,o);count++
}
const r=await build({entryPoints:['src/main.js'],outfile:'dist/week.js',target:['es2022','safari16'],
  bundle:true,format:'esm',charset:'utf8',legalComments:'inline',minify:true,metafile:true})
const html=(await fs.readFile('src/index.html','utf8'))
  .replace('./main.js','./week.js')
  .replace('./vendor/three.module.js','./week.js')
  .replace('<link rel="stylesheet"','<link rel="preload" href="./isle.land" as="fetch" crossorigin>\n<link rel="stylesheet"')
await fs.writeFile('dist/index.html',html)
if(!html.includes('type="module" src="./week.js"'))throw Error('Entry script not replaced')
const a=r.metafile.outputs['dist/week.js']
console.log(JSON.stringify({resources:count+2,modules,inputs:Object.keys(a.inputs).length,script:a.bytes,external:a.imports}))
if(a.imports.length)throw Error('Network import')

