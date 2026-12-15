# Reading Week · Independent Steam-style preview

## Host the page

Upload the contents of `site/store/` to a static HTTPS host. The HTML, CSS, JavaScript, both gameplay previews, the two full film masters, artwork, screenshots, transcripts, credits and interactive media kit are all included. The library and media kit sections open from `#library` and `#kit`.

When you also have the game, uploading the complete `site/` folder places the game at `game/` and this page at `store/`. Keep the slash on both directory URLs. The two Play buttons use `../game/` by default.

**Hosting separately?** In `site/store/index.html` replace both occurrences of `href="../game/"` with the full public URL of your game. Apply the same change to `store-source/store/index.html` before rebuilding. If the page moves to the root domain, use your actual game URL here too. For social previews set the og:image path to the absolute public URL of art/main.jpg. The original preview has a noindex directive. Remove it when you want the page indexed.

From the folder containing this document you can run

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory site
```

Visit http://127.0.0.1:8000/store/ and http://127.0.0.1:8000/store/#kit . On Windows use `py -3` instead of `python3`. A local HTTP server allows modules and file requests to work.

## Media and integrity

* Serve all files from one origin. Keep .js as text/javascript, .css as text/css, .mp4 as video/mp4 with byte ranges, and .bin as application/octet-stream. Use static file hosting with directory indexes. Avoid rewriting missing files to index.html.
* Turn off automatic image resizing, transcoding or minification for files in the media kit. The downloader checks lengths and CRC-32 against `inventory.js`.
* Each trailer has a 720p preview and a 1080p master. The paired files in `film/` named week-a.bin and week-b.bin form one complete MP4 in that order. The wish pair forms the second one. The Media kit tab reassembles them automatically and can download all 36 press files as one ZIP.
* Preserve the soundtrack attributions next to each film and keep all files in text/. Read `site/store/text/checklist.txt` before any commercial or Steam publication. This is an independent preview. It has no live Steam account, checkout, product ID or submission attached.
* Before editing, run `python3 verify.py` from the folder containing this document to check the extracted files against the supplied SHA-256 manifests.

## Edit and rebuild

You may edit the page directly. The source templates, texts and inventory generator live in `store-source/`. The full-size source assets are shared with the prebuilt site to avoid storing a second copy. Keep `site/store/` in place. For a fresh rebuild use Python 3.10+ with Pillow.

```sh
cd store-source
python3 -m pip install -r requirements.txt
python3 build.py
```

The build creates `store-source/dist/`. Rebuild after changing press assets or copy so the inventory has current file lengths and checksums. If you replace a trailer master, update its hash and shot descriptions in build.py and its credits and checklist. Copy the resulting dist contents into `site/store/` to deploy that edition.
