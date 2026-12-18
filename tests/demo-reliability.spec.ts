import {test,expect,type Page} from '@playwright/test';
import {department} from './demo-controls';
import type {OfficeDiagnostics} from '../web/office-world.ts';

const errors=new WeakMap<Page,string[]>();
test.beforeEach(async({page})=>{errors.set(page,[]);page.on('pageerror',e=>errors.get(page)!.push(e.message));await page.addInitScript(()=>{const events:string[]=[];Object.assign(window,{reliabilityAudio:events});document.addEventListener('sound-played',e=>events.push((e as CustomEvent).detail.id));});});
test.afterEach(async({page})=>expect(errors.get(page)).toEqual([]));
const audio=(page:Page)=>page.evaluate(()=>(window as unknown as {reliabilityAudio:string[]}).reliabilityAudio);
async function ready(page:Page){await page.goto('/demo/');await expect(page.locator('#health-value')).toHaveText('LIVE');}
async function start(page:Page,limit:string,hovering:boolean){await page.fill('#limit',limit);await page.locator('#authorize-executive-hovering').setChecked(hovering);await page.selectOption('#authorize-display-speed','0');for(const id of ['paper-flights','stamp-heists','chair-races'])await page.locator('#authorize-'+id).uncheck();await page.click('#run-button');}
async function scene(page:Page,id='supervision-canvas'):Promise<OfficeDiagnostics>{return page.locator('#'+id).evaluate(async c=>{const canvas=c as HTMLCanvasElement;return(await import(canvas.dataset.module!)).inspectOffice(canvas);});}
const through=(page:Page)=>page.locator('body').getAttribute('data-live-through').then(Number);

test('text-only is silent and unscored; completed controls stay closed in another tab',async({page,context})=>{
 await ready(page);await start(page,'15',false);await expect(page.locator('#run-status')).toContainText('Mandate complete');
 await expect(page.locator('#output')).toHaveText('1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz\n');expect(await through(page)).toBe(15);expect(await audio(page)).toEqual([]);
 await expect(page.locator('#watch-settings-toggle')).toBeHidden();await department(page,'authorize');await expect(page.locator('#resume-current')).toBeHidden();
 expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('slopbuzz:enterprise-score:v2')||'{}').current)).toBeUndefined();
 const second=await context.newPage();try{await ready(second);await expect(second.locator('body')).toHaveAttribute('data-live-through','15');await expect(second.locator('#resume-current')).toBeHidden();await department(second,'observe');await expect(second.locator('#watch-settings-toggle')).toBeHidden();await expect(second.locator('#supervision-pause')).toBeHidden();}finally{await second.close();}
});

test('Executive Fiat keeps fixed wide camera distance and Stop silences the run',async({page})=>{
 await ready(page);await start(page,'1000',true);await expect(page.locator('#supervision-canvas')).toHaveAttribute('data-rendered','true');
 await page.click('#watch-settings-toggle');await expect(page.locator('#reveal-all')).toHaveCount(0);await expect(page.locator('#supervision-autonomy')).toHaveCount(0);await expect(page.locator('#executive-hovering')).toBeHidden();await page.click('#watch-settings-close');
 await expect.poll(async()=>(await scene(page)).fileActors).toBe(1);await page.click('#supervision-zoom-out',{clickCount:9,delay:35});
 await expect.poll(async()=>(await scene(page)).camera.radius).toBeGreaterThan(15);const first=await scene(page),radius=first.camera.radius,rooms=new Set<string>();
 await expect.poll(async()=>{const d=await scene(page);if(d.directed){rooms.add(d.directed.room);expect(d.camera.radius).toBeCloseTo(radius,4);}return rooms.size;},{timeout:30000}).toBeGreaterThanOrEqual(3);
 await page.click('#supervision-pause');await expect(page.locator('#supervision-pause')).toHaveAttribute('aria-pressed','true');await page.setViewportSize({width:390,height:844});const target=(await scene(page)).camera.target;
 await page.locator('#supervision-canvas').evaluate(c=>{const pointer=(type:string,id:number,x:number)=>c.dispatchEvent(new PointerEvent(type,{pointerId:id,pointerType:'touch',clientX:x,clientY:150,bubbles:true,cancelable:true}));pointer('pointerdown',21,100);pointer('pointerdown',22,200);pointer('pointermove',21,70);pointer('pointermove',22,230);pointer('pointerup',21,70);pointer('pointerup',22,230);});
 await expect.poll(async()=>(await scene(page)).camera.radius).toBeCloseTo(radius*.625,3);expect((await scene(page)).camera.target).toEqual(target);await page.click('#supervision-pause');
 expect(await audio(page)).not.toEqual([]);await page.click('#watch-settings-toggle');await page.click('#stop-reading');await expect(page.locator('#watch-settings')).toBeHidden();await expect(page.locator('#watch-settings-toggle')).toBeHidden();
 await expect(page.locator('html')).toHaveAttribute('data-sound-voices','0');await expect(page.locator('html')).toHaveAttribute('data-sound-queued','0');const played=(await audio(page)).length,stopped=await through(page);await page.waitForTimeout(1200);expect((await audio(page)).length).toBe(played);expect(await through(page)).toBe(stopped);
 await department(page,'authorize');await expect(page.locator('#resume-current')).toBeHidden();
});

test('single-tab fallback also keeps text production silent and unscored',async({page})=>{
 await page.addInitScript(()=>{Object.defineProperty(window,'SharedWorker',{value:undefined,configurable:true});});await ready(page);await start(page,'15',false);await expect(page.locator('#run-status')).toContainText('Mandate complete');await expect(page.locator('#output')).toContainText('14\nFizzBuzz');expect(await audio(page)).toEqual([]);expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('slopbuzz:enterprise-score:v2')||'{}').current)).toBeUndefined();await expect(page.locator('#watch-settings-toggle')).toBeHidden();await department(page,'authorize');await expect(page.locator('#resume-current')).toBeHidden();
});

test('fast text evidence preserves the open ordinal choices and releases focus',async({page})=>{
 await ready(page);await start(page,'1000000',false);await department(page,'evidence');await page.selectOption('#evidence-view','chronicle');const selector=page.locator('#chronicle-ordinal');await expect.poll(()=>selector.locator('option').count()).toBeGreaterThan(2);
 await selector.click();const choices=await selector.locator('option').allTextContents(),before=await through(page);await expect.poll(()=>through(page)).toBeGreaterThan(before+100);expect(await selector.locator('option').allTextContents()).toEqual(choices);await expect(selector).toBeFocused();
 await page.keyboard.press('Escape');await page.keyboard.press('ArrowDown');await page.keyboard.press('Tab');await expect(selector).not.toBeFocused();await department(page,'observe');await page.click('#watch-settings-toggle');await page.click('#stop-reading');await expect(page.locator('#watch-settings-toggle')).toBeHidden();expect(await audio(page)).toEqual([]);
});

test('Roomba has three pests, a live guide, practice trophies and steering through the final second',async({page})=>{
 test.setTimeout(120000);await page.addInitScript(()=>{if(!localStorage.getItem('reliability-earned')){localStorage.setItem('slopbuzz:badge-cabinet:v2',JSON.stringify({affairs:{firstEarned:'2026-12-17T12:00:00.000Z',tier:'1'}}));localStorage.setItem('reliability-earned','yes');}});
 await ready(page);await department(page,'observe');await page.click('#drive-roomba');const hud=page.locator('#custodial-controls'),guide=page.locator('#custodial-guide');await expect(hud).toBeVisible();await expect(page.locator('#office-stop-run')).toBeHidden();await expect(page.locator('#office-canvas')).toHaveAttribute('data-rendered','true');await expect(hud).toContainText('Practice');await expect(guide).toBeVisible();await expect(hud).toContainText('3 loose',{timeout:15000});
 const firstTarget=await guide.getAttribute('data-pest');await page.screenshot({path:'tmp/pest-guide-desktop.png'});await page.locator('#office-canvas').focus();
 // Follow the same displayed route arrow a visitor uses; every movement is a real key press.
 const until=Date.now()+24000;let held='';while(Date.now()<until&&await hud.getAttribute('data-captures')==='0'){
  const transform=await guide.locator('g').getAttribute('transform'),raw=Number(transform?.match(/rotate\(([^)]+)/)?.[1]||0),angle=((raw+180)%360+360)%360-180,key=Math.abs(angle)>12?(angle>0?'ArrowRight':'ArrowLeft'):'ArrowUp';
  if(held!==key){if(held)await page.keyboard.up(held);await page.keyboard.down(key);held=key;}await page.waitForTimeout(90);
 }if(held)await page.keyboard.up(held);await expect(hud).not.toHaveAttribute('data-captures','0');await expect.poll(()=>guide.getAttribute('data-pest')).not.toBe(firstTarget);
 const cabinet=await page.evaluate(()=>JSON.parse(localStorage.getItem('slopbuzz:badge-cabinet:v2')||'{}'));expect(Object.keys(cabinet).some(k=>k.startsWith('pest-'))).toBe(true);await expect(hud).toContainText('Practice');
 await page.setViewportSize({width:390,height:844});await page.screenshot({path:'tmp/pest-guide-mobile.png'});await expect(hud.locator('.custodial-toolbar > span')).toContainText(/^[1-4]s ·/,{timeout:60000});const before=(await scene(page,'office-canvas')).custodial!.pose.yaw;await page.locator('#office-canvas').focus();await page.keyboard.down('ArrowRight');await expect.poll(async()=>(await scene(page,'office-canvas')).custodial!.pose.yaw).toBeGreaterThan(before+.15);await page.keyboard.up('ArrowRight');await expect(hud).toBeHidden({timeout:6000});await expect(page.locator('#office-drive-roomba')).toHaveAttribute('aria-label',/^Roomba ready in/);
 await page.reload();await expect(page.locator('#health-value')).toHaveText('LIVE');expect(await page.evaluate(()=>Object.keys(JSON.parse(localStorage.getItem('slopbuzz:badge-cabinet:v2')||'{}')).some(k=>k.startsWith('pest-')))).toBe(true);
});
