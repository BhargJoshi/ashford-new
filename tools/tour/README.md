# Take a Look Inside (3D tour)

- Page: `public/take-a-look-inside.html`
- Model, textures, pictures and the built script: `public/assets/inside/`
- Source of the script: `inside.js` in this folder

Rebuild after editing the source:

```
npm i three@0.188.0 esbuild
npx esbuild tools/tour/inside.js --bundle --minify --format=esm --outfile=public/assets/inside/inside.js
```

Maroon and cream is the default. `?theme=navy` shows the navy version.
`scene.bin.gz` is the building model, gzipped. It is baked in Blender and not edited by hand.
