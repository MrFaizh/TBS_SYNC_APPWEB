// Membangun folder gas/ dari satu sumber kebenaran (lib/ + public/): Core.gs, Seed.gs, index.html
const fs = require('fs'), path = require('path'), r = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8'), w = (p, s) => fs.writeFileSync(path.join(__dirname, '..', p), s);
w('gas/Core.gs', r('lib/core.js'));
w('gas/Seed.gs', 'var SEED = ' + r('lib/seed.json').trim() + ';\n');
const api = r('public/js/api.js'), html = r('public/index.html')
  .replace('<script src="config.js"></script>', "<script>window.SAWITSYNC_API = '<?= url ?>';</script>")
  .replace('<script src="js/api.js"></script>', () => '<script>\n' + api + '\n</script>');
w('gas/index.html', html);
console.log('gas/ dibangun: Core.gs, Seed.gs, index.html');
