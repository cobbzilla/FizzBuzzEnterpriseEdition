import {test} from 'node:test';
import {build} from 'esbuild';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
test('feline animations and thousands of persistent piles use bounded scene resources and dispose completely',async()=>{
 const folder=await mkdtemp(join(tmpdir(),'slopbuzz-feline-render-'));try{const outfile=join(folder,'fixture.mjs');await build({entryPoints:['scripts/office-feline-render.fixture.ts'],outfile,bundle:true,platform:'node',format:'esm',logLevel:'silent'});(await import(pathToFileURL(outfile).href)).verifyFelineInventory();}finally{await rm(folder,{recursive:true,force:true});}
});
