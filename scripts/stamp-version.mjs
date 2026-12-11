// Adds ?v=<version> to every link between the portal's own scripts and styles, so a browser
// fetches fresh files right after a deploy instead of mixing cached old modules with new ones
// (GitHub Pages lets browsers keep each file for 10 minutes).
// Run only on the copy that gets deployed (see .github/workflows/pages.yml), never on the repo:
//   node scripts/stamp-version.mjs <version>
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

// Pages and modules of the current portal (platform/ is the ideology page, germ.js its shared schema). buildings/ is the old prototype and is left as is;
// house-model/vendor/three.min.js never changes, so its link stays unversioned.
export const files = [
  'index.html', 'house-runtime.html', 'house-model/index.html', 'platform/index.html',
  'app.js', 'locale.js', 'taxonomy.js', 'germ.js', 'genome.js', 'patterns.js', 'life-log.js',
  'morphogenesis/page.js', 'morphogenesis/genes.js', 'morphogenesis/field.js',
  'morphogenesis/ledger.js', 'morphogenesis/grow.js', 'morphogenesis/masonry.js',
  'morphogenesis/thermal.js', 'morphogenesis/house3d.js', 'morphogenesis/story.js', 'morphogenesis/schedule.js', 'bees/index.html', 'bees/birth.js', 'bees/assemble.js', 'bees/random.js', 'cloud-dna/egregor.js', 'bees/life/index.html', 'bees/life/forest.html', 'bees/life/forest-page.js', 'bees/life/charts.js', 'bees/life/worlds.js', 'bees/life/forest.js', 'bees/life/forest-life.js', 'bees/life/page.js', 'bees/life/experiment.js', 'bees/life/world.js', 'bees/life/traits.js', 'bees/life/live.js', 'bees/life/inherit.js', 'bees/body.js', 'bees/db-01/genome.js', 'morphogenesis/schependomlaan/genome.js', 'tutorial.js', 'research.js', 'examples.js', 'models.js', 'supabase-backend.js',
  'house-model/app.js', 'house-model/bridge.js', 'house-model/check.js', 'house-model/graph.js',
  'house-model/house3d.js', 'house-model/i18n.js', 'house-model/suggest.js', 'house-model/view.js', 'house-model/view3d.js'
];

export function stamp(text, name, version) {
  const v = encodeURIComponent(version);
  if (name.endsWith('.html')) {
    // href="./styles.css", src="app.js" — relative links to our own .js / .css only.
    return text.replace(/\b(href|src)="(?![a-z][a-z0-9+.-]*:|\/\/|#)([^"?#]+\.(?:js|css))"/gi,
      (_, attr, path) => attr + '="' + path + '?v=' + v + '"')
      // inline <script type="module">: import ... from "../germ.js"
      .replace(/(\bfrom\s+)(['"])(\.\.?\/[^'"?]+\.js)\2/g, (_, lead, quote, path) => lead + quote + path + '?v=' + v + quote);
  }
  let out = text.replace(/(\bfrom\s+|\bimport\s*\(\s*)(['"])(\.\.?\/[^'"?]+\.js)\2/g,
    (_, lead, quote, path) => lead + quote + path + '?v=' + v + quote);
  // The Living House helper page opened from the portal (link and passport iframe).
  if (name === 'app.js') out = out.replaceAll("'house-model/?'", "'house-model/?v=" + v + "&'")
    // The platform page (menu, footer and quiet links).
    .replaceAll("'platform/?'", "'platform/?v=" + v + "&'");
  return out;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const version = process.argv[2];
  if (!version) throw new Error('usage: node scripts/stamp-version.mjs <version>');
  for (const name of files) writeFileSync(name, stamp(readFileSync(name, 'utf8'), name, version));
  console.log('Stamped ' + files.length + ' files with v=' + version);
}
