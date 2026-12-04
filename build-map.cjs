// Keep WebGL dependencies local so the published map requires no CDN.
const fs = require('node:fs');
fs.mkdirSync('dist/vendor', {recursive:true});
for (const name of ['three.module.min.js', 'three.core.min.js']) {
  fs.copyFileSync('node_modules/three/build/'+name, 'dist/vendor/'+name);
}
fs.copyFileSync('node_modules/three/LICENSE', 'dist/vendor/THREE-LICENSE.txt');
