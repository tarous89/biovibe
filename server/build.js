// Nothing is compiled. The build only makes sure that every file the browser gets can be read by a browser.
const fs = require('fs'), path = require('path'), vm = require('vm'), dir = path.join(__dirname, '../app'); let n = 0;
for (const m of fs.readFileSync(path.join(dir, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { new vm.Script(fs.readFileSync(path.join(dir, m[1]), 'utf8'), { filename: m[1] }); n++; }
console.log(`${n} scripts are fine`);
