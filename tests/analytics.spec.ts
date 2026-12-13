import {demoControl,demoAction} from './demo-controls';
import {test,expect} from '@playwright/test';
test.use({serviceWorkers:'block',userAgent:'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36'});
import {gunzipSync} from 'node:zlib';
import {demoNavigator} from '../scripts/demo-navigation';
import type {Usage} from '../web/telemetry';
test('shared views emit one usage event per run without replay on attachment or presenter handoff',async({page,context})=>{
 await context.exposeBinding('recordSharedChannel',(_source,detail:unknown)=>console.log('Live channel diagnostic',JSON.stringify(detail)));
 await context.addInitScript(()=>{const Native=SharedWorker;window.SharedWorker=class extends Native{constructor(url:string|URL,options?:string|WorkerOptions){super(url,options);this.port.addEventListener('message',event=>{if(event.data.kind==='channel-diagnostic')void(window as unknown as {recordSharedChannel:(detail:unknown)=>Promise<void>}).recordSharedChannel(event.data);});}};});
 const events:Usage[]=[];await context.exposeBinding('recordSharedUsage',(_source,detail:Usage)=>{if(detail.event==='slopbuzz_demo_run')events.push(detail);});
 await context.addInitScript(()=>{addEventListener('slopbuzz:usage',event=>{void(window as unknown as {recordSharedUsage:(detail:unknown)=>Promise<void>}).recordSharedUsage((event as CustomEvent).detail);});});
 await page.goto('/demo/');await expect(page.locator('#health-value')).toHaveText('LIVE');const other=await context.newPage();
 try{
  await other.goto('/demo/');await expect(other.locator('#health-value')).toHaveText('LIVE');await demoNavigator(page).run('3');await expect.poll(()=>events.length).toBe(1);
  const run=await page.locator('body').getAttribute('data-live-run');await other.reload();await expect(other.locator('body')).toHaveAttribute('data-live-run',run!);expect(events.length).toBe(1);
  await other.evaluate(()=>document.querySelector('#run-form')!.addEventListener('submit',()=>{document.body.dataset.handoffSubmit='true';}));
  await page.close();await demoNavigator(other).run('15');await expect.poll(()=>events.length).toBe(2);expect(events.every(e=>e.outcome==='success')).toBe(true);
 }catch(error){console.log('Shared usage handoff diagnostic',await other.evaluate(()=>({status:document.querySelector('#run-status')?.textContent,body:{...document.body.dataset},limit:(document.querySelector('#limit') as HTMLInputElement)?.value,disabled:document.querySelector('#run-button')?.getAttribute('aria-disabled'),focused:document.hasFocus()})));throw error;
 }finally{await other.close();}
});
test('cookieless traffic and explicit usage are sanitized and non-blocking',async({page})=>{
 await page.addInitScript(()=>{Object.defineProperty(navigator,'webdriver',{get:()=>false});Object.defineProperty(navigator,'userAgentData',{get:()=>undefined});});
 const direct:string[]=[];page.on('request',r=>{if(r.url().includes('posthog.com'))direct.push(r.url());});
 const events:any[]=[];
 await page.route('**/analytics-config.json',r=>r.fulfill({json:{enabled:true,token:'phc_test',allowLocal:true,environment:'preview',apiHost:'/intake'}}));
 await page.route('**/intake/e/**',async route=>{
  const request=route.request();const raw=request.postDataBuffer();
  if(raw){try{const data=JSON.parse(raw[0]===31&&raw[1]===139?gunzipSync(raw).toString():raw.toString());events.push(...(data.batch|| (Array.isArray(data)?data:[data])));}catch{}}
  await route.fulfill({json:{status:1}});
 });
 await page.goto('/demo/?secret=do-not-send&utm_campaign=launch&limit=9007199254740993&authority=factor-resonance-v1&seedPolicy=mandate-v1&ordinal=3&companion=private-encounter');
 await expect.poll(()=>events.filter(e=>e.event==='$pageview').length).toBe(1);
 await expect(page.locator('#health-value')).toHaveText('LIVE');
 await demoAction(page,'fill','#limit','3');await demoAction(page,'click','#run-button');
 await expect.poll(()=>events.filter(e=>e.event==='slopbuzz_demo_run').length).toBe(1);
 const demo=events.find(e=>e.event==='slopbuzz_demo_run');expect(demo.properties.outcome).toBe('success');
 expect(demo.properties.environment).toBe('preview');
 expect(JSON.stringify(events)).not.toContain('do-not-send');expect(JSON.stringify(events)).not.toContain('9007199254740993');expect(JSON.stringify(events)).not.toContain('private-encounter');expect(demo.properties).not.toHaveProperty('limit');
 expect(direct).toEqual([]);
 expect((await page.context().cookies()).filter(c=>c.name.includes('ph_'))).toEqual([]);
 expect(await page.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('ph_')))).toEqual([]);
 if(!await page.locator('#company-navigation').isVisible())await page.click('#company-menu');
 await page.locator('.site-header').getByRole('link',{name:'API charter',exact:true}).click();await expect(page.locator('#api-total')).toContainText('ratified');
 await expect.poll(()=>events.filter(e=>e.event==='$pageview').length).toBe(2);expect(events.filter(e=>e.event==='$pageview').at(-1).properties.$pathname).toBe('/api/');
 const card=page.locator('.api-card').first();await card.locator('summary').first().click();await card.getByRole('button').click();
 await expect.poll(()=>events.filter(e=>e.event==='slopbuzz_api_request').length).toBe(1);
 await page.route('**/intake/e/**',route=>route.abort());
 await page.goto('/demo/');await demoAction(page,'selectOption','#display-speed','0');await demoAction(page,'click','#run-button');await expect(page.locator('#run-status')).toContainText('Mandate complete');
});
test('cookieless delivery continues when DNT and GPC are both enabled',async({page})=>{
 await page.addInitScript(()=>{
  Object.defineProperty(navigator,'webdriver',{get:()=>false});
  Object.defineProperty(navigator,'userAgentData',{get:()=>undefined});
  Object.defineProperty(navigator,'doNotTrack',{value:'1'});
  Object.defineProperty(navigator,'globalPrivacyControl',{value:true});
 });
 await page.route('**/analytics-config.json',r=>r.fulfill({json:{enabled:true,token:'phc_test',allowLocal:true,environment:'preview',apiHost:'/intake'}}));
 const direct:string[]=[];page.on('request',r=>{if(r.url().includes('posthog.com'))direct.push(r.url());});
 const events:any[]=[];
 await page.route('**/intake/e/**',async route=>{
  const raw=route.request().postDataBuffer();
  if(raw){const data=JSON.parse(raw[0]===31&&raw[1]===139?gunzipSync(raw).toString():raw.toString());events.push(...(data.batch||(Array.isArray(data)?data:[data])));}
  await route.fulfill({json:{status:1}});
 });
 await page.goto('/demo/');await expect(page.locator('#health-value')).toHaveText('LIVE');
 await expect.poll(()=>events.filter(e=>e.event==='$pageview').length).toBe(1);
 await demoAction(page,'selectOption','#display-speed','0');await demoAction(page,'click','#run-button');
 await expect.poll(()=>events.filter(e=>e.event==='slopbuzz_demo_run').length).toBe(1);
 expect(events.every(e=>e.properties.distinct_id==='$posthog_cookieless')).toBe(true);
 expect(direct).toEqual([]);
 expect((await page.context().cookies()).filter(c=>c.name.includes('ph_'))).toEqual([]);
 expect(await page.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('ph_')))).toEqual([]);
});
test('explicit analytics disablement and default localhost policy prevent initialization',async({page})=>{
 await page.addInitScript(()=>{Object.defineProperty(navigator,'webdriver',{get:()=>false});Object.defineProperty(navigator,'userAgentData',{get:()=>undefined});});
 await page.route('**/intake/e/**',route=>route.fulfill({json:{status:1}}));
 const requests:string[]=[];
 page.on('request',r=>{if(new URL(r.url()).pathname.startsWith('/intake/') || r.url().includes('posthog.com'))requests.push(r.url());});
 for(const config of [{enabled:false,token:'phc_test',allowLocal:true,apiHost:'/intake'},{enabled:true,token:'phc_test',allowLocal:false,apiHost:'/intake'}]) {
  await page.route('**/analytics-config.json',r=>r.fulfill({json:config}));
  await page.goto('/demo/');await expect(page.locator('#health-value')).toHaveText('LIVE');
  expect(requests).toEqual([]);
  await page.unroute('**/analytics-config.json');
 }
});
