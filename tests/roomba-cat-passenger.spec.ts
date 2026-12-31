import {test,expect,type Page} from '@playwright/test';
import {FelineCoordinator,type OfficeCat} from '../web/office-feline-model.ts';
import {CustodialCoordinator} from '../web/office-custodial-model.ts';
import {foundingEstate} from '../web/office-layout.ts';
import type {OfficeSceneState,OfficeRenderer} from '../web/office-renderer.ts';
import type {OfficeDiagnostics} from '../web/office-world.ts';
import {department} from './demo-controls.ts';

async function scene(page:Page,canvas='#supervision-canvas'):Promise<OfficeDiagnostics>{await expect(page.locator(canvas)).toHaveAttribute('data-rendered','true');return page.locator(canvas).evaluate(async c=>{const m=await import((c as HTMLCanvasElement).dataset.module!);return m.inspectOffice(c);});}
async function watchNavigation(page:Page){
 return page.evaluate(()=>{const audit={desks:[] as string[],fullscreen:[] as string[],canvas:document.getElementById('supervision-canvas')};(window as unknown as {driveNavigation:typeof audit}).driveNavigation=audit;document.addEventListener('demo-desk-change',()=>audit.desks.push(document.body.dataset.desk!));document.addEventListener('office-fullscreen-change',()=>audit.fullscreen.push(document.getElementById('office-fullscreen-surface')!.dataset.view!));return {url:location.href,history:history.length};});
}
async function samePage(page:Page,before:{url:string;history:number}){
 expect(await page.evaluate(()=>{const audit=(window as unknown as {driveNavigation:{desks:string[];fullscreen:string[];canvas:HTMLElement}}).driveNavigation;return {url:location.href,history:history.length,desks:audit.desks,fullscreen:audit.fullscreen,sameCanvas:audit.canvas===document.getElementById('supervision-canvas')};})).toEqual({...before,desks:[],fullscreen:[],sameCanvas:true});
 await expect(page.locator('body')).toHaveAttribute('data-desk','observe');await expect(page.locator('#desk-facilities')).toBeHidden();
}

async function ready(page:Page,fallback=false){
 page.on('console',message=>{if(message.type()==='warning'&&message.text().includes('Office graphics fallback:'))console.log(message.text());});
 // Keep the seeded cat beside the parked robot while the live run and cold GPU view open.
 const feline=new FelineCoordinator().saved();feline.serial=1;feline.randomState=7;feline.cat={...new CustodialCoordinator(undefined,true).snapshot.pose,visit:1,elapsed:1000,duration:90000,mode:'walk',modeMs:0,path:[],messDone:true,messAt:90000,meowAt:30000,decisionAt:10000,delivered:false,boardingOffered:false};
 await page.addInitScript(({feline,fallback})=>{if(fallback)Object.defineProperty(window,'SharedWorker',{value:undefined});localStorage.setItem('slopbuzz:feline:v1',JSON.stringify(feline));localStorage.setItem('slopbuzz:badge-cabinet:v2',JSON.stringify({affairs:{firstEarned:'2026-12-31T00:00:00Z',tier:'1'}}));},{feline,fallback});
 await page.goto('/demo/');await expect(page.locator('#health-value')).toHaveText('LIVE');await page.fill('#limit','1000');for(const id of ['paper-flights','stamp-heists','chair-races'])await page.uncheck('#authorize-'+id);await page.selectOption('#authorize-display-speed','225');await page.click('#run-button');await expect(page.locator('body')).toHaveAttribute('data-desk','observe');
}
for(const fallback of [false,true])test(`${fallback?'fallback':'shared'} passenger drive stays in Observe throughout`,async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await ready(page,fallback);const priorView=await page.locator('#watch-view').inputValue(),before=await watchNavigation(page);await page.click('#drive-roomba');const hud=page.locator('#custodial-controls');await expect(page.locator('#supervision-stage > #custodial-controls')).toBeVisible();await expect.poll(async()=>(await scene(page)).camera.y).toBeCloseTo(.30,2);await samePage(page,before);await expect(page.locator('#custodial-passenger')).toBeVisible({timeout:15000});await expect(hud).toHaveAttribute('data-passenger','true');
 await expect(page.locator('.custodial-announcement')).toContainText('has a comment',{timeout:10000});await page.screenshot({path:`tmp/roomba-passenger-${fallback?'fallback':'shared'}.png`});
 const start=(await scene(page)).custodial!.pose;await page.locator('#supervision-canvas').focus();await page.keyboard.down('ArrowUp');await expect.poll(async()=>{const p=(await scene(page)).custodial!.pose;return Math.hypot(p.x-start.x,p.z-start.z);}).toBeGreaterThan(.2);await page.keyboard.up('ArrowUp');await page.keyboard.down('KeyD');await expect.poll(async()=>(await scene(page)).custodial!.pose.yaw).not.toBe(start.yaw);await page.keyboard.up('KeyD');await samePage(page,before);
 await page.click('#custodial-end');await expect(hud).toBeHidden();await expect(page.locator('#watch-view')).toHaveValue(priorView);await expect.poll(async()=>(await scene(page)).camera.y).toBeGreaterThan(.5);await samePage(page,before);await page.click('#stop-reading');expect(errors).toEqual([]);
});
test('a timed-out fullscreen drive stays in fullscreen Observe',async({page})=>{
 test.setTimeout(100000);const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await ready(page);await page.click('#supervision-fullscreen');await expect(page.locator('#office-fullscreen-surface')).toHaveAttribute('data-view','observe');const before=await watchNavigation(page);await page.click('#drive-roomba');await expect(page.locator('#office-fullscreen #supervision-stage > #custodial-controls')).toBeVisible();await expect.poll(async()=>(await scene(page)).camera.y).toBeCloseTo(.30,2);await page.locator('#supervision-canvas').focus();await samePage(page,before);
 await expect(page.locator('#custodial-controls')).toBeHidden({timeout:70000});await expect(page.locator('#office-fullscreen')).toBeVisible();await expect(page.locator('#office-fullscreen-surface')).toHaveAttribute('data-view','observe');await expect.poll(async()=>(await scene(page)).camera.y).toBeGreaterThan(.5);await samePage(page,before);await page.click('#office-fullscreen-exit');await page.click('#stop-reading');expect(errors).toEqual([]);
});

test('practice with unavailable graphics drives on the Observe map without changing run mode',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('slopbuzz:badge-cabinet:v2',JSON.stringify({affairs:{firstEarned:'2026-12-31T00:00:00Z',tier:'1'}})));
 await page.route('**/office-world.js',r=>r.abort());await page.goto('/demo/?desk=observe');await expect(page.locator('#health-value')).toHaveText('LIVE');await expect(page.locator('#observe-empty')).toBeVisible();const before=await watchNavigation(page),hovering=await page.locator('#executive-hovering').isChecked();await page.click('#drive-roomba');await expect(page.locator('#supervision-stage > #custodial-controls')).toBeVisible();await expect(page.locator('.custodial-map')).toBeVisible();await expect(page.locator('.custodial-toolbar')).toContainText('Practice');expect(await page.locator('#executive-hovering').isChecked()).toBe(hovering);await samePage(page,before);
 await page.locator('.custodial-map').focus();await page.keyboard.press('Escape');await expect(page.locator('#custodial-controls')).toBeHidden();await expect(page.locator('#observe-empty')).toBeVisible();await samePage(page,before);
});

test('Facilities driving stays there and deliberate navigation is respected',async({page})=>{
 await ready(page);await department(page,'facilities');await page.click('#office-enter');await page.click('#office-drive-roomba');await expect(page.locator('#office-stage > #custodial-controls')).toBeVisible();await expect.poll(async()=>(await scene(page,'#office-canvas')).camera.y).toBeCloseTo(.30,2);await expect(page.locator('body')).toHaveAttribute('data-desk','facilities');
 await department(page,'observe');await expect(page.locator('#supervision-stage > #custodial-controls')).toBeVisible();await expect.poll(async()=>(await scene(page)).camera.y).toBeCloseTo(.30,2);await page.setViewportSize({width:390,height:844});await page.screenshot({path:'tmp/roomba-in-observe-mobile.png'});const toolbar=await page.locator('.custodial-toolbar').boundingBox(),guide=await page.locator('.custodial-guide').boundingBox();if(guide)expect(guide.y).toBeGreaterThanOrEqual(toolbar!.y+toolbar!.height);await page.locator('#supervision-canvas').focus();await page.keyboard.press('Escape');await expect(page.locator('#custodial-controls')).toBeHidden();await expect(page.locator('body')).toHaveAttribute('data-desk','observe');await page.click('#stop-reading');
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
