// The PHP endpoint uses the same approved edition and benefits as the website.
import fs from 'node:fs';
import vm from 'node:vm';
const context = {window: {}};
vm.runInNewContext(fs.readFileSync('dist/edition.js', 'utf8'), context, {timeout: 1000});
const config = context.window.IJSBAAN;
const editions = config.editions.map(({id, place, season}) => ({id, place, season}));
const edition = editions.find(e => e.id === config.activeEdition);
const applicationEdition = editions.find(e => e.id === config.applicationEdition);
if (!edition || !applicationEdition) throw new Error('Controleer de edities voor het sponsoroverzicht en de aanvragen.');
const content = JSON.stringify({
  edition, applicationEdition, editions, packages: config.sponsorPackages
}, null, 2) + '\n';
const target = 'server/catalog.json';
if (process.argv.includes('--check')) {
  if (fs.readFileSync(target, 'utf8') !== content) throw new Error('Werk server/catalog.json bij met node scripts/update_sponsor_catalog.mjs');
} else fs.writeFileSync(target, content);
