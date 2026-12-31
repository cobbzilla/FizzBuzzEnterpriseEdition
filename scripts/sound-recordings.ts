import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import type {SoundEffect} from '../web/sound-catalog.ts';
import {recordedEdits,recordingSources,type RecordingId} from '../web/sound-recordings.ts';
import {synthesizeSound} from './sound-synthesis.ts';

export interface RecordingSource {
 id:RecordingId;file:string;title:string;author:string;url:string;license:string;licenseUrl:string;
 downloadUrl:string;downloadFormat:string;downloadSha256:string;retrieved:string;
 sourceExcerpt:{start:number;duration:number;gain:number};sha256:string;bytes:number;
}
export const sourceManifest: {sources:RecordingSource[]} = JSON.parse(readFileSync(new URL('../data/sound-sources/manifest.json',import.meta.url),'utf8'));
const cache=new Map<RecordingId,Float32Array>();
export function readRecording(id:RecordingId):Float32Array {
 const cached=cache.get(id);if(cached)return cached;
 const entry=sourceManifest.sources.find(source=>source.id===id);
 if(!entry||entry.license!=='CC0-1.0'||entry.url!==recordingSources[id].url)throw Error('Missing licensed recording: '+id);
 const bytes=readFileSync(new URL('../data/sound-sources/'+entry.file,import.meta.url));
 if(createHash('sha256').update(bytes).digest('hex')!==entry.sha256)throw Error('Recording checksum mismatch: '+id);
 if(bytes.toString('ascii',0,4)!=='RIFF'||bytes.toString('ascii',8,16)!=='WAVEfmt '||bytes.readUInt16LE(20)!==1||bytes.readUInt16LE(22)!==1||bytes.readUInt32LE(24)!==48000||bytes.readUInt16LE(34)!==16||bytes.toString('ascii',36,40)!=='data'||bytes.readUInt32LE(40)!==bytes.length-44)throw Error('Recording must be canonical mono 48 kHz PCM16: '+id);
 const samples=new Float32Array((bytes.length-44)/2);for(let i=0;i<samples.length;i++)samples[i]=bytes.readInt16LE(44+i*2)/32768;
 cache.set(id,samples);return samples;
}

/** Edit the actual source waveforms. A missing/corrupt source fails the build. */
export function renderSound(effect:SoundEffect):Float32Array {
 if(effect.id==='tablet-fired-loop'){
  const bytes=readFileSync(new URL('../data/user-sounds/fired.pcm',import.meta.url)),samples=new Float32Array(bytes.length/2);let peak=0;
  for(let i=0;i<samples.length;i++){samples[i]=bytes.readInt16LE(i*2)/32768;peak=Math.max(peak,Math.abs(samples[i]));}
  if(samples.length!==Math.round(effect.duration*48000)||peak<.001)throw Error('Invalid user firing recording');
  for(let i=0;i<samples.length;i++)samples[i]=samples[i]/peak*.5*Math.min(1,i/144,(samples.length-1-i)/144);return samples;
 }
 const edit=recordedEdits[effect.id];if(!edit)return synthesizeSound(effect);
 const sampleRate=48000,output=new Float32Array(Math.round(effect.duration*sampleRate));
 for(const layer of edit.layers){
  const source=readRecording(layer.source),rate=layer.rate??1,offset=Math.round((layer.at??0)*sampleRate),length=Math.round(layer.length*sampleRate/rate),start=Math.round(layer.start*sampleRate);
  const overlap=effect.loop?Math.round(.06*sampleRate):0;
  if(start+Math.ceil((length+overlap)*rate)>=source.length)throw Error('Recording excerpt too short: '+effect.id);
  const sample=(i:number)=>{const position=start+i*rate,left=Math.floor(position),fraction=position-left;return source[left]*(1-fraction)+source[left+1]*fraction;};
  const alpha=layer.lowpassHz?1-Math.exp(-2*Math.PI*layer.lowpassHz/sampleRate):1;let filtered=0;
  for(let i=0;i<length&&i+offset<output.length;i++){
   let value=sample(i);
   // Tail-to-head overlap keeps continuous mechanical recordings from clicking.
   if(i<overlap){const weight=i/overlap;value=value*weight+sample(length+i)*(1-weight);}
   filtered+=alpha*(value-filtered);
   const edge=effect.loop?1:Math.min(1,i/(sampleRate*.003),(length-1-i)/(sampleRate*.012));
   output[i+offset]+=filtered*(layer.gain??1)*edge;
  }
 }
 let peak=0;for(const value of output)peak=Math.max(peak,Math.abs(value));
 if(peak<.00001)throw Error('Empty recording edit: '+effect.id);
 for(let i=0;i<output.length;i++)output[i]=output[i]/peak*.5*Math.min(1,i/(sampleRate*.003),(output.length-1-i)/(sampleRate*.003));
 return output;
}
