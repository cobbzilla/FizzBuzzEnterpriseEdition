import {test,expect,type Page} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {demoAction,department} from './demo-controls';
import {scoringStorageKey,type ScoringRun} from '../web/scoring-service';
import type {OfficeDiagnostics} from '../web/office-world';
const expected=(n:number)=>Array.from({length:n},(_,i)=>{const v=i+1;return v%15===0?'FizzBuzz':v%3===0?'Fizz':v%5===0?'Buzz':String(v);}).join('\n')+'\n';
const errors=new WeakMap<Page,string[]>();
test.beforeEach(async({page},info)=>{page.setDefaultTimeout(15000);errors.set(page,[]);page.on('pageerror',e=>errors.get(page)!.push(e.message));await page.route('**/runtime-config.json',async route=>{const response=await route.fetch();await route.fulfill({json:{...await response.json(),engine:info.project.metadata.engine}});});});
test.afterEach(async({page})=>expect(errors.get(page)).toEqual([]));
async function ready(page:Page){await page.goto('/demo/');await expect(page.locator('#health-value')).toHaveText('LIVE');}
async function naturalRace(page:Page){
 await ready(page);await page.fill('#limit','80');await page.uncheck('#authorize-executive-hovering');await page.uncheck('#authorize-stamp-heists');await page.uncheck('#authorize-paper-flights');await page.selectOption('#authorize-display-speed','225');await page.click('#run-button');
 await expect.poll(async()=>parseInt((await page.locator('#output-count').textContent())!),{timeout:30000}).toBeGreaterThanOrEqual(42);await page.click('#pause-reading');
 await demoAction(page,'check','#executive-hovering');await demoAction(page,'selectOption','#display-speed','0');await page.selectOption('#watch-view','output');await page.click('#supervision-pause');
 await expect(page.locator('#supervision-race')).toBeVisible({timeout:120000});await page.click('#supervision-pause');await expect(page.locator('#supervision-pause')).toHaveAttribute('aria-pressed','true');
}
async function current(page:Page){return page.evaluate(key=>JSON.parse(localStorage.getItem(key)!).current as ScoringRun,scoringStorageKey);}
async function scene(page:Page):Promise<OfficeDiagnostics>{return page.locator('#supervision-canvas').evaluate(async c=>{const canvas=c as HTMLCanvasElement,m=await import(canvas.dataset.module!);return m.inspectOffice(canvas);});}

test('race preference is consistent, restored, and has no manual launch control',async({page})=>{
 await ready(page);await expect(page.locator('#authorize-chair-races')).toBeChecked();await expect(page.locator('#chair-races')).toBeChecked();await page.uncheck('#authorize-chair-races');await page.reload();await expect(page.locator('#health-value')).toHaveText('LIVE');await expect(page.locator('#authorize-chair-races')).not.toBeChecked();await page.uncheck('#authorize-executive-hovering');await page.selectOption('#authorize-display-speed','0');await page.fill('#limit','5');await page.click('#run-button');await expect(page.locator('#run-status')).toContainText('Mandate complete');await expect(page.locator('#chair-races')).not.toBeChecked();await demoAction(page,'check','#chair-races');await expect(page.locator('[data-race-enabled]')).toHaveCount(2);await expect(page.locator('[data-race-enabled]:checked')).toHaveCount(2);await expect(page.locator('#race-rehearse,#race-launch')).toHaveCount(0);
});

test('natural race holds exact output, freezes for moves, completes once and restores the view',async({page})=>{
 test.setTimeout(180000);await naturalRace(page);const panel=page.locator('#supervision-race');await expect(page.locator('#watch-view')).toHaveValue('office');await expect(page.locator('#watch-view')).toBeDisabled();
 const output=await page.locator('#output').textContent(),elapsed=await panel.getAttribute('data-elapsed');await page.waitForTimeout(220);expect(await panel.getAttribute('data-elapsed')).toBe(elapsed);expect(await page.locator('#output').textContent()).toBe(output);
 await expect.poll(async()=>(await scene(page)).race?.actors.length).toBe(3);const cast=(await scene(page)).race!.actors;const canvas=await page.locator('#supervision-canvas').boundingBox();expect(canvas).not.toBeNull();for(const actor of cast){expect(actor.x).toBeGreaterThan(0);expect(actor.x).toBeLessThan(canvas!.width);expect(actor.y).toBeGreaterThan(0);expect(actor.y).toBeLessThan(canvas!.height);}await page.locator('#supervision-canvas').click({position:{x:cast[2].x,y:cast[2].y}});await expect(panel.locator('[data-racer="2"]')).toHaveAttribute('aria-pressed','true');await panel.locator('[data-racer="0"]').click();
 await page.selectOption('#supervision-race-route','smooth');await page.selectOption('#supervision-race-handoff','rolling');
 await page.click('#watch-settings-toggle');await page.click('#watch-reorganize');await expect(panel).toContainText('Chairs secured');await page.waitForTimeout(200);expect(await panel.getAttribute('data-elapsed')).toBe(elapsed);await page.click('#watch-waive');await expect(page.locator('#watch-settings-toggle')).toHaveAttribute('aria-expanded','false');await expect(page.locator('#supervision-race-route')).toHaveValue('smooth');
 await page.screenshot({path:test.info().outputPath('chair-grid.png')});
 await page.click('#supervision-pause');await expect(panel).toHaveAttribute('data-phase','racing',{timeout:10000});await page.screenshot({path:test.info().outputPath('chair-racing.png')});await expect(panel).toBeHidden({timeout:35000});await expect(page.locator('#watch-view')).toHaveValue('output');await expect(page.locator('#watch-view')).toBeEnabled();
 await expect(page.locator('#flight-arrival-notice')).toContainText('points earned');const score=await current(page);expect(score.counters.races).toBe('1');expect(score.badges.raceLicense).toBe('1');expect(score.badges.raceMove).toBe('1');expect(Object.values(score.buckets).every(b=>BigInt(b.points)>=0n)).toBe(true);expect(Object.entries(score.buckets).filter(([k])=>k.startsWith('raceLeg|')).reduce((sum,[,b])=>sum+BigInt(b.quantity),0n)).toBe(9n);
 await demoAction(page,'click','#reveal-all');await expect(page.locator('#run-status')).toContainText('Mandate complete');await expect(page.locator('#output')).toHaveText(expected(80));expect((await current(page)).counters.races).toBe('1');await expect(page.locator('#race-records li')).toHaveCount(1);
});

test('mobile reduced-motion race supports fullscreen keyboard controls and safe opt-out',async({page})=>{
 test.setTimeout(180000);await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'reduce'});await naturalRace(page);await page.click('#supervision-fullscreen');const panel=page.locator('#supervision-race');await expect(panel).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 const axe=await new AxeBuilder({page}).include('#supervision-race').withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();expect(axe.violations).toEqual([]);
 await page.screenshot({path:test.info().outputPath('chair-mobile.png')});const before=await current(page);const skip=panel.getByRole('button',{name:'Skip ceremony'});await skip.focus();await page.keyboard.press('Enter');await expect(panel).toBeHidden();expect((await current(page)).counters.races).toBeUndefined();expect((await current(page)).buckets['raceCompletion|1']).toBeUndefined();expect(BigInt((await current(page)).gross)).toBeGreaterThanOrEqual(BigInt(before.gross));await page.keyboard.press('Escape');
 await expect(page.locator('#office-fullscreen')).not.toBeVisible();await expect(page.locator('html')).not.toHaveClass(/office-is-fullscreen/);
 await demoAction(page,'uncheck','#chair-races');await demoAction(page,'click','#reveal-all');await expect(page.locator('#output')).toHaveText(expected(80));await page.reload();await expect(page.locator('#health-value')).toHaveText('LIVE');await expect(page.locator('#chair-races')).not.toBeChecked();
});
