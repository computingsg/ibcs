/* Every kind of fresh question, for the checks: site/fresh.js with the script of each flat that has its own in
   site/fresh/. In a browser a page loads only the script of the flat that it shows. */
'use strict';
const fs = require('fs');
const path = require('path');
const site = path.join(__dirname, '..', 'site');
const FRESH = require(path.join(site, 'fresh.js'));
const folder = path.join(site, 'fresh');
FRESH.doors = fs.existsSync(folder) ? fs.readdirSync(folder).filter(f => /^[a-d]\d-\d{4}\.js$/.test(f)).sort().map(f => f.slice(0, -3)) : [];   // such as b3-0101
for (const door of FRESH.doors) require(path.join(folder, door + '.js'))(FRESH.kit);
module.exports = FRESH;
