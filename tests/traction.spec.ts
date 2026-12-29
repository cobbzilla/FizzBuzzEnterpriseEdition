import {test,expect,type Page} from '@playwright/test';
import {department} from './demo-controls';
import {TractionCoordinator,type TractionSaved} from '../web/office-traction-model';
import {foundingEstate} from '../web/office-layout';
import type {OfficeDiagnostics} from '../web/office-world';
test.describe.configure({mode:'serial'});
const errors=new WeakMap<Page,string[]>();
test.beforeEach(async({page})=>{errors.set(page,[]);page.on('pageerror',e=>errors.get(page)!.push(e.message));await page.addInitScript(()=>localStorage.setItem('slopbuzz:badge-cabinet:v2',JSON.stringify({affairs:{firstEarned:'2026-12-14T12:00:00.000Z',tier:'1'}})));});
test.afterEach(async({page})=>expect(errors.get(page)).toEqual([]));
async function ready(page:Page){await page.goto('/demo/');await expect(page.locator('#health-value')).toHaveText('LIVE');await department(page,'observe');}
async function scene(page:Page):Promise<OfficeDiagnostics>{return page.locator('#office-canvas').evaluate(async c=>{const canvas=c as HTMLCanvasElement,m=await import(canvas.dataset.module!);return m.inspectOffice(canvas);});}
async function drive(page:Page){await page.locator('#drive-roomba').click();await expect(page.locator('#custodial-controls')).toBeVisible();await expect(page.locator('#office-canvas')).toHaveAttribute('data-rendered','true');await page.locator('#office-canvas').focus();}
async function seedPolish(page:Page){const saved=new TractionCoordinator().saved();for(const p of foundingEstate.placements)for(let x=-22;x<22;x++)for(let z=-19;z<19;z++)saved.cells.push([p.room+':'+x+':'+z,Date.now()]);await page.addInitScript((s:TractionSaved)=>localStorage.setItem('slopbuzz:traction:v1',JSON.stringify(s)),saved);}

test('traction drive paints only on movement, shares coverage and stops on release',async({page,context})=>{
 await ready(page);await drive(page);const button=page.locator('#custodial-polish');await expect(button).toHaveAttribute('aria-pressed','false');await page.keyboard.press('KeyB');await expect(button).toHaveAttribute('aria-pressed','true');await page.waitForTimeout(300);expect((await scene(page)).traction?.cells).toBe(0);
 const initial=(await scene(page)).custodial!.pose;await page.keyboard.down('KeyW');await expect.poll(async()=>(await scene(page)).traction?.cells||0).toBeGreaterThan(5);await page.keyboard.up('KeyW');await page.waitForTimeout(350);const stopped=(await scene(page)).custodial!.pose;expect(Math.hypot(stopped.x-initial.x,stopped.z-initial.z)).toBeGreaterThan(.1);await page.waitForTimeout(300);expect((await scene(page)).custodial!.pose).toEqual(stopped);
 await page.locator('#custodial-controls').getByRole('button',{name:'Overhead'}).click();await page.screenshot({path:'tmp/traction-driving.png'});
 const second=await context.newPage();try{await second.goto('/demo/?desk=facilities');await expect(second.locator('#health-value')).toHaveText('LIVE');await second.locator('#office-enter').click();await expect(second.locator('#office-canvas')).toHaveAttribute('data-rendered','true');await expect.poll(async()=>(await scene(second)).traction?.cells||0).toBeGreaterThan(5);await expect(second.locator('#office-drive-roomba')).toBeDisabled();expect(await second.locator('#custodial-polish').isVisible()).toBe(false);}finally{await second.close();}
 await page.bringToFront();await page.locator('#custodial-end').click();await expect(page.locator('#custodial-controls')).toBeHidden();expect((await scene(page)).traction!.cells).toBeGreaterThan(0);
});

test('traction prepared golf shows coated first-bank guidance and retains the shot controls',async({page})=>{
 await seedPolish(page);await ready(page);await page.locator('#play-putting').click();await expect(page.locator('#putting-controls')).toBeVisible();await expect(page.locator('#office-canvas')).toHaveAttribute('data-rendered','true');await expect.poll(async()=>(await scene(page)).traction?.cells||0).toBeGreaterThan(100);
 const turn=page.locator('#putting-aim-right'),box=(await turn.boundingBox())!;await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await page.waitForTimeout(450);await page.mouse.up();await expect.poll(async()=>(await scene(page)).putting?.aim.visible).toBe(true);await page.screenshot({path:'tmp/traction-golf.png'});
 const putt=page.locator('#putting-putt'),p=(await putt.boundingBox())!;await page.mouse.move(p.x+p.width/2,p.y+p.height/2);await page.mouse.down();await page.waitForTimeout(350);await page.mouse.up();await expect(page.locator('#putting-controls')).toHaveAttribute('data-strokes','1');await expect.poll(async()=>(await scene(page)).putting?.state).toBe('resting');
});

test('traction mobile fullscreen keeps the icon and touch drive usable',async({page})=>{
 await page.setViewportSize({width:390,height:844});await ready(page);await drive(page);await page.locator('#office-fullscreen-enter').click();await expect(page.locator('#office-fullscreen')).toBeVisible();const button=page.locator('#custodial-polish');await expect(button).toBeVisible();const b=(await button.boundingBox())!;expect(b.width).toBeGreaterThanOrEqual(44);expect(b.height).toBeGreaterThanOrEqual(44);await button.click();await expect(button).toHaveAttribute('aria-pressed','true');
 const forward=page.locator('#custodial-controls').getByRole('button',{name:'Forward',exact:true}),box=(await forward.boundingBox())!;await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await expect.poll(async()=>(await scene(page)).traction?.cells||0).toBeGreaterThan(5);await page.mouse.up();await page.screenshot({path:'tmp/traction-mobile.png'});await page.locator('#custodial-end').click();await expect(page.locator('#custodial-controls')).toBeHidden();
});

test('traction graphics fallback and local authority still paint and brake',async({page})=>{
 await page.addInitScript(()=>{Object.defineProperty(window,'SharedWorker',{value:undefined});const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(this:HTMLCanvasElement,kind:string,...args:unknown[]){if(['webgl','webgl2','experimental-webgl'].includes(kind))return null;return Reflect.apply(original,this,[kind,...args]);} as typeof original;});
 await ready(page);await page.locator('#drive-roomba').click();await expect(page.locator('.custodial-map')).toBeVisible();await page.locator('.custodial-map').focus();await page.keyboard.press('KeyB');await expect(page.locator('#custodial-polish')).toHaveAttribute('aria-pressed','true');await page.keyboard.down('KeyW');await page.waitForTimeout(800);await page.keyboard.up('KeyW');await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('slopbuzz:traction:v1')||'{"cells":[]}').cells.length)).toBeGreaterThan(5);await page.screenshot({path:'tmp/traction-fallback.png'});await page.locator('#custodial-end').click();await expect(page.locator('#custodial-controls')).toBeHidden();
});

test('traction release still produces correct FizzBuzz in the web-only runtime',async({page})=>{
 await page.goto('/demo/');await expect(page.locator('#health-value')).toHaveText('LIVE');await page.fill('#limit','15');await page.uncheck('#authorize-executive-hovering');await page.selectOption('#authorize-display-speed','0');await page.uncheck('#authorize-paper-flights');await page.uncheck('#authorize-stamp-heists');await page.click('#run-button');await expect(page.locator('#run-status')).toContainText('Mandate complete',{timeout:60000});
 const expected=Array.from({length:15},(_,i)=>{const n=i+1;return n%15===0?'FizzBuzz':n%3===0?'Fizz':n%5===0?'Buzz':String(n);}).join('\n');await expect(page.locator('#output')).toHaveText(expected);
});
