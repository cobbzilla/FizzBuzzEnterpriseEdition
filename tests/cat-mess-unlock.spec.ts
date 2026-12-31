import {test,expect,type Page} from '@playwright/test';
import {FelineCoordinator} from '../web/office-feline-model.ts';
import type {FelineMess} from '../web/office-feline-floor.ts';
import type {OfficeDiagnostics} from '../web/office-world.ts';

test.describe.configure({mode:'serial'});test.use({deviceScaleFactor:1});
async function scene(page:Page):Promise<OfficeDiagnostics>{return page.locator('#supervision-canvas').evaluate(async c=>{const canvas=c as HTMLCanvasElement;return(await import(canvas.dataset.module!)).inspectOffice(canvas);});}
async function savedMess(page:Page):Promise<FelineMess|undefined>{return page.evaluate(async()=>{
 const name=(await indexedDB.databases()).find(db=>db.name?.startsWith('slopbuzz:live-office:'))?.name;if(!name)return;
 const db=await new Promise<IDBDatabase>((resolve,reject)=>{const r=indexedDB.open(name);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
 try{return await new Promise<FelineMess|undefined>((resolve,reject)=>{const r=db.transaction('state','readonly').objectStore('state').get('feline-mess:1');r.onsuccess=()=>resolve(r.result?JSON.parse(r.result):undefined);r.onerror=()=>reject(r.error);});}finally{db.close();}
});}
// Saved random states select ordinary visits of each type; no existing cat or pile is seeded.
for(const [kind,randomState]of [['defecation',0],['hairball',9]] as const)test(`cat creates and persists ${kind} before Roomba unlock`,async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 const saved={...new FelineCoordinator().saved(),nextVisitMs:0,randomState};
 await page.addInitScript(saved=>{if(!localStorage.getItem('cat-unlock-seeded')){localStorage.setItem('cat-unlock-seeded','true');localStorage.setItem('slopbuzz:feline:v1',JSON.stringify(saved));}},saved);
 await page.goto('/demo/');await expect(page.locator('#health-value')).toHaveText('LIVE');await page.fill('#limit','1000');for(const id of ['paper-flights','stamp-heists','chair-races'])await page.uncheck('#authorize-'+id);await page.selectOption('#authorize-display-speed','0');await page.click('#run-button');
 await expect(page.locator('#supervision-canvas')).toHaveAttribute('data-rendered','true');await expect(page.locator('#drive-roomba')).toBeDisabled();await expect(page.locator('#drive-roomba')).toHaveAttribute('aria-label',/locked/);
 await expect.poll(async()=>(await scene(page)).feline?.messes,{timeout:60000}).toBe(1);await expect.poll(async()=>(await savedMess(page))?.kind).toBe(kind);await expect(page.locator('#feline-status')).toContainText('1 uncleared mess');
 await expect(page.locator('#drive-roomba')).toBeDisabled();await expect(page.locator('#drive-roomba')).toHaveAttribute('aria-label',/locked/);await page.locator('#supervision-canvas').screenshot({path:`tmp/cat-messes-${kind}.png`});
 await page.locator('#office-cat').evaluate((e:HTMLInputElement)=>{e.checked=false;e.dispatchEvent(new Event('change',{bubbles:true}));});await expect.poll(async()=>(await scene(page)).feline?.visible).toBe(false);expect((await scene(page)).feline?.messes).toBe(1);
 await page.click('#stop-reading');await page.reload();await expect(page.locator('#health-value')).toHaveText('LIVE');await expect(page.locator('#feline-status')).toContainText('1 uncleared mess');expect((await savedMess(page))?.kind).toBe(kind);expect(errors).toEqual([]);
});
