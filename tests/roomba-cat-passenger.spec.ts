import {test,expect,type Page} from '@playwright/test';
import {FelineCoordinator,type OfficeCat} from '../web/office-feline-model.ts';
import {CustodialCoordinator} from '../web/office-custodial-model.ts';
import {foundingEstate} from '../web/office-layout.ts';
import type {OfficeSceneState,OfficeRenderer} from '../web/office-renderer.ts';

async function ready(page:Page,fallback=false){
 // Keep the seeded cat beside the parked robot while the live run and cold GPU view open.
 const feline=new FelineCoordinator().saved();feline.serial=1;feline.randomState=7;feline.cat={...new CustodialCoordinator(undefined,true).snapshot.pose,visit:1,elapsed:1000,duration:90000,mode:'walk',modeMs:0,path:[],messDone:true,messAt:90000,meowAt:30000,decisionAt:10000,delivered:false,boardingOffered:false};
 await page.addInitScript(({feline,fallback})=>{if(fallback)Object.defineProperty(window,'SharedWorker',{value:undefined});localStorage.setItem('slopbuzz:feline:v1',JSON.stringify(feline));localStorage.setItem('slopbuzz:badge-cabinet:v2',JSON.stringify({affairs:{firstEarned:'2026-12-31T00:00:00Z',tier:'1'}}));},{feline,fallback});
 await page.goto('/demo/');await expect(page.locator('#health-value')).toHaveText('LIVE');await page.fill('#limit','1000');for(const id of ['paper-flights','stamp-heists','chair-races'])await page.uncheck('#authorize-'+id);await page.selectOption('#authorize-display-speed','225');await page.click('#run-button');await expect(page.locator('body')).toHaveAttribute('data-desk','observe');
}
for(const fallback of [false,true])test(`${fallback?'fallback':'shared'} passenger drive returns to Observe after End drive`,async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await ready(page,fallback);await page.click('#drive-roomba');const hud=page.locator('#custodial-controls');await expect(hud).toBeVisible();await expect(page.locator('#custodial-passenger')).toBeVisible({timeout:15000});await expect(hud).toHaveAttribute('data-passenger','true');await expect(page.locator('.custodial-announcement')).toContainText('passenger');
 await expect(page.locator('.custodial-announcement')).toContainText('has a comment',{timeout:10000});await page.screenshot({path:`tmp/roomba-passenger-${fallback?'fallback':'shared'}.png`});
 await page.click('#custodial-end');await expect(hud).toBeHidden();await expect(page.locator('body')).toHaveAttribute('data-desk','observe');await expect(page.locator('#supervision-canvas')).toHaveAttribute('data-rendered','true');await expect(page.locator('#desk-facilities')).toBeHidden();await page.click('#stop-reading');expect(errors).toEqual([]);
});
test('a timed-out fullscreen drive returns to fullscreen Observe',async({page})=>{
 test.setTimeout(100000);const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await ready(page);await page.click('#supervision-fullscreen');await expect(page.locator('#office-fullscreen-surface')).toHaveAttribute('data-view','observe');await page.click('#drive-roomba');await expect(page.locator('#custodial-controls')).toBeVisible();await expect(page.locator('#office-fullscreen-surface')).toHaveAttribute('data-view','facilities');await page.locator('#office-canvas').focus();
 await expect(page.locator('#custodial-controls')).toBeHidden({timeout:70000});await expect(page.locator('body')).toHaveAttribute('data-desk','observe');await expect(page.locator('#office-fullscreen')).toBeVisible();await expect(page.locator('#office-fullscreen-surface')).toHaveAttribute('data-view','observe');await page.click('#office-fullscreen-exit');await page.click('#stop-reading');expect(errors).toEqual([]);
});
test('passenger tail and stealing paw render in the actual driving camera',async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));const robot=new CustodialCoordinator(undefined,true);robot.advance(0);expect(robot.start('visual')).toBe(true);const custodial=robot.snapshot,p=custodial.pose;
 const cat:OfficeCat={x:p.x,z:p.z-.09,yaw:p.yaw,visit:1,elapsed:3000,duration:90000,mode:'ride',modeMs:800,path:[],messDone:true,messAt:90000,meowAt:90000,decisionAt:90000,delivered:false,boardingOffered:true,ride:{drive:custodial.drive!.id,destination:{x:p.x+2,z:p.z}}};
 const state:OfficeSceneState={room:'reception',route:[],ordinal:'',text:'',paused:false,reducedMotion:false,quality:'standard',seed:1,layout:foundingEstate,custodial,custodialDriving:true,feline:{...new FelineCoordinator().snapshot,cat}};
 await page.route('**/passenger-visual-fixture',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html><body style="margin:0"><canvas id="probe" style="width:1000px;height:720px"></canvas></body></html>'}));await page.goto('/passenger-visual-fixture');
 await page.evaluate(async state=>{const config=await(await fetch('/runtime-config.json')).json(),m=await import('/'+config.assets+'office-world.js'),canvas=document.querySelector<HTMLCanvasElement>('#probe')!;const renderer=m.createOffice({canvas,state,interactive:false,onRoom(){},onProp(){},onStep(){},onView(){},onReady(){},onProblem(message:string){throw Error(message);}});(window as unknown as {passengerRenderer:OfficeRenderer}).passengerRenderer=renderer;},state);
 await expect(page.locator('#probe')).toHaveAttribute('data-rendered','true');await page.locator('#probe').screenshot({path:'tmp/roomba-passenger-tail.png'});
 for(const elapsed of [240,450]){cat.ride!.grab={elapsed,pests:[1],target:{x:.05,z:.48}};await page.evaluate(state=>(window as unknown as {passengerRenderer:OfficeRenderer}).passengerRenderer.update(state),state);await page.locator('#probe').screenshot({path:`tmp/roomba-passenger-paw-${elapsed}.png`});}
 await page.evaluate(()=>(window as unknown as {passengerRenderer:OfficeRenderer}).passengerRenderer.dispose());expect(errors).toEqual([]);
});
