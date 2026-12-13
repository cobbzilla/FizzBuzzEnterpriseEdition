import {test,expect,type Page} from '@playwright/test';
import {naturalFlight} from '../scripts/flight-navigation';
import {demoAction,department} from './demo-controls';
import type {OfficeDiagnostics} from '../web/office-world';
test.describe.configure({mode:'serial'});
// Two real WebGL views share the guarded browser's 1.5 GiB budget. Exercise
// their coordination at standard pixel density; single-view suites cover HiDPI.
test.use({deviceScaleFactor:1});
const errors=new WeakMap<Page,string[]>();
test.beforeEach(async({page},info)=>{errors.set(page,[]);page.on('pageerror',e=>errors.get(page)!.push(e.message));await page.route('**/runtime-config.json',async route=>{const r=await route.fetch();await route.fulfill({json:{...await r.json(),engine:info.project.metadata.engine}});});});
test.afterEach(async({page})=>expect(errors.get(page)).toEqual([]));
async function ready(page:Page){page.on('console',m=>{if(m.text().includes('Separate-tab tours unavailable'))console.log(m.text());});await page.goto('/demo/');await expect(page.locator('#health-value')).toHaveText('LIVE');await expect(page.locator('#tour-live-new-tab')).toHaveAttribute('href',/session=/);}
async function diagnostics(page:Page):Promise<OfficeDiagnostics>{return page.locator('#office-canvas').evaluate(async canvas=>{const m=await import((canvas as HTMLCanvasElement).dataset.module!);return m.inspectOffice(canvas);});}
// Automation pages are separate visible windows. Model switching browser tabs
// explicitly so background rendering and restoration receive the real signal.
async function background(page:Page,hidden:boolean){
 await page.evaluate(hidden=>{Object.defineProperty(document,'hidden',{value:hidden,configurable:true});document.dispatchEvent(new Event('visibilitychange'));},hidden);
 // WebKit sizes its heap against VM RAM, not our smaller container budget.
 // Reclaim the discarded scene before allocating the second real WebGL view.
 if(hidden&&process.env.SLOPBUZZ_BROWSER_CONTAINER)await page.requestGC();
}
async function audit(page:Page){return page.evaluate(async()=>{const m=await import(new URL('/assets/tribunal.js',location.href).href),client=new m.BrowserRuntimeClient();try{const r=await(await client.request('/audit/evidence')).json();return {journalEntries:r.journalEntries,headDigest:r.headDigest,pending:r.pending,deadLetters:r.deadLetters};}finally{client.close();}});}
async function rendered(page:Page){try{await expect(page.locator('#office-canvas')).toHaveAttribute('data-rendered','true');}catch(error){console.log('Tour rendering diagnostic',await page.evaluate(()=>{const c=document.querySelector('#office-canvas')!;return {visibility:document.visibilityState,desk:document.body.dataset.desk,scrollY,rect:c.getBoundingClientRect().toJSON(),status:document.querySelector('#office-status')?.textContent,dialogs:[...document.querySelectorAll('dialog[open]')].map(d=>d.id)};}));throw error;}}
test('live session smoke: a second view attaches to the same completed run without replaying business',async({page,context})=>{
 await ready(page);await demoAction(page,'selectOption','#display-speed','0');await demoAction(page,'click','#run-button');await expect(page.locator('#run-status')).toContainText('Mandate complete');
 const session=await page.locator('body').getAttribute('data-live-session'),run=await page.locator('body').getAttribute('data-live-run'),url=await page.locator('#tour-live-new-tab').getAttribute('href');
 const before=await audit(page);
 const tour=await context.newPage();try{await tour.goto(url!);await expect(tour.locator('#health-value')).toHaveText('LIVE');await expect(tour.locator('body')).toHaveAttribute('data-live-session',session!);await expect(tour.locator('body')).toHaveAttribute('data-live-run',run!);await expect(tour.locator('body')).toHaveAttribute('data-live-through','15');await expect(tour.locator('#office-experience')).toHaveAttribute('data-tour-mode','live');await expect(tour.locator('#output')).toHaveText(await page.locator('#output').innerText());expect(await audit(tour)).toEqual(before);}finally{await tour.close();}
});
for(const kind of ['heist','flight','race'] as const)for(const dialog of ['score','high-scores'] as const)test(`${kind} runs to completion with ${dialog} open before admission`,async({page})=>{
 test.setTimeout(180000);await ready(page);await page.fill('#limit','120');await page.uncheck('#authorize-executive-hovering');await page.selectOption('#authorize-display-speed','225');
 for(const [id,on]of [['stamp-heists',kind==='heist'],['paper-flights',kind==='flight'],['chair-races',kind==='race']] as const)await page.locator('#authorize-'+id).setChecked(on);
 await page.click('#run-button');const target=kind==='race'?44:24;await expect.poll(async()=>Number(await page.locator('body').getAttribute('data-live-through')),{timeout:30000}).toBeGreaterThanOrEqual(target);
 await page.locator('#pause-reading').click();await demoAction(page,'check','#executive-hovering');await demoAction(page,'selectOption','#display-speed','0');await page.locator('#supervision-pause').click();
 if(dialog==='score')await page.locator('#portfolio-open').click();else await page.locator('#score-cluster [data-high-scores-open="board"]').first().click();
 await expect(page.locator('#'+dialog+'-dialog')).toBeVisible();const panel=page.locator('#supervision-'+kind);
 await expect(panel).toHaveAttribute('data-active','true',{timeout:120000});const ordinal=Number(await page.locator('body').getAttribute('data-live-through'));
 await expect.poll(async()=>Number(await page.locator('body').getAttribute('data-live-through')),{timeout:50000}).toBeGreaterThan(ordinal);await expect(page.locator('#'+dialog+'-dialog')).toBeVisible();await expect(panel).not.toHaveAttribute('data-active','true');
});
test('explicit Pause freezes a shared flight and both views resume the same incident',async({page,context})=>{
 test.setTimeout(180000);await ready(page);await naturalFlight(page);await expect(page.locator('#supervision-canvas')).toHaveAttribute('data-rendered','true');await page.locator('#supervision-pause').click();await expect(page.locator('#supervision-pause')).toHaveAttribute('aria-pressed','true');
 const elapsed=await page.locator('#supervision-flight').getAttribute('data-elapsed'),url=await page.locator('#tour-live-new-tab').getAttribute('href');await background(page,true);await expect(page.locator('#supervision-canvas')).toHaveAttribute('data-renderer','suspended');const tour=await context.newPage();
 try{await tour.goto(url!);await expect(tour.locator('#office-flight')).toHaveAttribute('data-elapsed',elapsed!);await rendered(tour);await expect(tour.locator('#supervision-canvas')).not.toHaveAttribute('data-renderer','babylon');await tour.waitForTimeout(600);await expect(tour.locator('#office-flight')).toHaveAttribute('data-elapsed',elapsed!);await tour.getByRole('button',{name:'Resume run',exact:true}).click();await expect.poll(async()=>Number(await page.locator('#supervision-flight').getAttribute('data-elapsed'))).toBeGreaterThan(Number(elapsed));await tour.locator('#office-flight').getByRole('button',{name:'Land now'}).click();await expect(tour.locator('#office-flight')).toBeHidden({timeout:10000});await expect(page.locator('#supervision-flight')).toBeHidden();}finally{await tour.close();await background(page,false);}await page.selectOption('#watch-view','office');await expect(page.locator('#supervision-canvas')).toHaveAttribute('data-rendered','true');
});
test('a tour keeps the same live run progressing after the original view closes',async({page,context})=>{
 await ready(page);await page.fill('#limit','120');await page.uncheck('#authorize-executive-hovering');await page.selectOption('#authorize-display-speed','225');await page.click('#run-button');await expect.poll(async()=>Number(await page.locator('body').getAttribute('data-live-through'))).toBeGreaterThan(3);
 const run=await page.locator('body').getAttribute('data-live-run'),url=await page.locator('#tour-live-new-tab').getAttribute('href');const tour=await context.newPage();
 try{await tour.goto(url!);await expect(tour.locator('body')).toHaveAttribute('data-live-run',run!);const before=Number(await tour.locator('body').getAttribute('data-live-through'));await page.close();await expect.poll(async()=>Number(await tour.locator('body').getAttribute('data-live-through')),{timeout:20000}).toBeGreaterThan(before+5);await tour.locator('#office-stop-run').click();await expect(tour.locator('body')).toHaveAttribute('data-live-status','stopped');}finally{await tour.close();}
});
test('a readable live security rehearsal reaches the 3D tour and Stop cancels it in both views',async({page,context})=>{
 // This checks shared incident custody, including a readable fallback presenter.
 // Keep one GPU scene within the guarded container's memory budget.
 await page.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(this:HTMLCanvasElement,kind:any,...args:any[]){if(String(kind).includes('webgl'))return null;return get.call(this,kind,...args);} as typeof get;});
 await ready(page);await page.fill('#limit','100');await page.uncheck('#authorize-executive-hovering');await page.selectOption('#authorize-display-speed','225');await page.click('#run-button');await expect.poll(async()=>Number(await page.locator('body').getAttribute('data-live-through'))).toBeGreaterThan(1);
 await page.click('#tour-live-office');await expect(page.locator('#office-canvas')).toHaveAttribute('data-renderer','directory');await page.locator('.heist-security>summary').click();await page.selectOption('#heist-suspect','🐌');await page.click('#heist-rehearse');await expect(page.locator('#office-heist')).toBeVisible();
 await page.getByRole('button',{name:'Pause run',exact:true}).click();await expect(page.getByRole('button',{name:'Resume run',exact:true})).toBeVisible();
 const id=await page.locator('#office-heist').getAttribute('data-heist-id'),through=await page.locator('body').getAttribute('data-live-through'),before=await audit(page),url=await page.locator('#tour-live-new-tab').getAttribute('href');
 await background(page,true);const tour=await context.newPage();
 try{
  await tour.goto(url!);await rendered(tour);await expect(tour.locator('#office-heist')).toBeVisible();await expect(tour.locator('#office-heist')).toHaveAttribute('data-heist-id',id!);await expect(tour.locator('#office-heist')).toContainText('Security rehearsal');await expect(tour.locator('body')).toHaveAttribute('data-live-through',through!);
  await tour.click('#office-stop-run');await expect(tour.locator('body')).toHaveAttribute('data-live-status','stopped');await expect(tour.locator('#office-heist')).toBeHidden();expect(await audit(tour)).toEqual(before);
 }finally{await tour.close();await background(page,false);}
 await expect(page.locator('body')).toHaveAttribute('data-live-status','stopped');await expect(page.locator('#office-heist')).toBeHidden();await expect(page.locator('body')).toHaveAttribute('data-live-through',through!);
});
test('scores do not freeze a real flight, and the live tour can walk during it',async({page,context})=>{
 test.setTimeout(180000);await ready(page);await naturalFlight(page);const id=await page.locator('#supervision-flight').getAttribute('data-flight-id');
  await page.locator('#portfolio-open').click();await expect(page.locator('#score-dialog')).toBeVisible();await background(page,true);
 const url=await page.locator('#tour-live-new-tab').getAttribute('href'),tour=await context.newPage();
 try{
  await tour.goto(url!);await rendered(tour);await tour.locator('#office-walk').click();await expect.poll(async()=>(await diagnostics(tour)).view).toBe('walk');
  const before=await diagnostics(tour);await tour.locator('#office-canvas').focus();await tour.keyboard.down('KeyW');await tour.waitForTimeout(350);await tour.keyboard.up('KeyW');const after=await diagnostics(tour);expect(Math.hypot(after.camera.x-before.camera.x,after.camera.z-before.camera.z)).toBeGreaterThan(.1);
  await tour.locator('#office-follow-activity').click();await expect(tour.locator('#office-follow-activity')).toHaveAttribute('aria-pressed','true');await tour.waitForTimeout(200);await tour.locator('#office-follow-activity').click();await expect.poll(async()=>(await diagnostics(tour)).view).toBe('walk');const restored=await diagnostics(tour);expect(Math.hypot(restored.camera.x-after.camera.x,restored.camera.z-after.camera.z)).toBeLessThan(.05);
  await expect(page.locator('#score-dialog')).toBeVisible();await expect.poll(async()=>Number(await page.locator('body').getAttribute('data-live-through')),{timeout:40000}).toBeGreaterThan(30);await expect(page.locator('#score-dialog')).toBeVisible();await expect(tour.locator('#flight-records')).toContainText('Flight 30');await expect.poll(async()=>(await diagnostics(tour)).view).toBe('walk');expect(id).toBeTruthy();
 }finally{await tour.close();await background(page,false);}
});
test('a browser without SharedWorker keeps ordinary playback and explains the single-tab tour',async({page})=>{
 await page.addInitScript(()=>Object.defineProperty(globalThis,'SharedWorker',{value:undefined,configurable:true}));await page.goto('/demo/');await expect(page.locator('#health-value')).toHaveText('LIVE');await expect(page.locator('#tour-live-new-tab')).toHaveAttribute('aria-disabled','true');await expect(page.locator('.live-tour-controls')).toContainText('run together in this tab');
 await demoAction(page,'selectOption','#display-speed','0');await demoAction(page,'click','#run-button');await expect(page.locator('#run-status')).toContainText('Mandate complete');await page.locator('#tour-live-office').click();await expect(page.locator('#office-experience')).toBeVisible();await expect(page.locator('#output')).toContainText('FizzBuzz');
});
test('an offline mobile tour joins the same run and uses readable controls without WebGL',async({page,context})=>{
 await ready(page);await demoAction(page,'selectOption','#display-speed','0');await demoAction(page,'click','#run-button');await expect(page.locator('#run-status')).toContainText('Mandate complete');await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 const url=await page.locator('#tour-live-new-tab').getAttribute('href'),run=await page.locator('body').getAttribute('data-live-run'),tour=await context.newPage();
 try{
  await tour.setViewportSize({width:390,height:844});await tour.emulateMedia({reducedMotion:'reduce'});await tour.addInitScript(()=>{const native=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(this:HTMLCanvasElement,kind:any,...args:any[]){if(String(kind).includes('webgl'))return null;return native.call(this,kind,...args);} as typeof native;});
  await context.setOffline(true);await tour.goto(url!);await expect(tour.locator('#health-value')).toHaveText('LIVE');await expect(tour.locator('body')).toHaveAttribute('data-live-run',run!);await expect(tour.locator('#office-live-status')).toContainText('15 / 15');await expect(tour.locator('#office-directory button')).toHaveCount(8);await expect(tour.locator('#office-mode-recorded')).toBeVisible();await tour.locator('#office-mode-recorded').click();await expect(tour.locator('#office-experience')).toHaveAttribute('data-tour-mode','recorded');
 }finally{await context.setOffline(false);await tour.close();}
});
test('an expired tour link never restarts its mandate and two views elect one audio presenter',async({page,context})=>{
 await ready(page);await demoAction(page,'selectOption','#display-speed','0');await demoAction(page,'click','#run-button');await expect(page.locator('#run-status')).toContainText('Mandate complete');const run=await page.locator('body').getAttribute('data-live-run');
 const tour=await context.newPage();try{
  await tour.goto('/demo/?tour=live&desk=facilities&session=expired-session');await expect(tour.locator('#health-value')).toHaveText('LIVE');await expect(tour.locator('.live-tour-controls')).toContainText('no old mandate was restarted');await expect(tour.locator('body')).toHaveAttribute('data-live-run',run!);
  const owners=async()=>Number(await page.locator('body').getAttribute('data-live-audio')==='true')+Number(await tour.locator('body').getAttribute('data-live-audio')==='true');await expect.poll(owners).toBe(1);await page.bringToFront();await expect.poll(owners).toBe(1);await tour.close();await expect(page.locator('body')).toHaveAttribute('data-live-audio','true');
 }finally{if(!tour.isClosed())await tour.close();}
});
test('an operational page cannot take publication ownership from a working demo',async({page,context})=>{
 await page.goto('/');await expect(page.locator('#operations-health-value')).toHaveText('LIVE');const demo=await context.newPage();
 try{await ready(demo);await expect(demo.locator('body')).toHaveAttribute('data-live-publisher','true');await demoAction(demo,'selectOption','#display-speed','0');await demoAction(demo,'click','#run-button');await expect(demo.locator('#run-status')).toContainText('Mandate complete');await expect.poll(()=>demo.evaluate(()=>JSON.parse(localStorage.getItem('slopbuzz:enterprise-score:v2')||'null')?.current?.verification.through)).toBe('15');}finally{await demo.close();}
});
test('a background presenter catches up once without duplicating its disclosed archive',async({page,context})=>{
 await ready(page);await page.fill('#limit','120');await page.uncheck('#authorize-executive-hovering');await page.selectOption('#authorize-display-speed','225');await page.click('#run-button');await expect.poll(async()=>Number(await page.locator('body').getAttribute('data-live-through'))).toBeGreaterThan(3);
 const url=await page.locator('#tour-live-new-tab').getAttribute('href'),tour=await context.newPage();
 try{
  await tour.goto(url!);await expect(tour.locator('#health-value')).toHaveText('LIVE');await page.evaluate(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));});
  const before=Number(await tour.locator('body').getAttribute('data-live-through'));await expect.poll(async()=>Number(await tour.locator('body').getAttribute('data-live-through'))).toBeGreaterThan(before+5);await tour.locator('#office-stop-run').click();await expect(tour.locator('body')).toHaveAttribute('data-live-status','stopped');
  await page.evaluate(()=>{Object.defineProperty(document,'hidden',{value:false,configurable:true});document.dispatchEvent(new Event('visibilitychange'));});await expect(page.locator('#output')).toHaveText(await tour.locator('#output').innerText());
  const through=Number(await tour.locator('body').getAttribute('data-live-through'));expect((await page.locator('#output').innerText()).trim().split('\n')).toHaveLength(through);
 }finally{await tour.close();}
});
