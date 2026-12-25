# WayGo v3: speaker + 3D motion graphics

`main.js` is one three.js scene: speaker plate, matte cut-out, and 3D objects placed behind and in front of him.

1. Extract each clip to `v/<A-D>/%04d.jpg` (1080x1920, 30 fps), run `matte.py` for `m/<A-D>`.
2. Put `truck.glb` and `trailer.glb` next to those folders.
3. Bundle `main.js` with esbuild (`three`, `opentype.js`, `@pmndrs/assets`; point three's TTFLoader at the local `opentype.js`) to `bundle.js`, global name `V3`.
4. `node render.cjs <assets> <out> 2 <from:to>`, `python3 audio.py A B C D out.wav` (needs `pyrnnoise`), then average the 2 subframes with ffmpeg `tmix`.

3D models (CC BY 4.0, modified: recoloured, wheels and branding added):
- "caminhao-peterbilt-389" by le00_S1lv2, https://sketchfab.com/3d-models/1fd55d3c7f99486fa8aa8babca69a5cd
- "Semi Trailer" by NoblecatSoft, https://sketchfab.com/3d-models/f507a422e9344e76934c5fbf06eb81d7
