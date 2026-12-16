import {test,expect,type Page} from '@playwright/test';
import {soundEffects,audioPolicy} from '../web/sound-catalog';
import {soundPreferenceKey} from '../web/sound-policy';
import {department} from './demo-controls';
import {createStaticServer} from '../scripts/serve';
import type {DemoSound} from '../web/sound';
declare global {interface Window {audioEvents:string[]}}

test.beforeEach(async({page},info)=>{
 await page.route('**/runtime-config.json',async route=>{const response=await route.fetch();await route.fulfill({json:{...await response.json(),engine:info.project.metadata.engine}});});
 await page.addInitScript(()=>{const host=window as Window&{audioEvents:string[]};host.audioEvents=[];document.addEventListener('sound-played',event=>{host.audioEvents.push((event as CustomEvent).detail.id);if(host.audioEvents.length>200)host.audioEvents.shift();});});
});
const events=(page:Page)=>page.evaluate(()=>(window as Window&{audioEvents:string[]}).audioEvents);
async function ready(page:Page){await page.goto('/demo/');await page.bringToFront();await expect(page.locator('#health-value')).toHaveText('LIVE');await expect(page.locator('.demo-navigation [data-sound-toggle]')).toBeVisible();}

test('the gallery reviews every WAV, filters, changes playback and stops cleanly',async({page})=>{
 await page.goto('/sound-effects/');await expect(page.locator('[data-sound]')).toHaveCount(146);
 await page.selectOption('#group','racing');await expect(page.locator('[data-sound]:visible')).toHaveCount(10);
 await page.click('[data-play="race-casters-loop"]');await expect(page.locator('[data-playing]')).toHaveCount(1);
 await page.click('[data-play="race-golden-caster"]');await expect(page.locator('[data-playing]')).toHaveAttribute('data-sound','race-golden-caster');
 await page.click('#stop');await expect(page.locator('[data-playing]')).toHaveCount(0);await expect(page.locator('#status')).toHaveText('Listening stopped.');
 await expect(page.locator('[data-sound="race-casters-loop"] a[href*="freesound.org"]')).toHaveAttribute('href','https://freesound.org/people/slugore/sounds/94640/');
 await expect(page.getByRole('button',{name:'Recorded wheels & aircraft',exact:true})).toBeVisible();
 await page.selectOption('#group','custodial');await expect(page.locator('[data-sound]:visible')).toHaveCount(46);
 await page.getByRole('button',{name:'Roomba + cricket: full chase mix',exact:true}).click();await expect(page.locator('#status')).toContainText('Full chase mix:');await page.click('#stop');await expect(page.locator('#status')).toHaveText('Listening stopped.');
 const decoded=await page.evaluate(async()=>{const root=new URL(document.documentElement.dataset.soundBase!,location.href),manifest=await(await fetch(new URL('manifest.json',root))).json(),context=new AudioContext();const result:{id:string;duration:number;channels:number;sampleRate:number}[]=[];
  try{for(const effect of manifest.effects){const response=await fetch(new URL(effect.file,root));if(response.headers.get('Content-Type')!=='audio/wav')throw Error('Wrong sound MIME');const buffer=await context.decodeAudioData(await response.arrayBuffer());result.push({id:effect.id,duration:buffer.duration,channels:buffer.numberOfChannels,sampleRate:buffer.sampleRate});}}finally{await context.close();}return result;
 });
 expect(decoded.map(({id,channels})=>({id,channels}))).toEqual(soundEffects.map(s=>({id:s.id,channels:1})));
 // decodeAudioData resamples to the device rate, with at most one frame of rounding.
 for(const [index,sound]of decoded.entries())expect(Math.abs(sound.duration-soundEffects[index].duration),sound.id).toBeLessThanOrEqual(1/sound.sampleRate+Number.EPSILON);
});

test('sound defaults on, mute persists, and exact FizzBuzz runs while silent',async({page})=>{
 await ready(page);const mute=page.locator('.demo-navigation [data-sound-toggle]');await expect(mute).toHaveAccessibleName('Mute sound');
 await mute.focus();await page.keyboard.press('Enter');await expect(mute).toHaveAccessibleName('Unmute sound');
 await page.reload();await expect(page.locator('#health-value')).toHaveText('LIVE');await expect(mute).toHaveAccessibleName('Unmute sound');
 await page.uncheck('#authorize-executive-hovering');await page.selectOption('#authorize-display-speed','0');await page.fill('#limit','15');await page.click('#run-button');
 await expect(page.locator('#run-status')).toContainText('Mandate complete');await expect(page.locator('#output')).toHaveText('1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz\n');expect(await events(page)).toEqual([]);
 await mute.click();await expect(mute).toHaveAccessibleName('Mute sound');await expect(page.locator('html')).toHaveAttribute('data-sound-state','running');
 expect(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)!).enabled,soundPreferenceKey)).toBe(true);
 await department(page,'facilities');await expect(page.locator('#office-sound')).toBeChecked();
});

test('routine output is audible, fast disclosure is bounded and replacement cannot replay stale sounds',async({page})=>{
 await ready(page);await page.uncheck('#authorize-executive-hovering');await page.uncheck('#authorize-emoji-companions');await page.selectOption('#authorize-display-speed','800');await page.fill('#limit','15');await page.click('#run-button');
 await expect(page.locator('#run-status')).toContainText('Mandate complete');expect(await events(page)).toContain('output-fizz');expect(await events(page)).toContain('output-buzz');
 await department(page,'authorize');await page.selectOption('#authorize-display-speed','0');await page.fill('#limit','1000');await page.evaluate(()=>(window as Window&{audioEvents:string[]}).audioEvents=[]);await page.click('#run-button');
 await expect(page.locator('#run-status')).toContainText('Mandate complete');expect((await events(page)).filter(id=>id.startsWith('output-'))).toHaveLength(0);
 expect(Number(await page.locator('html').getAttribute('data-sound-voices'))).toBeLessThanOrEqual(audioPolicy.maxVoices);
});

test('rapid scoring overlaps with other effects, completes every clip, and mute clears queued overflow',async({page})=>{
 await ready(page);await page.click('#numeric-autocorrect');await expect(page.locator('html')).toHaveAttribute('data-sound-state','running');
 const ids=soundEffects.filter(effect=>!effect.loop).slice(0,32).map(effect=>effect.id);
 await page.evaluate(async ids=>{
  const audio=(window as unknown as Record<symbol,DemoSound>)[Symbol.for('slopbuzz.audio.v1')];audio.begin();
  const host=window as unknown as {burst:{started:number;finished:number;interrupted:number;peak:number;attacks:number[]}};
  host.burst={started:0,finished:0,interrupted:0,peak:0,attacks:[]};
  document.addEventListener('sound-played',event=>{const detail=(event as CustomEvent).detail;if(detail.scope!=='burst-test')return;host.burst.started++;host.burst.peak=Math.max(host.burst.peak,Number(document.documentElement.dataset.soundVoices));if(detail.id==='points-banked')host.burst.attacks.push(detail.when);});
  document.addEventListener('sound-ended',event=>{const detail=(event as CustomEvent).detail;if(detail.scope!=='burst-test')return;host.burst.finished++;if(detail.interrupted)host.burst.interrupted++;});
  await Promise.all([...ids.map(id=>audio.play(id,id,'burst-test')), ...Array.from({length:24},(_,i)=>audio.play('points-banked','burst:'+i,'burst-test'))]);
 },ids);
 await expect.poll(()=>page.evaluate(()=>(window as unknown as {burst:{finished:number}}).burst.finished),{timeout:15000}).toBe(ids.length+24);
 const result=await page.evaluate(()=>(window as unknown as {burst:{started:number;finished:number;interrupted:number;peak:number;attacks:number[]}}).burst);
 expect(result.started).toBe(ids.length+24);expect(result.interrupted).toBe(0);expect(result.peak).toBeGreaterThan(6);expect(result.peak).toBeLessThanOrEqual(audioPolicy.maxVoices);
 for(let i=1;i<result.attacks.length;i++)expect(result.attacks[i]-result.attacks[i-1]).toBeGreaterThanOrEqual(audioPolicy.retriggerGapMs/1000-1e-6);
 await expect(page.locator('html')).toHaveAttribute('data-sound-queued','0');
 await page.evaluate(()=>{const audio=(window as unknown as Record<symbol,DemoSound>)[Symbol.for('slopbuzz.audio.v1')];for(let i=0;i<100;i++)void audio.play('points-banked','muted-burst:'+i,'burst-test');});
 await expect.poll(async()=>Number(await page.locator('html').getAttribute('data-sound-queued'))).toBeGreaterThan(0);
 await page.locator('.demo-navigation [data-sound-toggle]').click();await expect(page.locator('html')).toHaveAttribute('data-sound-queued','0');await expect(page.locator('html')).toHaveAttribute('data-sound-voices','0');
 const stopped=await page.evaluate(()=>(window as unknown as {burst:{started:number}}).burst.started);
 await page.locator('.demo-navigation [data-sound-toggle]').click();await page.waitForTimeout(800);
 expect(await page.evaluate(()=>(window as unknown as {burst:{started:number}}).burst.started)).toBe(stopped);
});

test.describe('pending audio requests',()=>{
test.use({serviceWorkers:'block'});
test('a cold sound arriving after eight seconds still plays every queued award to completion',async({page})=>{
 await ready(page);await page.click('#numeric-autocorrect');await expect(page.locator('html')).toHaveAttribute('data-sound-state','running');
 await page.route('**/sounds/props/prop-coffee-pour.wav',async route=>{await new Promise(resolve=>setTimeout(resolve,9000));await route.continue();});
 const result=await page.evaluate(()=>new Promise<{started:number;ended:number;interrupted:number}>((resolve,reject)=>{
  const audio=(window as unknown as Record<symbol,DemoSound>)[Symbol.for('slopbuzz.audio.v1')];const result={started:0,ended:0,interrupted:0};
  const timer=setTimeout(()=>{cleanup();reject(Error('Delayed effects did not finish'));},20000);
  const cleanup=()=>{clearTimeout(timer);document.removeEventListener('sound-played',started);document.removeEventListener('sound-ended',ended);};
  const started=(event:Event)=>{if((event as CustomEvent).detail.scope==='slow-test')result.started++;};
  const ended=(event:Event)=>{const detail=(event as CustomEvent).detail;if(detail.scope!=='slow-test')return;if(detail.interrupted)result.interrupted++;if(++result.ended===3){cleanup();resolve(result);}};
  document.addEventListener('sound-played',started);document.addEventListener('sound-ended',ended);for(let i=0;i<3;i++)void audio.play('prop-coffee-pour','slow:'+i,'slow-test');
 }));
 expect(result).toEqual({started:3,ended:3,interrupted:0});await expect(page.locator('html')).toHaveAttribute('data-sound-queued','0');
});
test('mute cuts an active loop and invalidates a sound still being fetched',async({page})=>{
 await ready(page);await page.click('#numeric-autocorrect');await expect(page.locator('html')).toHaveAttribute('data-sound-state','running');
 await page.evaluate(()=>{const audio=(window as unknown as Record<symbol,DemoSound>)[Symbol.for('slopbuzz.audio.v1')];audio.loop('office-footsteps-loop','test-loop');});
 await expect.poll(async()=>(await events(page)).includes('office-footsteps-loop')).toBe(true);
 await page.locator('.demo-navigation [data-sound-toggle]').click();await expect(page.locator('html')).toHaveAttribute('data-sound-voices','0');
 await page.evaluate(()=>(window as unknown as Record<symbol,DemoSound>)[Symbol.for('slopbuzz.audio.v1')].stopScope('test-loop'));
 await page.locator('.demo-navigation [data-sound-toggle]').click();
 await expect(page.locator('html')).toHaveAttribute('data-sound-state','running');
 let release:(()=>void)|undefined;const held=new Promise<void>(resolve=>{release=resolve;});let requested=false;
 await page.route('**/sounds/props/prop-coffee-pour.wav',async route=>{requested=true;await held;await route.continue();});
 try{await page.evaluate(()=>void (window as unknown as Record<symbol,DemoSound>)[Symbol.for('slopbuzz.audio.v1')].play('prop-coffee-pour','late-fetch','tour'));
 await expect.poll(()=>requested).toBe(true);await page.locator('.demo-navigation [data-sound-toggle]').click();}finally{release!();}
 await page.waitForTimeout(450);expect(await events(page)).not.toContain('prop-coffee-pour');await expect(page.locator('html')).toHaveAttribute('data-sound-voices','0');
});
});

test('narrow layouts keep the mute control keyboard accessible with a full touch target',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'reduce'});await ready(page);
 const button=page.locator('.demo-navigation [data-sound-toggle]'),bounds=await button.boundingBox();expect(bounds!.width).toBeGreaterThanOrEqual(44);expect(bounds!.height).toBeGreaterThanOrEqual(44);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);await button.focus();await page.keyboard.press('Space');await expect(button).toHaveAccessibleName('Unmute sound');
 await page.screenshot({path:test.info().outputPath('sound-control-mobile.png')});
 await page.uncheck('#authorize-executive-hovering');await page.selectOption('#authorize-display-speed','0');await page.click('#run-button');await expect(page.locator('#run-status')).toContainText('Mandate complete');
 const compact=page.locator('.watch-transport [data-sound-toggle]'),box=(await compact.boundingBox())!;
 // Compact artwork keeps a 44px hit region, including outside its painted border.
 for(const point of [{x:box.x-3,y:box.y+box.height/2},{x:box.x+box.width+3,y:box.y+box.height/2},{x:box.x+box.width/2,y:box.y-3},{x:box.x+box.width/2,y:box.y+box.height+3}]){
  expect(await compact.evaluate((button,point)=>button.contains(document.elementFromPoint(point.x,point.y)),point)).toBe(true);
 }
 await page.mouse.click(box.x-3,box.y+box.height/2);await expect(compact).toHaveAccessibleName('Mute sound');
});

test('fullscreen carries the shared mute control and restores its saved state',async({page})=>{
 await page.addInitScript(()=>Object.defineProperty(document,'fullscreenEnabled',{configurable:true,value:false}));
 await ready(page);await department(page,'facilities');await page.click('#office-enter');await page.click('#office-fullscreen-enter');
 const mute=page.locator('#office-fullscreen [data-sound-toggle]:visible');await expect(mute).toHaveCount(1);await expect(mute).toHaveAccessibleName('Mute sound');
 await mute.focus();await page.keyboard.press('Enter');await expect(mute).toHaveAccessibleName('Unmute sound');await expect(page.locator('#office-sound')).not.toBeChecked();
 await page.click('#office-fullscreen-exit');await page.click('#office-close');await expect(page.locator('.demo-navigation [data-sound-toggle]')).toHaveAccessibleName('Unmute sound');
});

test('an installed sound library and gallery remain usable after the server closes',async({page},info)=>{
 const server=createStaticServer('dist','/',{engine:info.project.metadata.engine});await new Promise<void>(resolve=>server.listen(0,'127.0.0.1',resolve));const origin=`http://127.0.0.1:${(server.address() as {port:number}).port}`;
 try{
  await page.goto(origin+'/demo/');await expect(page.locator('#health-value')).toHaveText('LIVE');await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await page.unroute('**/runtime-config.json');await new Promise<void>(resolve=>{server.close(()=>resolve());server.closeAllConnections();});
  await page.goto(origin+'/sound-effects/');await expect(page.locator('[data-sound]')).toHaveCount(146);
  const decoded=await page.evaluate(async()=>{const base=new URL(document.documentElement.dataset.soundBase!,location.href),context=new AudioContext(),result:number[]=[];try{for(const path of ['output/output-fizzbuzz.wav','racing/race-casters-loop.wav','aviation/flight-launch.wav']){const response=await fetch(new URL(path,base));result.push((await context.decodeAudioData(await response.arrayBuffer())).numberOfChannels);}return result;}finally{await context.close();}});expect(decoded).toEqual([1,1,1]);
 }finally{server.close();server.closeAllConnections();}
});

test('navigation, settings and office accordions stay silent',async({page})=>{
 await ready(page);await page.click('#numeric-autocorrect');await expect(page.locator('html')).toHaveAttribute('data-sound-state','running');await page.evaluate(()=>{window.audioEvents=[];});
 for(const desk of ['observe','facilities','authorize','facilities'] as const)await department(page,desk);
 await page.click('#office-enter');await expect(page.locator('#office-canvas')).toHaveAttribute('data-rendered','true');await page.waitForTimeout(500);await page.evaluate(()=>{window.audioEvents=[];});
 for(const text of ['Office mischief','Recorded business evidence']){await page.getByText(text,{exact:true}).click();await page.getByText(text,{exact:true}).click();}
 await department(page,'authorize');await page.click('#numeric-autocorrect');await department(page,'facilities');await page.waitForTimeout(250);expect(await events(page)).toEqual([]);
});
