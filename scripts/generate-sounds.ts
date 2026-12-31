import {mkdir,writeFile,readFile,copyFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import {audioPolicy,soundEffects} from '../web/sound-catalog.ts';
import {wavBytes} from './sound-synthesis.ts';
import {renderSound,sourceManifest} from './sound-recordings.ts';
import {recordedEdits} from '../web/sound-recordings.ts';

async function writeChanged(path:string,data:string|Uint8Array){try{if(Buffer.from(await readFile(path)).equals(Buffer.from(data)))return;}catch{}await writeFile(path,data);}
export async function generateSounds(){
 await mkdir('sound-effects',{recursive:true});let totalBytes=0;const entries=[];
 for(const sound of soundEffects){
  await mkdir(dirname('sound-effects/'+sound.file),{recursive:true});const bytes=wavBytes(renderSound(sound));totalBytes+=bytes.length;
  const edit=recordedEdits[sound.id];
  await writeChanged('sound-effects/'+sound.file,bytes);entries.push({...sound,rendering:sound.id==='tablet-fired-loop'?'user-recorded':edit?'recorded':'synthesized',recordingEdit:edit,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')});
 }
 if(entries.length!==200||new Set(entries.map(s=>s.id)).size!==200)throw Error('The catalogue must contain exactly 200 distinct effects.');
 if(totalBytes>audioPolicy.maxPackBytes)throw Error('The sound pack exceeds its 16 MiB allowance.');
 await writeChanged('sound-effects/files.txt',soundEffects.map(s=>s.file).join('\n')+'\n');
 await writeChanged('sound-effects/manifest.json',JSON.stringify({schema:'slopbuzz-sound-library/v1',designRevision:9,sampleRate:48000,channels:1,bits:16,provenance:'125 effects edited from 36 CC0 recordings; 74 original synthesized effects and one user-created firing recording. See sources.json and SOURCES.md for creators, licenses, source downloads and edits.',totalBytes,effects:entries},null,2)+'\n');
 await writeChanged('sound-effects/sources.json',JSON.stringify({...sourceManifest,edits:recordedEdits},null,2)+'\n');
 const credits=['# Recording sources — revision 9','','The firing announcement was created and supplied by the repository owner on 31 December 2026 as fired.mp3. It is used with their permission, not labeled CC0. Its original MP3 and mono 48 kHz source are retained in data/user-sounds. The full recording is normalized with short boundary fades; playback repeats until acknowledgment.','','These 36 recordings were published under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). They supply 125 effects. The other 74 effects remain original synthesized designs. Source excerpts are pinned in `data/sound-sources/`; ordinary builds need no network or audio converter.','','All edits use trimming, mono conversion, gain and short boundary fades. Loops use a 60 ms tail/head crossfade. Any speed changes, filtering and Foley substitutions are documented below. Source excerpt times are relative to the original downloads; effect edit times in `sources.json` are relative to those excerpts.',''];
 for(const source of sourceManifest.sources){
  credits.push(`## ${source.title}`,``,`${source.author} · [Original source](${source.url}) · [CC0 license](${source.licenseUrl}) · retrieved ${source.retrieved}.`,`${source.downloadFormat}. Retained excerpt: ${source.sourceExcerpt.start}s–${source.sourceExcerpt.start+source.sourceExcerpt.duration}s.`,``,`Download SHA-256: \`${source.downloadSha256}\`. Pinned WAV SHA-256: \`${source.sha256}\`.`,``);
  for(const effect of soundEffects){const edit=recordedEdits[effect.id];if(edit?.layers.some(layer=>layer.source===source.id))credits.push(`- \`${effect.file}\`: ${edit.note}`);}
  credits.push('');
 }
 await writeChanged('sound-effects/SOURCES.md',credits.join('\n'));
 await build({entryPoints:['web/sound-review.ts'],outfile:'sound-effects/review.js',bundle:true,format:'esm',target:'es2022',banner:{js:'// Generated from TypeScript by pnpm sounds:generate.'}});
 await copyFile('sound-effects/review.html','sound-effects/index.html');
 console.log(`Sound library: ${entries.length} WAVs, ${(totalBytes/1048576).toFixed(2)} MiB. pnpm sounds:preview`);
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))await generateSounds();
