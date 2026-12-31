import {test,expect,type Page} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {demoAction} from './demo-controls';
import type {OfficeDiagnostics} from '../web/office-world';

async function scene(page:Page):Promise<OfficeDiagnostics>{return page.evaluate(async()=>{const canvas=document.querySelector<HTMLCanvasElement>('#supervision-canvas')!;return (await import(canvas.dataset.module!)).inspectOffice(canvas);});}
async function step(page:Page){const before=await page.locator('#supervision-pane').getAttribute('data-observed-steps');await page.locator('#supervision-next').click();await expect.poll(()=>page.locator('#supervision-pane').getAttribute('data-observed-steps')).not.toBe(before);}
async function prepare(page:Page){
 await page.goto('/demo/');await expect(page.locator('#health-value')).toHaveText('LIVE');
 await demoAction(page,'fill','#limit','1');await demoAction(page,'selectOption','#display-speed','0');await demoAction(page,'check','#executive-hovering');await demoAction(page,'click','#run-button');
 const pause=page.locator('#supervision-pause');await expect(pause).toHaveAttribute('aria-disabled','false');if(await pause.getAttribute('aria-pressed')==='false')await pause.click();await expect(pause).toHaveAttribute('aria-pressed','true');
 await expect(page.locator('#supervision-canvas')).toHaveAttribute('data-rendered','true');await page.click('#camera-follow');await page.locator('[data-subject="tabulator"]').click();
 for(let n=0;n<40;n++){if((await scene(page)).fileActors===1)return;await step(page);}throw Error('No actual numerical file appeared');
}
test('tracking camera keeps visitor angles and zoom while following real moving paperwork',async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await prepare(page);
 const canvas=page.locator('#supervision-canvas'),box=(await canvas.boundingBox())!,before=await scene(page);
 await page.mouse.move(box.x+box.width*.4,box.y+box.height*.35);await page.mouse.down();await page.mouse.move(box.x+box.width*.4+85,box.y+box.height*.35+20,{steps:6});await page.mouse.up();
 await expect.poll(async()=>Math.abs((await scene(page)).camera.alpha-before.camera.alpha)).toBeGreaterThan(.2);
 expect((await scene(page)).camera.target).toEqual(before.camera.target);
 const rotated=await scene(page);await page.mouse.wheel(0,-120);await expect.poll(async()=>(await scene(page)).camera.radius).toBeLessThan(rotated.camera.radius);
 await canvas.focus();await page.keyboard.press('ArrowLeft');await page.keyboard.press('+');
 await expect.poll(async()=>(await scene(page)).camera.orbit!.scale).toBeLessThan(.8);
 const preferences=(await scene(page)).camera.orbit!,start=(await scene(page)).directed!.file;
 await page.locator('#supervision-pause').click();await expect(page.locator('#supervision-pause')).toHaveAttribute('aria-pressed','false');
 await expect.poll(async()=>{const d=await scene(page);return d.fileActors&&d.directed?Math.hypot(d.directed.file.x-start.x,d.directed.file.z-start.z):0;},{timeout:20000}).toBeGreaterThan(.5);
 const moving=await scene(page);expect(moving.camera.orbit).toEqual(preferences);expect(moving.camera.target.x).toBeCloseTo(moving.directed!.file.x,4);expect(moving.camera.target.z).toBeCloseTo(moving.directed!.file.z,4);
 await page.locator('#supervision-pause').click();await expect(page.locator('#supervision-pause')).toHaveAttribute('aria-pressed','true');
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));});
 await expect(canvas).toHaveAttribute('data-renderer','suspended');
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{value:false,configurable:true});document.dispatchEvent(new Event('visibilitychange'));});
 await expect(canvas).toHaveAttribute('data-rendered','true');expect((await scene(page)).camera.orbit).toEqual(preferences);
 await page.locator('#supervision-camera-reset').click();await expect.poll(async()=>(await scene(page)).camera.orbit).toEqual({yaw:0,tilt:0,scale:1});
 await page.locator('#supervision-zoom-in').click();await expect.poll(async()=>(await scene(page)).camera.orbit!.scale).toBe(.85);
 await canvas.focus();await page.keyboard.press('Home');await expect.poll(async()=>(await scene(page)).camera.orbit!.scale).toBe(1);
 await demoAction(page,'click','#reveal-all');await expect(page.locator('#run-status')).toContainText('Mandate complete');await expect(page.locator('#output')).toHaveText('1\n');expect(errors).toEqual([]);
});

test('touch pinch and Safari trackpad gestures preserve focus and release cancelled pointers',async({page,browserName})=>{
 await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'reduce'});await prepare(page);
 const canvas=page.locator('#supervision-canvas');const original=(await scene(page)).camera.target;
 if(browserName==='chromium'){
  const session=await page.context().newCDPSession(page),box=(await canvas.boundingBox())!,x=box.x+box.width/2,y=box.y+box.height*.35;
  try{await session.send('Emulation.setTouchEmulationEnabled',{enabled:true});const points=(r:number)=>[{id:21,x:x-r,y},{id:22,x:x+r,y}];await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:points(50)});for(const r of [55,60,65,70,75,80])await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:points(r)});await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}finally{await session.detach();}
 }else await canvas.evaluate(c=>{const event=(name:string,id:number,x:number)=>c.dispatchEvent(new PointerEvent(name,{pointerId:id,pointerType:'touch',clientX:x,clientY:100,bubbles:true,cancelable:true}));event('pointerdown',21,100);event('pointerdown',22,200);event('pointermove',21,70);event('pointermove',22,230);event('pointerup',21,70);event('pointerup',22,230);});
 await expect.poll(async()=>(await scene(page)).camera.orbit!.scale).toBeCloseTo(.625,2);expect((await scene(page)).camera.target).toEqual(original);expect(await page.evaluate(()=>visualViewport!.scale)).toBe(1);
 await canvas.evaluate(c=>{const event=(name:string,scale:number)=>{const e=new Event(name,{bubbles:true,cancelable:true});Object.defineProperty(e,'scale',{value:scale});c.dispatchEvent(e);};event('gesturestart',1);event('gesturechange',.8);event('gestureend',.8);});
 await expect.poll(async()=>(await scene(page)).camera.orbit!.scale).toBeCloseTo(.78125,2);
 const beforeCancel=(await scene(page)).camera.orbit;
 await canvas.evaluate(c=>{c.dispatchEvent(new PointerEvent('pointerdown',{pointerId:30,pointerType:'touch',clientX:100,clientY:100}));c.dispatchEvent(new Event('blur'));c.dispatchEvent(new PointerEvent('pointermove',{pointerId:30,pointerType:'touch',clientX:250,clientY:200}));});
 expect((await scene(page)).camera.orbit).toEqual(beforeCancel);
 expect(await canvas.evaluate(c=>getComputedStyle(c).touchAction)).toBe('none');
 for(const b of await page.locator('.supervision-camera-controls button').all()){const box=(await b.boundingBox())!;expect(box.width).toBeGreaterThanOrEqual(44);expect(box.height).toBeGreaterThanOrEqual(44);}
 const audit=await new AxeBuilder({page}).include('#supervision-stage').withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();expect(audit.violations).toEqual([]);
 await page.screenshot({path:`tmp/tracking-camera-${test.info().project.name}.png`});
 await page.locator('#supervision-fullscreen').click();await expect(page.locator('#office-fullscreen')).toBeVisible();
 await expect.poll(async()=>{const a=(await page.locator('.supervision-camera-controls').boundingBox())!,b=(await page.locator('#office-fullscreen-controls').boundingBox())!;return b.y-a.y-a.height;}).toBeGreaterThanOrEqual(8);
 await page.locator('#supervision-camera-reset').click();await expect.poll(async()=>(await scene(page)).camera.orbit).toEqual({yaw:0,tilt:0,scale:1});
 await page.screenshot({path:`tmp/tracking-camera-fullscreen-${test.info().project.name}.png`});await page.locator('#office-fullscreen-exit').click();await demoAction(page,'click','#stop-reading');
});

test('published records include recent delivery and the latest sentiment is directly reachable',async({page})=>{
 await page.goto('/changelog/');await expect(page.locator('.ledger-document')).toContainText('2026-12-17');await expect(page.locator('.ledger-document')).toContainText('Integrated Visitor Experience Delivery');
 for(const date of ['2026-12-04','2026-12-07','2026-12-08','2026-12-12','2026-12-15'])await expect(page.locator('.ledger-document')).toContainText(date);
 await page.goto('/continuity-register/');await page.getByRole('link',{name:/Latest entry: 17 December/}).click();await expect(page.locator('#latest-entry')).toBeAttached();expect(new URL(page.url()).hash).toBe('#latest-entry');
 await expect(page.locator('.sentiment-document')).toContainText('All the little things came home together');await expect(page.locator('.sentiment-document')).toContainText('Close enough to care, far enough to see');
});
