import {test,expect,type Page} from '@playwright/test';
import {build} from 'esbuild';
import {watch,department,demoAction} from './demo-controls';
import {scoringStorageKey,netPoints,type ScoringRun} from '../web/scoring-service';
import {scorePopupStyle} from '../web/score-popups-config';
import type {} from './fixtures/score-popups';

test.use({locale:'de-DE',actionTimeout:15000});
test.beforeEach(async({},info)=>test.skip(info.project.metadata.engine==='js','Points presentation is shared by both numerical engines.'));
const shown='.office-points-popup:not([hidden])';
async function pauseOffice(page:Page){const button=page.locator('#pause-reading:visible, #supervision-pause:visible').first();if(await button.getAttribute('aria-disabled')!=='true'&&await button.getAttribute('aria-pressed')!=='true')await button.click();}
async function nextDecision(page:Page){
 const before=Number(await page.locator('#supervision-pane').getAttribute('data-observed-steps'));
 await page.locator('#supervision-next').click();
 await expect.poll(async()=>Number(await page.locator('#supervision-pane').getAttribute('data-observed-steps')),{intervals:[20,40,80]}).toBeGreaterThan(before);
}
async function fixture(page:Page){
 const bundle=await build({entryPoints:['tests/fixtures/score-popups.ts'],bundle:true,format:'esm',write:false,target:'es2022'});
 await page.route('**/points-fixture.js',route=>route.fulfill({contentType:'text/javascript',body:bundle.outputFiles[0].text}));
 await page.route('**/points-fixture',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><html><body><div style="position:relative;width:320px;height:240px;overflow:hidden;background:#e9e2d5"><canvas style="display:block;width:100%;height:100%"></canvas></div><script type="module" src="/points-fixture.js"></script></body></html>'}));
 await page.goto('/points-fixture');await page.waitForFunction(()=>!!window.scorePopupFixture);
}

test('real earned points float in the 3D office and fullscreen; replay does not earn effects',async({page},info)=>{
 test.setTimeout(120000);
 await page.goto('/demo/');await expect(page.locator('#health-value')).toHaveText('LIVE');
 await expect(page.locator('#authorize-points-animations')).toBeChecked();
 await page.evaluate(()=>{
  const samples:{kind:string;points:string}[]=[];(window as unknown as {pointSamples:typeof samples}).pointSamples=samples;
  new MutationObserver(records=>{for(const record of records){const node=record.target as HTMLElement;if(record.attributeName==='hidden'&&!node.hidden&&node.classList.contains('office-points-popup'))samples.push({kind:node.dataset.kind!,points:node.dataset.points!});}}).observe(document.getElementById('supervision-stage')!,{subtree:true,attributes:true,attributeFilter:['hidden']});
 });
 await page.fill('#limit','1');await page.check('#authorize-executive-hovering');await page.selectOption('#authorize-display-speed','0');await page.uncheck('#authorize-require-companion-roll-call');await page.click('#run-button');
 await watch(page,'office');await expect(page.locator('#supervision-canvas')).toHaveAttribute('data-rendered','true');
 await page.click('#supervision-fullscreen');
 await pauseOffice(page);
 // A label can remain allocated while its actor is off-camera. Select and
 // capture a visibly projected effect in one browser task, before it expires.
 const capture=()=>page.locator('#office-fullscreen '+shown).evaluateAll(nodes=>{
  const node=nodes.find(n=>n.getBoundingClientRect().width>0&&!n.parentElement!.hidden) as HTMLElement|undefined;
  return node?{points:node.dataset.points!,text:node.firstElementChild!.textContent,kind:node.dataset.kind,pointerEvents:getComputedStyle(node).pointerEvents,hidden:node.parentElement!.getAttribute('aria-hidden')}:null;
 });
 let sample=await capture();for(let i=0;i<90&&!sample;i++){await nextDecision(page);sample=await capture();}
 expect(sample,'A real earned-points effect must be visible in fullscreen').not.toBeNull();
 if(info.project.name==='chromium-auto')await page.screenshot({path:info.outputPath('earned-points-fullscreen.png')});
 expect(BigInt(sample!.points)).toBeGreaterThan(0n);
 expect(sample!.text).toBe('+'+BigInt(sample!.points).toLocaleString('de-DE'));
 expect(sample!.hidden).toBe('true');expect(sample!.pointerEvents).toBe('none');
 expect(sample!.kind).toBe('pending');
 await page.click('#office-fullscreen-exit');
 await demoAction(page,'uncheck','#points-animations');await expect(page.locator('#authorize-points-animations')).not.toBeChecked();await expect(page.locator(shown)).toHaveCount(0);
 const pendingBefore=BigInt(await page.locator('#portfolio-open [data-score-pending]').getAttribute('data-points')||'0');
 for(let i=0;i<3;i++)await nextDecision(page);
 expect(BigInt(await page.locator('#portfolio-open [data-score-pending]').getAttribute('data-points')||'0')).toBeGreaterThan(pendingBefore);await expect(page.locator(shown)).toHaveCount(0);
 await demoAction(page,'check','#points-animations');await expect(page.locator('#authorize-points-animations')).toBeChecked();await expect(page.locator(shown)).toHaveCount(0);
 await page.click('#supervision-fullscreen');
 for(let i=0;i<90&&await page.locator('#supervision-pause').getAttribute('aria-disabled')!=='true';i++)await nextDecision(page);
 await expect(page.locator('#run-status')).toContainText('Mandate complete',{timeout:90000});
 await expect(page.locator(shown)).toHaveCount(0);
 const samples=await page.evaluate(()=>(window as unknown as {pointSamples:{kind:string;points:string}[]}).pointSamples);
 expect(samples.filter(e=>e.kind==='pending').length).toBeGreaterThan(5);expect(samples.some(e=>e.kind==='banked')).toBe(true);
 await expect(page.locator('#portfolio-open [data-score-pending]')).toBeHidden();
 const before=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)!).current as ScoringRun,scoringStorageKey);
 expect(netPoints(before)).toBeGreaterThan(0n);expect(await page.locator('.office-points-popup').count()).toBeLessThanOrEqual(scorePopupStyle.maxVisible);
 await page.click('#office-fullscreen-exit');
 await page.evaluate(()=>{(window as unknown as {effects:number}).effects=0;new MutationObserver(records=>{for(const record of records)if(record.type==='attributes'&&record.attributeName==='hidden'&&!(record.target as HTMLElement).hidden&&(record.target as HTMLElement).classList.contains('office-points-popup'))(window as unknown as {effects:number}).effects++;}).observe(document.getElementById('supervision-stage')!,{subtree:true,attributes:true,attributeFilter:['hidden']});});
 await demoAction(page,'click','#personnel-replay');await pauseOffice(page);
 for(let i=0;i<90&&await page.locator('#supervision-pause').getAttribute('aria-disabled')!=='true';i++)await nextDecision(page);
 await expect(page.locator('#run-status')).toContainText('replay complete',{timeout:90000});
 expect(await page.evaluate(()=>(window as unknown as {effects:number}).effects)).toBe(0);
 expect(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)!).current,scoringStorageKey)).toEqual(before);
 await department(page,'authorize');await watch(page,'office');await expect(page.locator(shown)).toHaveCount(0);
});

test('localized popups wave upward, stay inside a narrow view and expire on schedule',async({page},info)=>{
 await fixture(page);
 await page.evaluate(()=>{window.scorePopupFixture.award('9007199254740993',0);window.scorePopupFixture.frame(0);});
 const popup=page.locator(shown);await expect(popup.locator(':scope > span').first()).toHaveText('+9.007.199.254.740.993');
 const start=await popup.boundingBox();expect(start!.x).toBeGreaterThanOrEqual(8);expect(start!.x+start!.width).toBeLessThanOrEqual(328);
 await page.evaluate(()=>{window.scorePopupFixture.clear();window.scorePopupFixture.award('1250',0);window.scorePopupFixture.frame(0);});
 await page.evaluate(time=>window.scorePopupFixture.frame(time),scorePopupStyle.durationMs*.1);const early=await popup.boundingBox();
 await page.evaluate(time=>window.scorePopupFixture.frame(time),scorePopupStyle.durationMs*.4);const later=await popup.boundingBox();
 expect(later!.y).toBeLessThan(early!.y);expect(Math.abs(later!.x-early!.x)).toBeGreaterThan(1);
 if(info.project.name==='chromium-auto')await page.screenshot({path:info.outputPath('earned-points-narrow.png')});
 await page.evaluate(time=>window.scorePopupFixture.frame(time),scorePopupStyle.durationMs-1);expect(Number(await popup.evaluate(node=>getComputedStyle(node).opacity))).toBeLessThan(.01);
 await page.evaluate(time=>window.scorePopupFixture.frame(time),scorePopupStyle.durationMs);await expect(page.locator(shown)).toHaveCount(0);
 await page.evaluate(time=>{window.scorePopupFixture.award('1250',time);window.scorePopupFixture.frame(time,true);},scorePopupStyle.durationMs*2);const still=await page.locator(shown).boundingBox();
 await page.evaluate(time=>window.scorePopupFixture.frame(time,true),scorePopupStyle.durationMs*2.8);const reduced=await page.locator(shown).boundingBox();expect(reduced).toEqual(still);expect(Number(await page.locator(shown).evaluate(node=>getComputedStyle(node).opacity))).toBeLessThan(.5);
});

test('award bursts coalesce exactly, recycle labels and clear on hiding or changing runs',async({page})=>{
 await fixture(page);
 await page.evaluate(()=>{for(let i=0;i<1000;i++)window.scorePopupFixture.award('9007199254740993',0);window.scorePopupFixture.frame(0);});
 await expect(page.locator(shown)).toHaveAttribute('data-points',String(9007199254740993n*1000n));
 for(let tick=1;tick<=20;tick++)await page.evaluate(time=>{window.scorePopupFixture.award('25',time);window.scorePopupFixture.frame(time);},tick*scorePopupStyle.spawnIntervalMs);
 expect(await page.locator('.office-points-popup').count()).toBeLessThanOrEqual(scorePopupStyle.maxVisible);
 const next=scorePopupStyle.spawnIntervalMs*20+1;
 await page.evaluate(time=>{window.scorePopupFixture.award('9',time,'replacement');window.scorePopupFixture.frame(time);},next);await expect(page.locator(shown)).toHaveCount(1);await expect(page.locator(shown+' > span').first()).toHaveText('+9');
 await page.evaluate(time=>{window.scorePopupFixture.award('100',time+1);window.scorePopupFixture.clear();window.scorePopupFixture.frame(time+2);},next);await expect(page.locator(shown)).toHaveCount(0);
 await page.evaluate(({time,life})=>{window.scorePopupFixture.award('500',time);window.scorePopupFixture.frame(time+life+1);},{time:next+3,life:scorePopupStyle.durationMs});await expect(page.locator(shown)).toHaveCount(0);
 await page.evaluate(()=>window.scorePopupFixture.dispose());await expect(page.locator('.office-points-layer')).toHaveCount(0);
});

test('banking sparkles, theft and recovery remain distinct; the preference clears all effects immediately',async({page},info)=>{
 await fixture(page);
 await page.evaluate(()=>{
  const f=window.scorePopupFixture;f.award('1250',0,undefined,'banked');f.frame(0);
  f.award('100',80,undefined,'stolen');f.frame(80);f.award('80',160,undefined,'recovered');f.frame(160);
 });
 const bank=page.locator(shown+'[data-kind="banked"]'),loss=page.locator(shown+'[data-kind="stolen"]'),recovery=page.locator(shown+'[data-kind="recovered"]');
 await expect(bank.locator(':scope > span')).toHaveText('+1.250');await expect(bank.locator('.office-points-caption')).toHaveText('Banked');
 await expect(bank.locator('.office-points-sparkle:not([hidden])')).toHaveCount(scorePopupStyle.sparkleCount);
 await expect(loss.locator(':scope > span')).toHaveText('−100');await expect(recovery.locator(':scope > span')).toHaveText('+80');
 const colors=await page.locator(shown).evaluateAll(nodes=>nodes.map(n=>getComputedStyle(n).color));expect(new Set(colors).size).toBe(3);
 const boxes=await page.locator(shown+' > span').evaluateAll(nodes=>nodes.map(n=>{const b=n.getBoundingClientRect();return {top:b.top,bottom:b.bottom};}).sort((a,b)=>a.top-b.top));
 for(let i=1;i<boxes.length;i++)expect(boxes[i].top).toBeGreaterThan(boxes[i-1].bottom);
 if(info.project.name==='chromium-auto')await page.screenshot({path:info.outputPath('banking-theft-recovery.png')});
 await page.uncheck('#points-animations');await expect(page.locator(shown)).toHaveCount(0);
 await page.evaluate(()=>{window.scorePopupFixture.award('500',200,undefined,'banked');window.scorePopupFixture.frame(200);});await expect(page.locator(shown)).toHaveCount(0);
 await page.check('#points-animations');await page.evaluate(()=>window.scorePopupFixture.frame(210));await expect(page.locator(shown)).toHaveCount(0);
 await page.evaluate(()=>{window.scorePopupFixture.award('90',300,undefined,'banked');window.scorePopupFixture.frame(300,true);});
 const before=await page.locator('.office-points-sparkle:not([hidden])').first().boundingBox();
 await page.evaluate(()=>window.scorePopupFixture.frame(500,true));expect(await page.locator('.office-points-sparkle:not([hidden])').first().boundingBox()).toEqual(before);
 await page.uncheck('#points-animations');await page.reload();await page.waitForFunction(()=>!!window.scorePopupFixture);await expect(page.locator('#points-animations')).not.toBeChecked();
});
