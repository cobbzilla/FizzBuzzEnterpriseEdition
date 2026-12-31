import {test,expect,type Page} from '@playwright/test';
import {floorClear} from '../web/office-custodial-model.ts';
import {addresses,foundingEstate} from '../web/office-layout.ts';
import type {FelineMess} from '../web/office-feline-floor.ts';
import {department} from './demo-controls';

test.describe.configure({mode:'serial'});
async function seed(page:Page,unlocked=false){
 const piles:FelineMess[]=[];
 if(unlocked){for(let i=0;i<8;i++)piles.push({id:piles.length+1,visit:1,room:'reception',kind:'defecation',x:-.3+Math.sin(i*Math.PI/4)*.48,z:-.9+Math.cos(i*Math.PI/4)*.48});}
 else for(let x=-2.8;x<2.9;x+=.36)for(let z=-2.3;z<2.5;z+=.36){const world=addresses(foundingEstate).local('reception',{x,y:0,z});if(floorClear(world,.28,foundingEstate))piles.push({id:piles.length+1,visit:1,room:'reception',kind:'defecation',x,z});}
 await page.addInitScript(({piles,unlocked})=>{if(localStorage.getItem('obstruction-seeded'))return;localStorage.setItem('obstruction-seeded','yes');localStorage.setItem('slopbuzz:feline:v1',JSON.stringify({version:1,enabled:false}));for(const pile of piles)localStorage.setItem('slopbuzz:feline:v1:mess:'+pile.id,JSON.stringify(pile));if(unlocked)localStorage.setItem('slopbuzz:badge-cabinet:v2',JSON.stringify({affairs:{firstEarned:'2026-12-31T00:00:00Z',tier:'1'}}));},{piles,unlocked});
 await page.goto('/demo/');await expect(page.locator('#health-value')).toHaveText('LIVE');
 await page.evaluate(()=>{const events:unknown[]=[];(window as unknown as {firingAudio:unknown[]}).firingAudio=events;for(const kind of ['sound-played','sound-ended'])document.addEventListener(kind,event=>{const d=(event as CustomEvent).detail;if(d.id==='tablet-fired-loop')events.push({kind,...d});});});
 await page.fill('#limit','1000');for(const id of ['paper-flights','stamp-heists','chair-races'])await page.uncheck('#authorize-'+id);await page.selectOption('#authorize-display-speed','0');await page.click('#run-button');
}
test('terminal blockage loops the supplied announcement, survives reload, and acknowledges the final score',async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await page.setViewportSize({width:390,height:844});await seed(page);await page.click('#supervision-fullscreen');await expect(page.locator('#office-fullscreen')).toBeVisible();
 await expect(page.locator('#tablet-fired')).toBeVisible({timeout:45000});await expect(page.locator('body')).toHaveAttribute('data-live-status','failed');
 const through=await page.locator('body').getAttribute('data-live-through');await page.keyboard.press('Escape');await expect(page.locator('#tablet-fired')).toBeVisible();
 await expect.poll(()=>page.evaluate(()=>(window as unknown as {firingAudio:{kind:string;loop:boolean}[]}).firingAudio.some(e=>e.kind==='sound-played'&&e.loop))).toBe(true);
 await page.locator('#tablet-fired [data-sound-toggle]').click();await expect(page.locator('html')).toHaveAttribute('data-sound-state','muted');await expect.poll(()=>page.evaluate(()=>(window as unknown as {firingAudio:{kind:string}[]}).firingAudio.some(e=>e.kind==='sound-ended'))).toBe(true);
 await page.locator('#tablet-fired [data-sound-toggle]').click();await expect(page.locator('html')).toHaveAttribute('data-sound-state','running');await page.screenshot({path:'tmp/feline-fired-phone.png'});
 const box=(await page.locator('#tablet-fired-confirm').boundingBox())!;expect(box.width).toBeGreaterThan(200);expect(box.x).toBeGreaterThanOrEqual(0);expect(box.x+box.width).toBeLessThanOrEqual(390);
 await page.waitForTimeout(300);expect(await page.locator('body').getAttribute('data-live-through')).toBe(through);await page.reload();await expect(page.locator('#tablet-fired')).toBeVisible();
 await page.click('#tablet-fired-confirm');await expect(page.locator('#tablet-fired')).toBeHidden();await expect(page.locator('#score-dialog')).toBeVisible();await expect(page.locator('#portfolio-status')).toContainText('FIRED');await expect(page.locator('#score-reconciliation')).toContainText('firing penalty (50%)');
 const score=await page.locator('#portfolio-total').textContent();await page.click('[data-score-tab="badges"]');await expect(page.locator('[data-badge="fired"]')).toHaveAttribute('data-earned','true');await page.click('#score-close');await page.reload();await expect(page.locator('#health-value')).toHaveText('LIVE');await expect(page.locator('#tablet-fired')).toBeHidden();await department(page,'observe');await page.click('#portfolio-open');await expect(page.locator('#portfolio-total')).toHaveText(score!);expect(errors).toEqual([]);
});
test('an unlocked Roomba clears a blocked station and production resumes without dismissal',async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await seed(page,true);await expect(page.locator('#tablet-obstruction-status')).toBeVisible({timeout:45000});
 const before=Number(await page.locator('#supervision-pane').getAttribute('data-observed-steps'));await page.click('#drive-roomba');await expect(page.locator('#custodial-controls')).toBeVisible();await page.locator('#office-canvas').focus();await page.keyboard.down('ArrowDown');try{await page.waitForTimeout(1800);}finally{await page.keyboard.up('ArrowDown');}
 await page.click('#custodial-end');await department(page,'observe');await expect(page.locator('#tablet-fired')).toBeHidden();await expect.poll(async()=>Number(await page.locator('#supervision-pane').getAttribute('data-observed-steps')),{timeout:20000}).toBeGreaterThan(before);await page.click('#stop-reading');expect(errors).toEqual([]);
});
test('terminal failure remains usable without SharedWorker or WebGL and opens its final score',async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await page.addInitScript(()=>{Object.defineProperty(window,'SharedWorker',{value:undefined});const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(this:HTMLCanvasElement,kind:string,...args:unknown[]){if(['webgl','webgl2','experimental-webgl'].includes(kind))return null;return Reflect.apply(original,this,[kind,...args]);} as typeof original;});
 await seed(page);await expect(page.locator('#tablet-fired')).toBeVisible({timeout:45000});await page.click('#tablet-fired-confirm');await expect(page.locator('#score-dialog')).toBeVisible();await expect(page.locator('#portfolio-status')).toContainText('FIRED');await expect(page.locator('#score-reconciliation')).toContainText('firing penalty (50%)');expect(errors).toEqual([]);
});
