// Run only in the temporary export. Keep the same app identity across weekly installs.
const fs = require('node:fs');
const path = require('node:path');
const { randomBytes } = require('node:crypto');

if (!fs.existsSync('.uncovr-iphone-export')) throw Error('Use Install-UNCOVR.command');
const idDir = path.join(require('node:os').homedir(), 'Library', 'Application Support', 'UNCOVR');
const idPath = path.join(idDir, 'personal-app-id');
fs.mkdirSync(idDir, { recursive: true });
if (!fs.existsSync(idPath)) {
  fs.writeFileSync(idPath, randomBytes(8).toString('hex'), { flag: 'wx' });
}
const id = fs.readFileSync(idPath, 'utf8').trim();
if (!/^[0-9a-f]{16}$/.test(id)) throw Error('Invalid UNCOVR identifier at ' + idPath);
const config = require('../app.json');
config.expo.ios.bundleIdentifier = 'ca.uncovr.personal.p' + id;
config.expo.scheme = 'uncovr-pilot';
fs.writeFileSync('app.json', JSON.stringify(config, null, 2) + '\n');
