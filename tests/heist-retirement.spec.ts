import {test,expect} from '@playwright/test';
import {EnterpriseScoringService,scoringStorageKey,cabinetStorageKey} from '../web/scoring-service';
import {rulesIdentity} from '../web/scoring-rules';
import {preHeistRetirementEdition} from '../deploy/scoring-pre-heist-retirement';
import {department} from './demo-controls';

async function retirementReceipt(){
 const data=new Map<string,string>(),scoring=new EnterpriseScoringService({getItem:key=>data.get(key)||null,setItem:(key,value)=>{data.set(key,value);}});
 scoring.begin('10000','factor-resonance-v1');
 const lines=Array.from({length:1000},(_,i)=>{const n=i+1;return n%15===0?'FizzBuzz':n%3===0?'Fizz':n%5===0?'Buzz':String(n);});
 scoring.receive({start:'1',end:'1000',global:{},cycles:{},closing:{},complete:true});await scoring.disclose('1',lines,undefined,async()=>[]);
 // Genuine accounting events produce the stored trophy; no invented badge fields.
 for(let i=1;i<=14;i++){const id=String(i);scoring.startIncident('heist',id,'999','Common');scoring.incidentWork(id,{heistCase:1,heistSuspect:1,heistTactic:1});scoring.advanceHeist(id,i>4?1000:15000,i>4?'player':'automatic');scoring.finishIncident(id,true);}
 scoring.finish('stopped');return Object.fromEntries([...data].filter(([key])=>[scoringStorageKey,cabinetStorageKey].includes(key)));
}
for(const fallback of [false,true])test(`${fallback?'fallback':'shared'} retirement trophy, new-run reset and scoring guidance`,async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(({data,fallback})=>{
  if(fallback)Object.defineProperty(window,'SharedWorker',{value:undefined});
  if(localStorage.getItem('heist-retirement-fixture'))return;localStorage.setItem('heist-retirement-fixture','yes');
  for(const [key,value] of Object.entries(data))localStorage.setItem(key,value);
 },{data:await retirementReceipt(),fallback});
 await page.goto('/demo/');await expect(page.locator('#health-value')).toHaveText('LIVE');await department(page,'observe');
 await page.locator('#portfolio-open').click();await page.click('[data-score-tab="badges"]');
 const trophy=page.locator('[data-badge="stampRetirement"]');await expect(trophy).toHaveAttribute('data-earned','true');await expect(trophy).toContainText('Cease and De-stamp');await expect(trophy.locator('svg')).toHaveCount(1);await expect(trophy).toContainText('Heists then stop for that run');
 await page.setViewportSize({width:390,height:844});await trophy.scrollIntoViewIfNeeded();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 await page.click('#badges-cabinet');await expect(trophy).toContainText('First earned');await page.click('#score-close');
 await department(page,'authorize');await page.fill('#limit','1');await page.selectOption('#authorize-display-speed','0');await page.click('#run-button');await expect(page.locator('#run-status')).toContainText('Mandate complete');
 await page.locator('#portfolio-open').click();await page.click('[data-score-tab="badges"]');await page.click('#badges-run');await expect(trophy).toHaveAttribute('data-earned','false');await expect(trophy).toContainText('0 / 10');await page.click('#badges-cabinet');await expect(trophy).toHaveAttribute('data-earned','true');await page.click('#score-close');
 await page.goto('/scoring/');await expect(page.locator('#heists')).toContainText('no attempt limit');await expect(page.locator('#heists')).toContainText('10 successful captures');await expect(page.locator('#heists')).toContainText('Cease and De-stamp');
 const rules=await(await page.request.get('/scoring/rules.json')).json();expect(rules.identity).toBe(rulesIdentity);expect(rules.policy.heistCaptureLimit).toBe(10);expect(rules.policy.heistLimit).toBeUndefined();
 const old=await(await page.request.get(`/scoring/enterprise-v2/${preHeistRetirementEdition.identity}/rules.json`)).json();expect(old.policy.heistLimit).toBe(3);
 expect(errors).toEqual([]);
});
