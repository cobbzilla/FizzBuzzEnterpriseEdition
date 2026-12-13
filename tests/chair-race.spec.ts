import {test,expect,type Page} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {demoAction,department} from './demo-controls';
import {scoringStorageKey,netPoints,type ScoringRun} from '../web/scoring-service';
import {publicationReceipt} from '../web/leaderboard-model';
import {localLeaderboard} from '../scripts/high-scores-local';
import {raceInterval} from '../web/office-race-policy';
import type {OfficeDiagnostics} from '../web/office-world';
const expected=(n:number)=>Array.from({length:n},(_,i)=>{const v=i+1;return v%15===0?'FizzBuzz':v%3===0?'Fizz':v%5===0?'Buzz':String(v);}).join('\n')+'\n';
const errors=new WeakMap<Page,string[]>();
test.beforeEach(async({page},info)=>{page.setDefaultTimeout(15000);errors.set(page,[]);page.on('pageerror',e=>errors.get(page)!.push(e.message));await page.route('**/runtime-config.json',async route=>{const response=await route.fetch();await route.fulfill({json:{...await response.json(),engine:info.project.metadata.engine}});});});
test.afterEach(async({page})=>expect(errors.get(page)).toEqual([]));
async function ready(page:Page){await page.goto('/demo/');await expect(page.locator('#health-value')).toHaveText('LIVE');}
async function naturalRace(page:Page,limit='80'){
 await ready(page);await page.fill('#limit',limit);await page.uncheck('#authorize-executive-hovering');await page.uncheck('#authorize-stamp-heists');await page.uncheck('#authorize-paper-flights');await page.selectOption('#authorize-display-speed','225');await page.click('#run-button');
 await expect.poll(async()=>parseInt((await page.locator('#output-count').textContent())!),{timeout:30000}).toBeGreaterThanOrEqual(48);await page.click('#pause-reading');await expect(page.locator('#pause-reading')).toHaveAttribute('aria-pressed','true');
 await demoAction(page,'check','#executive-hovering');await demoAction(page,'selectOption','#display-speed','0');await page.selectOption('#watch-view','output');await page.click('#supervision-pause');
 await expect(page.locator('#supervision-race')).toBeVisible({timeout:120000});await page.click('#supervision-pause');await expect(page.locator('#supervision-pause')).toHaveAttribute('aria-pressed','true');
}
async function current(page:Page){return page.evaluate(key=>JSON.parse(localStorage.getItem(key)!).current as ScoringRun,scoringStorageKey);}
async function scene(page:Page):Promise<OfficeDiagnostics>{return page.locator('#supervision-canvas').evaluate(async c=>{const canvas=c as HTMLCanvasElement,m=await import(canvas.dataset.module!);return m.inspectOffice(canvas);});}
const quantity=(score:ScoringRun,rule:string)=>Object.entries(score.buckets).filter(([key])=>key.startsWith(rule+'|')).reduce((sum,[,bucket])=>sum+BigInt(bucket.quantity),0n);
async function storeActualRace(score:ScoringRun){
 const local=await localLeaderboard();
 try{
  const call=(path:string,method='GET',body?:unknown,cookie='')=>local.dispatch(new Request('https://race-scores.example/api/high-scores'+path,{method,headers:{Origin:'https://race-scores.example','Content-Type':'application/json',Cookie:cookie},...(body===undefined?{}:{body:JSON.stringify(body)})}),async()=>Response.json({success:true,hostname:'race-scores.example',action:'leaderboard-enroll'}));
  const enrollment=await call('/me','PUT',{name:'Chair Clerk',turnstileToken:'local-test'});expect(enrollment.status).toBe(200);const cookie=enrollment.headers.get('Set-Cookie')!.split(';')[0],receipt=publicationReceipt(score)!;
  for(let i=0;i<2;i++){const response=await call('/runs/'+score.id,'PUT',receipt,cookie);expect(response.status,await response.clone().text()).toBe(200);expect((await response.json()).entry).toMatchObject({runId:score.id,score:String(netPoints(score)),status:'completed'});}
  for(const board of ['daily','weekly','monthly','all-time']){const entries=await(await call('?board='+board)).json();expect(entries.total).toBe(1);expect(entries.entries[0]).toMatchObject({runId:score.id,score:String(netPoints(score)),name:'Chair Clerk'});}
 }finally{await local.dispose();}
}

test('race preference is consistent, restored, and has no manual launch control',async({page})=>{
 await ready(page);await expect(page.locator('#authorize-chair-races')).toBeChecked();await expect(page.locator('#chair-races')).toBeChecked();await page.uncheck('#authorize-chair-races');await page.reload();await expect(page.locator('#health-value')).toHaveText('LIVE');await expect(page.locator('#authorize-chair-races')).not.toBeChecked();await page.uncheck('#authorize-executive-hovering');await page.selectOption('#authorize-display-speed','0');await page.fill('#limit','5');await page.click('#run-button');await expect(page.locator('#run-status')).toContainText('Mandate complete');await expect(page.locator('#chair-races')).not.toBeChecked();await demoAction(page,'check','#chair-races');await expect(page.locator('[data-race-enabled]')).toHaveCount(2);await expect(page.locator('[data-race-enabled]:checked')).toHaveCount(2);await expect(page.locator('#race-rehearse,#race-launch')).toHaveCount(0);
});

test('natural race continues under scores and navigation, freezes for moves, and completes once',async({page})=>{
 test.setTimeout(180000);await naturalRace(page);const panel=page.locator('#supervision-race');await expect(page.locator('#watch-view')).toHaveValue('office');await expect(page.locator('#watch-view')).toBeDisabled();
 const output=await page.locator('#output').textContent(),assemblyElapsed=await panel.getAttribute('data-elapsed');await page.waitForTimeout(220);expect(await panel.getAttribute('data-elapsed')).toBe(assemblyElapsed);expect(await page.locator('#output').textContent()).toBe(output);
 await expect.poll(async()=>(await scene(page)).race?.actors.length).toBe(3);const cast=(await scene(page)).race!.actors;const canvas=await page.locator('#supervision-canvas').boundingBox();expect(canvas).not.toBeNull();for(const actor of cast){expect(actor.x).toBeGreaterThan(0);expect(actor.x).toBeLessThan(canvas!.width);expect(actor.y).toBeGreaterThan(0);expect(actor.y).toBeLessThan(canvas!.height);}await page.locator('#supervision-canvas').click({position:{x:cast[2].x,y:cast[2].y}});await expect(panel.locator('[data-racer="2"]')).toHaveAttribute('aria-pressed','true');await panel.locator('[data-racer="0"]').click();
 await page.selectOption('#supervision-race-route','smooth');await page.selectOption('#supervision-race-handoff','rolling');
 await page.screenshot({path:test.info().outputPath('chair-grid.png')});await page.click('#supervision-pause');await expect(panel).toHaveAttribute('data-phase','racing',{timeout:10000});
 await page.click('#portfolio-open');const modalElapsed=Number(await panel.getAttribute('data-elapsed'));await expect.poll(async()=>Number(await panel.getAttribute('data-elapsed'))).toBeGreaterThan(modalElapsed);await page.click('#score-close');
 await page.locator('.brand').click();await expect(page.locator('body')).toHaveAttribute('data-site-page','home');const awayElapsed=Number(await panel.getAttribute('data-elapsed'));await expect.poll(async()=>Number(await panel.getAttribute('data-elapsed'))).toBeGreaterThan(awayElapsed);expect(await page.locator('#output').textContent()).toBe(output);await page.click('#active-run-return');await expect(panel).toBeVisible();
 await expect.poll(async()=>quantity(await current(page),'raceLeg'),{timeout:15000}).toBeGreaterThan(0n);await page.click('#supervision-pause');await expect(page.locator('#supervision-pause')).toHaveAttribute('aria-pressed','true');const elapsed=await panel.getAttribute('data-elapsed'),legs=quantity(await current(page),'raceLeg');expect(Number(elapsed)).toBeGreaterThan(5000);
 await page.click('#watch-settings-toggle');await page.click('#watch-reorganize');await expect(panel).toContainText('Chairs secured');await page.waitForTimeout(200);expect(await panel.getAttribute('data-elapsed')).toBe(elapsed);await page.click('#watch-waive');await expect(page.locator('#watch-settings-toggle')).toHaveAttribute('aria-expanded','false');await expect(page.locator('#supervision-race-route')).toHaveValue('smooth');
 expect(quantity(await current(page),'raceLeg')).toBe(legs);expect(await page.locator('#output').textContent()).toBe(output);
 await page.click('#supervision-pause');await expect(panel).toHaveAttribute('data-phase','racing',{timeout:10000});await page.screenshot({path:test.info().outputPath('chair-racing.png')});await expect(panel).toBeHidden({timeout:35000});await expect(page.locator('#watch-view')).toHaveValue('output');await expect(page.locator('#watch-view')).toBeEnabled();
 await expect(page.locator('#flight-arrival-notice')).toContainText('points earned');const score=await current(page);expect(score.counters.races).toBe('1');expect(score.badges.raceLicense).toBe('1');expect(score.badges.raceMove).toBe('1');expect(Object.values(score.buckets).every(b=>BigInt(b.points)>=0n)).toBe(true);expect(Object.entries(score.buckets).filter(([k])=>k.startsWith('raceLeg|')).reduce((sum,[,b])=>sum+BigInt(b.quantity),0n)).toBe(9n);
 await demoAction(page,'click','#reveal-all');await expect(page.locator('#run-status')).toContainText('Mandate complete');await expect(page.locator('#output')).toHaveText(expected(80));expect((await current(page)).counters.races).toBe('1');await expect(page.locator('#race-records li')).toHaveCount(1);await storeActualRace(await current(page));
});

test('mobile reduced-motion race supports fullscreen keyboard controls and safe opt-out',async({page})=>{
 test.setTimeout(180000);await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'reduce'});await naturalRace(page);await page.click('#supervision-fullscreen');const panel=page.locator('#supervision-race');await expect(panel).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 const axe=await new AxeBuilder({page}).include('#supervision-race').withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();expect(axe.violations).toEqual([]);
 await page.screenshot({path:test.info().outputPath('chair-mobile.png')});const before=await current(page);const skip=panel.getByRole('button',{name:'Skip ceremony'});await skip.focus();await page.keyboard.press('Enter');await expect(panel).toBeHidden();expect((await current(page)).counters.races).toBeUndefined();expect((await current(page)).buckets['raceCompletion|1']).toBeUndefined();expect(BigInt((await current(page)).gross)).toBeGreaterThanOrEqual(BigInt(before.gross));await page.keyboard.press('Escape');
 await expect(page.locator('#office-fullscreen')).not.toBeVisible();await expect(page.locator('html')).not.toHaveClass(/office-is-fullscreen/);
 await demoAction(page,'uncheck','#chair-races');await demoAction(page,'click','#reveal-all');await expect(page.locator('#output')).toHaveText(expected(80));await page.reload();await expect(page.locator('#health-value')).toHaveText('LIVE');await expect(page.locator('#chair-races')).not.toBeChecked();
});

for(const ending of ['stop','replace','disable'] as const)test(`an active race can ${ending} without phantom completion points`,async({page})=>{
 test.setTimeout(180000);await naturalRace(page);const panel=page.locator('#supervision-race');await page.click('#supervision-pause');
 await expect.poll(async()=>quantity(await current(page),'raceLeg'),{timeout:20000}).toBeGreaterThan(0n);await page.click('#supervision-pause');await expect(page.locator('#supervision-pause')).toHaveAttribute('aria-pressed','true');
 const before=await current(page),output=await page.locator('#output').textContent(),legs=quantity(before,'raceLeg');
 if(ending==='stop')await page.click('#stop-reading');
 else if(ending==='disable')await demoAction(page,'uncheck','#chair-races');
 else{await department(page,'authorize');await page.fill('#limit','3');await page.uncheck('#authorize-executive-hovering');await page.selectOption('#authorize-display-speed','0');await page.click('#run-button');}
 await expect(panel).toBeHidden();if(ending==='replace')await expect.poll(async()=>(await current(page)).id).not.toBe(before.id);await page.waitForTimeout(300);const after=await current(page);
 expect(quantity(after,'raceCompletion')).toBe(0n);expect(quantity(after,'racePodium')).toBe(0n);expect(after.counters.races).toBeUndefined();
 if(ending==='replace'){expect(after.id).not.toBe(before.id);expect(quantity(after,'raceLeg')).toBe(0n);await expect(page.locator('#run-status')).toContainText('Mandate complete');await expect(page.locator('#output')).toHaveText(expected(3));}
 else{expect(after.id).toBe(before.id);expect(quantity(after,'raceLeg')).toBe(legs);expect(await page.locator('#output').textContent()).toBe(output);
  if(ending==='stop')expect(after.status).toBe('stopped');
  else{await expect(page.locator('#supervision-pause')).toHaveAttribute('aria-pressed','true');await demoAction(page,'click','#reveal-all');await expect(page.locator('#output')).toHaveText(expected(80));}
 }
});

test('subsequent natural heats share custody with flights while every antic is enabled',async({page})=>{
 test.setTimeout(300000);await naturalRace(page,'400');const race=page.locator('#supervision-race'),flight=page.locator('#supervision-flight');
 const first=await current(page),firstOrdinal=BigInt(first.incident!.ordinal),nextAppointments=BigInt(first.counters.appointments)+raceInterval('400',1n);
 await demoAction(page,'check','#paper-flights');await demoAction(page,'check','#stamp-heists');await race.getByRole('button',{name:'Skip ceremony'}).click();await expect(race).toBeHidden();
 let due=Number(firstOrdinal);while(BigInt(Math.floor(due/3)+Math.floor(due/5)-Math.floor(due/15))<nextAppointments)due++;
 // Advance genuine output with ordinary controls, then supervise the boundary.
 // No incident is injected and no clock or scoring state is rewritten.
 async function approach(ordinal:number){
  await demoAction(page,'uncheck','#executive-hovering');await demoAction(page,'selectOption','#display-speed','225');await page.click('#pause-reading');
  await expect.poll(async()=>parseInt((await page.locator('#output-count').textContent())!),{timeout:45000}).toBeGreaterThanOrEqual(ordinal-2);await page.click('#pause-reading');await expect(page.locator('#pause-reading')).toHaveAttribute('aria-pressed','true');
  await demoAction(page,'check','#executive-hovering');await demoAction(page,'selectOption','#display-speed','0');await page.selectOption('#watch-view','output');await page.click('#supervision-pause');
 }
 await approach(due);await expect(flight).toBeVisible({timeout:120000});await expect(race).toBeHidden();await expect(page.locator('#supervision-heist')).toBeHidden();await page.click('#supervision-pause');await expect(page.locator('#supervision-pause')).toHaveAttribute('aria-pressed','true');const flightOrdinal=BigInt((await current(page)).incident!.ordinal);expect(flightOrdinal-firstOrdinal).toBeGreaterThanOrEqual(30n);
 await flight.getByRole('button',{name:'Land now',exact:true}).click();await expect(flight).toBeHidden();await approach(Number(flightOrdinal)+30);
 await expect(race).toBeVisible({timeout:120000});await page.click('#supervision-pause');await expect(page.locator('#supervision-pause')).toHaveAttribute('aria-pressed','true');await expect(flight).toBeHidden();await expect(page.locator('#supervision-heist')).toBeHidden();const second=await current(page);
 expect(BigInt(second.incident!.ordinal)-flightOrdinal).toBeGreaterThanOrEqual(30n);expect(BigInt(second.counters.appointments)).toBeGreaterThanOrEqual(nextAppointments);expect(quantity(second,'raceCharter')).toBe(2n);
 await page.click('#supervision-pause');await expect(race).toBeHidden({timeout:35000});await demoAction(page,'click','#reveal-all');await expect(page.locator('#output')).toHaveText(expected(400));
 const completed=await current(page);expect(quantity(completed,'raceCharter')).toBe(2n);expect(completed.counters.races).toBe('1');expect(completed.counters.flights).toBe('1');await expect(page.locator('#race-records li')).toHaveCount(2);
});
