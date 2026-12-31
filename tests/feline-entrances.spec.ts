import {test,expect,type Page} from '@playwright/test';
import {FelineCoordinator} from '../web/office-feline-model.ts';
import {officeEntrances} from '../web/office-entrances.ts';
import {foundingEstate} from '../web/office-layout.ts';
import type {OfficeDiagnostics} from '../web/office-world.ts';

async function scene(page:Page):Promise<OfficeDiagnostics>{return page.locator('#supervision-canvas').evaluate(async c=>{const canvas=c as HTMLCanvasElement;return(await import(canvas.dataset.module!)).inspectOffice(canvas);});}
test('cat walks through an exterior entrance, keeps its camera while leaving, and departs only at an exit',async({page})=>{
 test.setTimeout(120000);const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));const saved={...new FelineCoordinator().saved(),nextVisitMs:5000};
 await page.addInitScript(saved=>{localStorage.setItem('slopbuzz:feline:v1',JSON.stringify(saved));},saved);
 await page.goto('/demo/');await expect(page.locator('#health-value')).toHaveText('LIVE');await page.fill('#limit','1000');for(const id of ['paper-flights','stamp-heists','chair-races'])await page.uncheck('#authorize-'+id);await page.selectOption('#authorize-display-speed','0');await page.click('#run-button');await expect(page.locator('#supervision-canvas')).toHaveAttribute('data-rendered','true');
 await expect.poll(async()=>(await scene(page)).feline?.mode,{intervals:[75],timeout:15000}).toBe('enter');const entering=(await scene(page)).feline!,gate=officeEntrances(foundingEstate).find(g=>g.id===entering.passage!.entrance)!;expect(Math.hypot(entering.pose!.x-gate.x,entering.pose!.z-gate.z)).toBeLessThan(.81);
 await page.locator('#supervision-pause').click();await expect(page.locator('#supervision-pause')).toHaveAttribute('aria-pressed','true');await page.click('#camera-follow');await page.locator('[data-subject="cat"]').click();await page.screenshot({path:'tmp/feline-entrance.png'});const paused=(await scene(page)).feline;await page.waitForTimeout(250);expect((await scene(page)).feline).toEqual(paused);await page.locator('#supervision-pause').click();
 await expect.poll(async()=>(await scene(page)).feline?.mode,{intervals:[100]}).toBe('walk');await expect.poll(async()=>(await scene(page)).following?.selected).toBe('cat');
 await page.locator('#office-cat').evaluate(c=>{(c as HTMLInputElement).checked=false;c.dispatchEvent(new Event('change',{bubbles:true}));});
 await expect.poll(async()=>(await scene(page)).feline?.mode).toBe('leave');const leaving=(await scene(page)).feline!;expect((await scene(page)).following?.selected).toBe('cat');await page.waitForTimeout(300);const moved=(await scene(page)).feline!;expect(moved.visible).toBe(true);expect(Math.hypot(moved.pose!.x-leaving.pose!.x,moved.pose!.z-leaving.pose!.z)).toBeGreaterThan(.05);
 let last=moved;await expect.poll(async()=>{const f=(await scene(page)).feline!;if(f.visible)last=f;return f.visible;},{intervals:[100],timeout:60000}).toBe(false);
 const exit=officeEntrances(foundingEstate).find(g=>g.id===last.passage!.entrance)!;expect(Math.hypot(last.pose!.x-exit.outside.x,last.pose!.z-exit.outside.z)).toBeLessThan(.5);await expect.poll(async()=>(await scene(page)).following?.selected).toBe('tabulator');await page.click('#stop-reading');expect(errors).toEqual([]);
});
