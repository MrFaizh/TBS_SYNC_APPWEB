const fs = require('fs');
const base = process.env.API_BASE || '/api/rpc';
fs.writeFileSync('public/config.js', 'window.SAWITSYNC_CONFIG = { API_BASE: ' + JSON.stringify(base) + ' };\\n');
