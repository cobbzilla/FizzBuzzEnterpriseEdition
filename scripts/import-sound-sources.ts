/** One-time source preparation: node scripts/import-sound-sources.ts /path/to/downloads
 * Normal builds use the pinned WAV excerpts and require neither ffmpeg nor network.
 */
import {execFileSync} from 'node:child_process';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {recordingSources,type RecordingId} from '../web/sound-recordings.ts';
import {wavBytes} from './sound-synthesis.ts';

const imports:readonly [RecordingId,string,number,number][]=[
 ['rolling-chair','94640.mp3',0,15],
 ['airliner-approach','51490.mp3',0,16],
 ['airliner-takeoff','504723.mp3',10,13],
 ['electric-fan','bsb-0078.wav',0,3],
 ['laser-printer','bsb-0394.wav',0,12],
 ['chair-on-tile','bsb-0666.wav',43,9.5],
 ['typewriter-typing','bsb-1065.wav',0,4],
 ['drawer-open','bsb-1499.wav',0,1.12],
 ['drawer-close','bsb-1500.wav',0,1.33],
 ['typewriter-key','bsb-2842.wav',0,1],
];
const downloadRoot=process.argv[2];
if(!downloadRoot)throw Error('Provide a local folder containing the licensed downloads and their provenance JSON.');
const outputRoot=resolve('data/sound-sources');mkdirSync(outputRoot,{recursive:true});
const sha=(data:Uint8Array)=>createHash('sha256').update(data).digest('hex');
const sources=[];
for(const [id,downloadFile,start,duration]of imports){
 const path=resolve(downloadRoot,downloadFile),metadata=JSON.parse(readFileSync(path.replace(/\.(mp3|wav)$/,'.json'),'utf8'));
 if(metadata.license!=='CC0-1.0'||metadata.url!==recordingSources[id].url||sha(readFileSync(path))!==metadata.downloadSha256)throw Error('Unverified source: '+id);
 const decoded=execFileSync('ffmpeg',['-v','error','-ss',String(start),'-i',path,'-t',String(duration),'-ac','1','-ar','48000','-f','f32le','pipe:1'],{maxBuffer:16*1024*1024});
 const samples=new Float32Array(decoded.length/4);let peak=0;
 for(let i=0;i<samples.length;i++){samples[i]=decoded.readFloatLE(i*4);peak=Math.max(peak,Math.abs(samples[i]));}
 // MP3 reconstruction may exceed full scale. Lower gain before PCM conversion.
 const gain=Math.min(1,.95/Math.max(peak,.001));for(let i=0;i<samples.length;i++)samples[i]*=gain;
 const bytes=wavBytes(samples),file=id+'.wav';writeFileSync(resolve(outputRoot,file),bytes);
 sources.push({...metadata,id,file,sourceExcerpt:{start,duration:samples.length/48000,gain},sha256:sha(bytes),bytes:bytes.length});
}
writeFileSync(resolve(outputRoot,'manifest.json'),JSON.stringify({sampleRate:48000,channels:1,bits:16,sources},null,2)+'\n');
console.log(`Pinned ${sources.length} licensed recordings in data/sound-sources.`);
