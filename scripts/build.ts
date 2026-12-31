import {execFileSync} from 'node:child_process';
import {mkdir, readFile, writeFile, cp, rm, readdir} from 'node:fs/promises';
import {build} from 'esbuild';
import {marked} from 'marked';
import {createHash} from 'node:crypto';
import {generateCompanions} from './generate-companions.ts';
import {analyticsConfig} from './analytics-config.ts';
import {sourceIdentity} from './source-identity.ts';
import {scoringGuideTemplates} from './scoring-guide.ts';
import {generateSounds} from './generate-sounds.ts';
await generateSounds();
await generateCompanions();
const analytics = await analyticsConfig();
const run = (command: string, args: string[]) => execFileSync(command, args, {stdio:'inherit'});
await build({entryPoints:['web/site-shell.ts','web/analytics.ts','web/site.ts','web/demo.ts','web/api.ts','web/response.ts','web/validation.ts','web/pest-specimens.ts','web/bestiary.ts','web/rarity-register.ts','web/rare-finds.ts','web/high-scores.ts'],outdir:'src/main/resources/web',bundle:true,format:'esm',target:'es2022',banner:{js:'// Generated from web/*.ts by scripts/build.ts. Do not edit.'}});
await build({entryPoints:['web/office-world.ts'],outfile:'src/main/resources/web/office-world.js',bundle:true,format:'esm',target:'es2022',minify:true,legalComments:'eof',banner:{js:'// Generated from web/office-world.ts. Babylon.js license: office-licenses.txt.'}});
await build({entryPoints:['web/reset.ts'],outfile:'src/main/resources/web/reset.js',bundle:true,format:'esm',target:'es2022',banner:{js:'// Generated from web/reset.ts by scripts/build.ts. Do not edit.'}});
await build({entryPoints:['web/live-office-worker.ts'],outfile:'src/main/resources/web/live-office-worker.js',bundle:true,format:'iife',target:'es2022',banner:{js:'// Generated from web/live-office-worker.ts by scripts/build.ts. Do not edit.'}});
if (!process.argv.includes('--assets-only')) {
  run('mvn', ['-q', 'install']);
  run('mvn', ['-q', '-f', 'browser/pom.xml', 'package']);
}
const revision = process.env.SLOPBUZZ_RELEASE_SHA || execFileSync('git', ['rev-parse','HEAD'], {encoding:'utf8'}).trim();
const dirty = !!execFileSync('git', ['status','--porcelain','--untracked-files=no'], {encoding:'utf8'}).trim();
// Seal the generated scoring source before identifying the complete release input.
await mkdir('dist',{recursive:true});
await scoringGuideTemplates();
const sourceDigest = await sourceIdentity();
const identity = createHash('sha256').update(revision).update(sourceDigest).update(JSON.stringify(analytics)).update(process.env.SLOPBUZZ_RUNTIME || 'browser').update(process.env.SLOPBUZZ_API_BASE_URL || '').digest('hex').slice(0,16);
await rm('dist', {recursive:true,force:true});
await mkdir('dist/assets', {recursive:true});
await mkdir('dist/reset',{recursive:true});
await cp('src/main/resources/web/reset.js','dist/reset/reset.js');
const assets = `assets/${identity}/`;
await cp('sound-effects',`dist/${assets}sounds`,{recursive:true});
await mkdir('dist/sound-effects',{recursive:true});
const soundReview=(await readFile('sound-effects/review.html','utf8')).replace('<html lang="en">',`<html lang="en" data-sound-base="../${assets}sounds/">`).replace('href="review.css"',`href="../${assets}sounds/review.css"`).replace('src="review.js"',`src="../${assets}sounds/review.js"`).replace('href="manifest.json"',`href="../${assets}sounds/manifest.json"`);
await writeFile('dist/sound-effects/index.html',soundReview);
await cp('browser/target/gate/wasm', `dist/${assets}wasm`, {recursive:true});
await cp('browser/target/gate/js', `dist/${assets}js`, {recursive:true});
const officeBytes=await readFile('src/main/resources/web/office-world.js');
await writeFile(`dist/${assets}office-world.js`,officeBytes);
await writeFile(`dist/${assets}office-pack.json`,JSON.stringify({schema:'slopbuzz-office-pack/v1',file:'office-world.js',bytes:officeBytes.length,sha256:createHash('sha256').update(officeBytes).digest('hex')}));
const entryScripts=['site-shell','analytics','site','demo','api','response','validation','pest-specimens','bestiary','rarity-register','rare-finds','tribunal','scoring-guide','high-scores'];
await build({entryPoints:entryScripts.map(name=>`web/${name}.ts`),outdir:'dist/assets',bundle:true,format:'esm',target:'es2022',define:{RELEASE_ASSET_DIRECTORY:JSON.stringify(assets)}});
for(const name of entryScripts) await cp(`dist/assets/${name}.js`,`dist/assets/${name}.${identity}.js`);
await build({entryPoints:['web/runtime-worker.ts'],outfile:`dist/${assets}runtime-worker.js`,bundle:true,format:'iife',target:'es2022'});
await build({entryPoints:['web/live-office-worker.ts'],outfile:`dist/${assets}live-office-worker.js`,bundle:true,format:'iife',target:'es2022'});
for (const asset of ['site.css','api.css','office.css','office-preview.svg','office-licenses.txt','mark.svg','openapi.json']) await cp(`src/main/resources/web/${asset}`, `dist/${asset === 'openapi.json' ? '' : 'assets/'}${asset}`);
// Older offline workers ignore query strings. New markup needs its own CSS path.
for (const stylesheet of ['site.css','api.css','office.css','office-preview.svg','office-licenses.txt']) await cp(`src/main/resources/web/${stylesheet}`, `dist/${assets}${stylesheet}`);
const raw = [['CHANGELOG.md','CHANGELOG.md'],['docs/EXECUTIVE_CONTINUITY_AND_SENTIMENT_REGISTER.md','continuity-register.md']];
for (const [source,target] of raw) await cp(source, `dist/${target}`);
await cp('data/unicode/LICENSE.txt','dist/unicode-license.txt');
const pages = [['pest-specimens.html','pest-specimens'],['high-scores.html','high-scores'],['rarity-register.html','department-of-improbable-appointments'],['bestiary.html','bestiary'],['index.html',''],['demo.html','demo'],['api.html','api'],['changelog.html','changelog'],['continuity.html','continuity-register'],['about.html','about'],['about.html','company-history'],['accessibility.html','accessibility'],['validation.html','validation'],['response.html','response'],['reset.html','reset'],['full-reset.html','full-reset']];
const header = await readFile('src/main/resources/web/components/header.html', 'utf8');
const footer = await readFile('src/main/resources/web/components/footer.html', 'utf8');
function relativeLinks(html: string, directory: string) {
  return html.replace(/(href|src)="\/(?!\/)([^"]*)"/g, (_, attr, path) => {
    const [base, suffix = ''] = path.split(/(?=[?#])/);
    const folder = ['pest-specimens','department-of-improbable-appointments','bestiary','demo','api','changelog','continuity-register','validation','response','about','company-history','accessibility','reset','full-reset','scoring','high-scores'].includes(base) ? `${base}/` : base;
    return `${attr}="${directory ? '../'.repeat(directory.split('/').length) : './'}${folder}${suffix}"`;
  });
}
const scoringPages=await scoringGuideTemplates();
for (const [template,folder] of [...pages,...scoringPages]) {
  let html = template.startsWith('<!doctype')?template:await readFile(`src/main/resources/web/${template}`, 'utf8');
  html = html.replace('<!--LEDGER_CONTENT-->', await marked.parse(await readFile(raw[0][0],'utf8'))).replace('<!--REGISTER_CONTENT-->', await marked.parse(await readFile(raw[1][0],'utf8')));
  const active = folder === 'bestiary' ? 'BESTIARY' : folder === 'demo' ? 'DEMO' : folder === 'api' ? 'API' : (folder === 'about'||folder === 'company-history') ? 'ABOUT' : folder === 'validation' ? 'VALIDATION' : '';
  html = html.replace('<!--SITE_HEADER-->', header).replace('<!--SITE_FOOTER-->', footer).replace(`<!--NAV_${active}-->`, 'aria-current="page"').replace(/<!--NAV_[A-Z]+-->/g, '').replace('Run the real Java service. Repeat a mandate to observe Redis remember what the committee already decided.', 'Run the real Java enterprise in your browser. Repeat a mandate to observe institutional memory recall the committee’s decision.').replaceAll('Redis memory','Institutional cache').replaceAll('>Redis<','>Cache<').replace('shared Redis memory','swappable institutional memory').replace('HTTP liveness','Runtime liveness');
  for (const stylesheet of ['site.css','api.css','office.css']) html = html.replaceAll(`href="/assets/${stylesheet}"`, `href="/${assets}${stylesheet}"`);
  html=html.replaceAll('src="/assets/office-preview.svg"',`src="/${assets}office-preview.svg"`).replaceAll('href="/assets/office-licenses.txt"',`href="/${assets}office-licenses.txt"`);
  for (const script of entryScripts) for(const attribute of ['src','href']) html = html.replaceAll(`${attribute}="/assets/${script}.js"`,`${attribute}="/assets/${script}.${identity}.js"`);
  html=html.replaceAll('href="/openapi.json"',`href="/${assets}openapi.json"`).replaceAll('href="/unicode-license.txt"',`href="/${assets}unicode-license.txt"`);
  await mkdir(`dist/${folder}`,{recursive:true});
  await writeFile(`dist/${folder ? folder+'/' : ''}index.html`,relativeLinks(html,folder));
}
await writeFile('dist/analytics-config.json',JSON.stringify({...analytics,revision}));
await writeFile('dist/runtime-config.json',JSON.stringify({mode:process.env.SLOPBUZZ_RUNTIME || 'browser',apiBaseUrl:process.env.SLOPBUZZ_API_BASE_URL || '',revision,assets,engine:process.env.SLOPBUZZ_ENGINE || 'auto'}));
await writeFile('dist/release.json', JSON.stringify({revision,dirty,sourceDigest,build:identity,protocol:1}));
let report: Record<string, unknown> = {revision,dirty,sourceDigest,status:'NOT_RUN',note:'No matching validation report for this source and revision.'};
try {
  const previous=JSON.parse(await readFile('validation/report.json','utf8'));
  if(previous.revision===revision && previous.sourceDigest===sourceDigest) report=previous;
  const e2e=JSON.parse(await readFile('validation/e2e-summary.json','utf8'));
  if(e2e.revision===revision && e2e.sourceDigest===sourceDigest) report.browserLifecycle=e2e;
} catch { /* Unverified builds are explicitly labeled. */ }
await mkdir('dist/validation',{recursive:true});
await writeFile('dist/validation/report.json',JSON.stringify(report,null,2));
try { await cp('validation/fixtures.json','dist/validation/fixtures.json'); } catch { /* Fixtures are produced by the JVM validation runner. */ }
await mkdir(`dist/${assets}validation`,{recursive:true});
for(const path of ['runtime-config.json','analytics-config.json','release.json','openapi.json','unicode-license.txt','validation/report.json','validation/fixtures.json']) {
  try {await cp(`dist/${path}`,`dist/${assets}${path}`);} catch(error) {if(path!=='validation/fixtures.json')throw error;}
}
async function files(directory: string): Promise<string[]> {
  const result: string[] = [];
  for (const entry of await readdir(directory,{withFileTypes:true})) {
    const path = `${directory}/${entry.name}`;
    if(entry.isDirectory()) result.push(...await files(path)); else result.push(path.slice(5));
  } return result;
}
const paths = await files('dist');
paths.push('pest-specimens/','sound-effects/','high-scores/','department-of-improbable-appointments/', 'bestiary/', '', 'demo/', 'api/', 'changelog/', 'continuity-register/', 'response/', 'validation/', 'about/', 'company-history/', 'accessibility/');
paths.push(...scoringPages.map(([,folder])=>folder+'/'));
// Evidence can arrive after the first preview of the same source revision.
// Give that complete bundle a new cache so installed previews receive the sealed report.
const evidenceSeal = createHash('sha256').update(await readFile('dist/validation/report.json')).digest('hex').slice(0,12);
await build({entryPoints:['web/sw.ts'],outfile:'dist/sw.js',bundle:true,format:'iife',define:{RELEASE:JSON.stringify(`${identity}-${evidenceSeal}`),FILES:JSON.stringify(paths.filter(path=>!path.endsWith('/office-world.js')&&!path.startsWith('reset/')&&!path.startsWith('full-reset/')))}});
console.log(`Static enterprise ratified in dist/ (${revision}${dirty ? ', working tree' : ''}).`);
