import {test,expect,type Page} from '@playwright/test';
import {department} from './demo-controls';
import {FelineCoordinator,type OfficeCat} from '../web/office-feline-model.ts';
import {FlightCoordinator,planFlight} from '../web/office-flight-model.ts';
import {RaceCoordinator,planRace} from '../web/office-race-model.ts';
import {HeistCoordinator,planHeist} from '../web/office-heist-model.ts';
import {CustodialCoordinator} from '../web/office-custodial-model.ts';
import {foundingEstate} from '../web/office-layout.ts';
import type {OfficeDiagnostics} from '../web/office-world.ts';
import type {OfficeSceneState} from '../web/office-renderer.ts';
test.describe.configure({mode:'serial'});test.use({deviceScaleFactor:1});
const errors=new WeakMap<Page,string[]>();
test.beforeEach(async({page})=>{errors.set(page,[]);page.on('pageerror',e=>errors.get(page)!.push(e.message));});
test.afterEach(async({page})=>expect(errors.get(page)).toEqual([]));
async function scene(page:Page,id='supervision-canvas'):Promise<OfficeDiagnostics>{return page.locator('#'+id).evaluate(async c=>{const canvas=c as HTMLCanvasElement;return(await import(canvas.dataset.module!)).inspectOffice(canvas);});}
async function seed(page:Page,arriving=false){const s=new FelineCoordinator().saved();s.serial=1;s.cat={visit:1,...new CustodialCoordinator(undefined,true).snapshot.pose,elapsed:1000,duration:90000,mode:'walk',modeMs:0,path:[],messDone:true,messAt:10000,meowAt:30000,decisionAt:0,delivered:false,boardingOffered:true} satisfies OfficeCat;
 if(arriving){s.cat=undefined;s.nextVisitMs=15000;}
 await page.addInitScript(s=>{if(!localStorage.getItem('camera-seeded')){localStorage.setItem('camera-seeded','1');localStorage.setItem('slopbuzz:feline:v1',JSON.stringify(s));localStorage.setItem('slopbuzz:badge-cabinet:v2',JSON.stringify({affairs:{firstEarned:'2026-12-14T12:00:00.000Z',tier:'1'}}));}},s);await page.goto('/demo/');await expect(page.locator('#health-value')).toHaveText('LIVE');}
async function start(page:Page){await page.fill('#limit','1000');for(const id of ['paper-flights','stamp-heists','chair-races'])await page.uncheck('#authorize-'+id);await page.selectOption('#authorize-display-speed','0');await page.click('#run-button');await expect(page.locator('#supervision-canvas')).toHaveAttribute('data-rendered','true');}
async function choose(page:Page,kind:string,office=false){await page.locator(office?'#office-camera-follow':'#camera-follow').click();await page.locator('#camera-follow-options [data-subject="'+kind+'"]').click();}

test('camera picker follows a cat without disturbing production or another tab, then falls back',async({page,context})=>{
 await seed(page,true);await start(page);await expect.poll(async()=>(await scene(page)).following?.selected).toBe('tabulator');await page.locator('#supervision-zoom-out').focus();
 await expect.poll(async()=>(await scene(page)).following?.selected,{timeout:25000}).toBe('cat');await expect(page.locator('#supervision-zoom-out')).toBeFocused();await expect(page.locator('#camera-follow-options')).toBeHidden();
 await choose(page,'tabulator');await page.waitForTimeout(500);expect((await scene(page)).following?.selected).toBe('tabulator');
 await expect(page.locator('#camera-follow')).toBeEnabled();await page.click('#camera-follow');await expect(page.locator('#camera-follow-options button:visible')).toHaveText(['▣Tabulator','🐈Cat']);await page.locator('[data-subject="cat"]').focus();await page.waitForTimeout(350);await expect(page.locator('[data-subject="cat"]')).toBeFocused();await page.keyboard.press('Enter');await expect.poll(async()=>(await scene(page)).following?.selected).toBe('cat');
 await expect.poll(async()=>{const s=await scene(page);return Math.hypot(s.camera.target.x-s.following!.anchor!.x,s.camera.target.z-s.following!.anchor!.z);}).toBeLessThan(.01);
 const before=await scene(page),steps=Number(await page.locator('#supervision-pane').getAttribute('data-observed-steps'));
 await expect.poll(async()=>Number(await page.locator('#supervision-pane').getAttribute('data-observed-steps')),{timeout:20000}).toBeGreaterThan(steps);const after=await scene(page);expect(after.camera.alpha).toBeCloseTo(before.camera.alpha,8);expect(after.camera.radius).toBeCloseTo(before.camera.radius,8);
 const second=await context.newPage();try{await second.goto('/demo/?desk=observe');await expect(second.locator('#health-value')).toHaveText('LIVE');await expect(second.locator('#supervision-canvas')).toHaveAttribute('data-rendered','true');expect((await scene(second)).following?.selected).toBe('cat');await choose(second,'tabulator');await page.bringToFront();expect((await scene(page)).following?.selected).toBe('cat');}finally{await second.close();}
 await page.screenshot({path:'tmp/camera-cat.png'});
 await page.locator('#office-cat').evaluate((e:HTMLInputElement)=>{e.checked=false;e.dispatchEvent(new Event('change',{bubbles:true}));});await expect.poll(async()=>(await scene(page)).following?.selected).toBe('tabulator');await expect(page.locator('#camera-follow')).toBeDisabled();await page.click('#stop-reading');
});

test('camera fullscreen picker steps away from golf and locks throughout Roomba driving',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'reduce'});await seed(page,true);await department(page,'observe');await page.click('#play-putting');await expect(page.locator('#putting-controls')).toBeVisible();await page.click('#office-fullscreen-enter');
 await expect(page.locator('#office-canvas')).toHaveAttribute('data-rendered','true');const golfCamera=(await scene(page,'office-canvas')).camera;
 await expect.poll(async()=>(await scene(page,'office-canvas')).feline?.visible,{timeout:25000}).toBe(true);await expect(page.locator('#putting-controls')).toBeVisible();await expect(page.locator('#office-camera-follow')).toHaveAttribute('data-following','tabulator');const afterArrival=(await scene(page,'office-canvas')).camera;expect(afterArrival.alpha).toBe(golfCamera.alpha);expect(afterArrival.beta).toBe(golfCamera.beta);expect(afterArrival.radius).toBe(golfCamera.radius);
 const button=page.locator('#office-camera-follow');await expect(button).toBeEnabled();const box=(await button.boundingBox())!;expect(box.width).toBeGreaterThanOrEqual(44);expect(box.height).toBeGreaterThanOrEqual(44);
 await page.locator('#putting-putt').focus();await page.keyboard.down('Space');await page.waitForTimeout(200);await button.click();await page.keyboard.up('Space');await expect(page.locator('#office-fullscreen #camera-follow-options')).toBeVisible();const menu=(await page.locator('#camera-follow-options').boundingBox())!;expect(menu.x).toBeGreaterThanOrEqual(0);expect(menu.x+menu.width).toBeLessThanOrEqual(390);await page.keyboard.press('Escape');await expect(page.locator('#putting-controls')).toBeVisible();await expect(page.locator('#putting-controls')).toHaveAttribute('data-strokes','0');
 await choose(page,'cat',true);await expect(page.locator('#putting-controls')).toBeHidden();await expect.poll(async()=>(await scene(page,'office-canvas')).following?.effective).toBe('cat');await expect(page.locator('#office-play-putting')).toHaveAttribute('aria-label',/Resume putting/);
 await button.click();await page.screenshot({path:'tmp/camera-fullscreen.png'});await page.keyboard.press('Escape');
 await page.click('#office-drive-roomba');await expect(page.locator('#custodial-controls')).toBeVisible();await expect(button).toBeDisabled();await expect.poll(async()=>(await scene(page,'office-canvas')).following?.effective).toBe('roomba');await page.waitForTimeout(350);await expect(button).toBeDisabled();await page.click('#custodial-end');await expect(button).toBeEnabled();await expect.poll(async()=>(await scene(page,'office-canvas')).following?.effective).toBe('cat');
 await page.click('#office-play-putting');await expect(page.locator('#putting-controls')).toBeVisible();await expect(page.locator('#putting-controls')).toHaveAttribute('data-strokes','0');await page.click('#putting-away');await page.click('#office-fullscreen-exit');
});

test('camera renderer tracks the actual plane and entire race with a stable view during heists',async({page})=>{
 const actors=[{id:'a',name:'Clerk',emoji:'🐕',rarity:'Common' as const},{id:'b',name:'Colleague',emoji:'🐢',rarity:'Common' as const}],flight=new FlightCoordinator();flight.start(planFlight('100','30','FizzBuzz','a',actors));flight.advance(0,true);flight.advance(5000,true);
 const race=new RaceCoordinator();race.start(planRace('100','60',actors));race.advance(0,true);race.advance(9000,true);
 const heist=new HeistCoordinator();heist.start(planHeist('100','11','a',actors));
 const base:OfficeSceneState={room:'reception',route:[],ordinal:'1',text:'1',paused:true,reducedMotion:false,quality:'economy',seed:1,layout:foundingEstate,followTarget:{kind:'tabulator'}};
 await page.route('**/camera-render-fixture',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html><body style="margin:0"><canvas id="probe" style="width:1000px;height:700px"></canvas></body></html>'}));await page.goto('/camera-render-fixture');
 await page.evaluate(async state=>{const config=await(await fetch('/runtime-config.json')).json(),url='/'+config.assets+'office-world.js',m=await import(url),c=document.querySelector<HTMLCanvasElement>('#probe')!;c.dataset.module=url;const renderer=m.createOffice({canvas:c,state,interactive:false,cameraOrbit:new m.OfficeCameraOrbit(),onRoom(){},onProp(){},onStep(){},onView(){},onReady(){},onProblem(message:string){throw Error(message);}});(window as any).cameraFixture=renderer;},base);
 await expect(page.locator('#probe')).toHaveAttribute('data-rendered','true');
 const update=async(state:OfficeSceneState)=>page.evaluate(s=>(window as any).cameraFixture.update(s),state);
 await update({...base,flight:flight.snapshot,followTarget:{kind:'flight',instance:'local:1'}});await expect.poll(async()=>(await scene(page,'probe')).following?.selected).toBe('flight');await page.waitForTimeout(300);let s=await scene(page,'probe');expect(s.camera.target).toEqual(s.flight!.plane);const alpha=s.camera.alpha;
 flight.advance(7000,true);await update({...base,flight:flight.snapshot,followTarget:{kind:'flight',instance:'local:1'}});await expect.poll(async()=>(await scene(page,'probe')).camera.target.x).not.toBe(s.camera.target.x);expect((await scene(page,'probe')).camera.alpha).toBeCloseTo(alpha,8);
 await update({...base,race:race.snapshot,followTarget:{kind:'race',instance:'local:1'}});await page.waitForTimeout(300);s=await scene(page,'probe');const radius=s.camera.radius;expect(s.race!.actors).toHaveLength(2);for(const actor of s.race!.actors){expect(actor.x).toBeGreaterThan(0);expect(actor.x).toBeLessThan(1000);expect(actor.y).toBeGreaterThan(0);expect(actor.y).toBeLessThan(700);}race.advance(13000,true);await update({...base,race:race.snapshot,followTarget:{kind:'race',instance:'local:1'}});await page.waitForTimeout(100);expect((await scene(page,'probe')).camera.radius).toBe(radius);
 await update({...base,heist:heist.snapshot});await page.waitForTimeout(300);s=await scene(page,'probe');expect(s.following!.effective).toBe('tabulator');expect(s.camera.alpha).toBeCloseTo(alpha,8);await page.screenshot({path:'tmp/camera-renderer.png'});await page.evaluate(()=>(window as any).cameraFixture.dispose());
});

test('camera is disabled without graphics and text-only FizzBuzz remains correct',async({page})=>{
 await page.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(this:HTMLCanvasElement,kind:string,...args:unknown[]){if(kind.includes('webgl'))return null;return Reflect.apply(get,this,[kind,...args]);} as typeof get;});await seed(page);await department(page,'observe');await page.click('#play-putting');await expect(page.locator('#office-canvas')).toHaveAttribute('data-renderer','directory');await expect(page.locator('#office-camera-follow')).toBeDisabled();await page.click('#putting-away');await department(page,'authorize');await page.fill('#limit','15');await page.uncheck('#authorize-executive-hovering');await page.selectOption('#authorize-display-speed','0');await page.click('#run-button');await expect(page.locator('#run-status')).toContainText('Mandate complete');await expect(page.locator('#output')).toHaveText(Array.from({length:15},(_,i)=>{const n=i+1;return n%15===0?'FizzBuzz':n%3===0?'Fizz':n%5===0?'Buzz':String(n);}).join('\n'));
});
