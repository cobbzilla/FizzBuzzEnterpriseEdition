import {test,expect,type Page} from '@playwright/test';
import {department} from './demo-controls';
import type {OfficeDiagnostics} from '../web/office-world';
import AxeBuilder from '@axe-core/playwright';
test.describe.configure({mode:'serial'});
test.use({deviceScaleFactor:1});
const errors=new WeakMap<Page,string[]>();
test.beforeEach(async({page},info)=>{errors.set(page,[]);page.on('pageerror',e=>errors.get(page)!.push(e.message));await page.route('**/runtime-config.json',async route=>{const r=await route.fetch();await route.fulfill({json:{...await r.json(),engine:info.project.metadata.engine}});});});
test.afterEach(async({page})=>expect(errors.get(page)).toEqual([]));
async function ready(page:Page,earned=true){
 if(earned)await page.addInitScript(()=>{localStorage.setItem('slopbuzz:badge-cabinet:v2',JSON.stringify({affairs:{firstEarned:'2026-12-14T12:00:00.000Z',tier:'1'}}));});
 await page.goto('/demo/');await expect(page.locator('#health-value')).toHaveText('LIVE');
}
async function scene(page:Page):Promise<OfficeDiagnostics>{return page.locator('#office-canvas').evaluate(async c=>{const canvas=c as HTMLCanvasElement,m=await import(canvas.dataset.module!);return m.inspectOffice(canvas);});}
async function drive(page:Page){await department(page,'observe');await page.locator('#drive-roomba').click();await expect(page.locator('#custodial-controls')).toBeVisible();await expect(page.locator('#office-canvas')).toHaveAttribute('data-rendered','true');await expect.poll(async()=>(await scene(page)).camera.y).toBeCloseTo(.30,2);await page.locator('#office-canvas').focus();}

test('unearned driving is locked and a saved genuine capture enables only the button',async({page})=>{
 await ready(page,false);await department(page,'observe');await expect(page.locator('#drive-roomba')).toBeDisabled();await expect(page.locator('.custodial-reward-status').first()).toContainText('Catch a stamp thief');await expect(page.locator('#custodial-controls')).toBeHidden();
});
test('earned floor-level driving turns, moves, stops on focus loss and parks into cooldown',async({page},info)=>{
 await ready(page);await drive(page);const initial=await scene(page);expect(initial.camera.y).toBeCloseTo(.30,2);expect(initial.custodial?.driving).toBe(true);
 await page.keyboard.down('ArrowUp');await expect.poll(async()=>Math.hypot((await scene(page)).custodial!.pose.x-initial.custodial!.pose.x,(await scene(page)).custodial!.pose.z-initial.custodial!.pose.z)).toBeGreaterThan(.25);await page.keyboard.up('ArrowUp');
 await page.keyboard.down('KeyD');await expect.poll(async()=>(await scene(page)).custodial!.pose.yaw).toBeGreaterThan(.35);await page.keyboard.up('KeyD');
 await page.keyboard.down('KeyW');await page.locator('#office-drive-roomba').evaluate(e=>(e as HTMLElement).blur());await page.evaluate(()=>window.dispatchEvent(new Event('blur')));await page.keyboard.up('KeyW');await page.waitForTimeout(200);const held=(await scene(page)).custodial!.pose;await page.waitForTimeout(400);expect((await scene(page)).custodial!.pose).toEqual(held);
 await page.screenshot({path:`tmp/custodial-${info.project.name}.png`,fullPage:false});
 await page.locator('#custodial-controls').getByRole('button',{name:'Overhead'}).click();await expect(page.locator('.custodial-map')).toBeVisible();
 await page.locator('#custodial-end').click();await expect(page.locator('#custodial-controls')).toHaveAttribute('data-phase','parking');await expect(page.locator('#custodial-controls')).toBeHidden({timeout:10000});await expect(page.locator('#office-drive-roomba')).toContainText('Ready in');await expect.poll(async()=>(await scene(page)).camera.y).toBeGreaterThan(.5);
});
test('driving does not stop the mandate, and a second view cannot take its controls',async({page,context})=>{
 await ready(page);await page.fill('#limit','300');await page.uncheck('#authorize-executive-hovering');await page.uncheck('#authorize-paper-flights');await page.uncheck('#authorize-stamp-heists');await page.selectOption('#authorize-display-speed','225');await page.click('#run-button');await drive(page);
 const through=Number(await page.locator('body').getAttribute('data-live-through'));await expect.poll(async()=>Number(await page.locator('body').getAttribute('data-live-through'))).toBeGreaterThan(through+3);
 const second=await context.newPage();try{await second.goto('/demo/?desk=observe');await expect(second.locator('#health-value')).toHaveText('LIVE');await expect(second.locator('#drive-roomba')).toBeDisabled();await expect(second.locator('.custodial-reward-status').first()).toHaveText('Another view is driving');await expect(second.locator('#custodial-controls')).toBeHidden();}finally{await second.close();}
 await page.bringToFront();await page.locator('#custodial-end').click();await page.locator('#office-stop-run').click();await expect(page.locator('#custodial-controls')).toBeHidden();
});
test('graphics refusal offers a keyboard-drivable overhead map',async({page})=>{
 await page.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(this:HTMLCanvasElement,kind:string,...args:unknown[]){if(kind==='webgl'||kind==='webgl2'||kind==='experimental-webgl')return null;return Reflect.apply(original,this,[kind,...args]);} as typeof original;});
 await ready(page);await department(page,'observe');await page.locator('#drive-roomba').click();await expect(page.locator('.custodial-map')).toBeVisible();await page.locator('.custodial-map').focus();await page.keyboard.down('ArrowUp');await page.waitForTimeout(500);await page.keyboard.up('ArrowUp');await page.locator('#custodial-end').click();await expect(page.locator('#custodial-controls')).toBeHidden({timeout:10000});
});
test('mobile driving has named touch targets, visible escape and no accessibility violations',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'reduce'});await ready(page);await drive(page);
 const hud=page.locator('#custodial-controls');for(const button of await hud.locator('button').all()){const box=(await button.boundingBox())!;expect(box.width).toBeGreaterThanOrEqual(44);expect(box.height).toBeGreaterThanOrEqual(44);}
 expect((await new AxeBuilder({page}).include('#custodial-controls').analyze()).violations).toEqual([]);
 const before=(await scene(page)).custodial!.pose,forward=hud.getByRole('button',{name:'Forward',exact:true}),box=(await forward.boundingBox())!;await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await expect.poll(async()=>(await scene(page)).custodial!.pose.z).toBeGreaterThan(before.z+.2);await page.mouse.up();
 await hud.getByRole('button',{name:'End drive'}).click();await expect(hud).toBeHidden({timeout:10000});
});
