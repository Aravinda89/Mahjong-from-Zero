// Run this after changing any css or js file, before you commit:  node tests/stamp.js
//
// 1. Gives each file in index.html a version, like js/play.js?v=1a2b3c4d. The version changes when the file
//    changes, so a browser never mixes a new page with an old saved file.
// 2. Lists every Chinese character we use in the web font link, because the font is cut down to those.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const at = f => path.join(__dirname, '..', f);
const read = f => fs.readFileSync(at(f), 'utf8').replace(/\r\n/g, '\n');

function stamped() {
  const chars = [...new Set(read('js/terms.js').match(/[\u4e00-\u9fff]/g))].sort().join('');
  return read('index.html')
    .replace(/((?:src|href)=")((?:js|css)\/[\w.-]+)(?:\?v=\w+)?"/g, (_, a, f) => `${a}${f}?v=${crypto.createHash('sha1').update(read(f)).digest('hex').slice(0, 8)}"`)
    .replace(/(family=Noto\+Serif\+SC[^"]*&text=)[^"]*/, (_, a) => a + chars);
}

if (require.main === module) {
  const now = stamped(), changed = now !== read('index.html');
  if (changed) fs.writeFileSync(at('index.html'), now);
  console.log(changed ? 'index.html updated.' : 'index.html was already up to date.');
}
module.exports = { stamped, read };
