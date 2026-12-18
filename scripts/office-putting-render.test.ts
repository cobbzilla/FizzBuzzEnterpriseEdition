import {test} from 'node:test';
import {build} from 'esbuild';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
test('repeated course changes and aim previews retain bounded resources and dispose completely',async()=>{
 const folder=await mkdtemp(join(tmpdir(),'slopbuzz-putting-geometry-'));
 try{const outfile=join(folder,'fixture.mjs');await build({entryPoints:['scripts/office-putting-render.fixture.ts'],outfile,bundle:true,platform:'node',format:'esm',logLevel:'silent'});(await import(pathToFileURL(outfile).href)).verifyPuttingInventory();}finally{await rm(folder,{recursive:true,force:true});}
});
