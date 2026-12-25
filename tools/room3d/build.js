// Builds app/room3d.js from this folder. Needs three and esbuild, which the game itself does not:
//   npm install --no-save three@0.188 esbuild && node tools/room3d/build.js
const path = require('path'), out = path.join(__dirname, '../../app/room3d.js');
require('esbuild').build({ entryPoints: [path.join(__dirname, 'room.js')], bundle: true, nodePaths: (process.env.NODE_PATH || '').split(':').filter(Boolean), minify: true, format: 'iife', globalName: 'Room3D', target: 'es2020', legalComments: 'inline', outfile: out, banner: { js: '// The living room of the 3D styles. Built by tools/room3d/build.js from tools/room3d/. Contains three.js (MIT License, © 2010-2024 three.js authors).' } }).then(() => console.log('app/room3d.js', Math.round(require('fs').statSync(out).size / 1024) + ' KB'));
