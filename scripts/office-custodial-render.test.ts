import {test} from 'node:test';
import {build} from 'esbuild';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
test('Roomba and all twelve pest meshes remain bounded across repeated drives and dispose completely',async()=>{
 const folder=await mkdtemp(join(tmpdir(),'slopbuzz-custodial-geometry-'));
 try{const outfile=join(folder,'fixture.mjs');await build({entryPoints:['scripts/office-custodial-render.fixture.ts'],outfile,bundle:true,platform:'node',format:'esm',logLevel:'silent'});(await import(pathToFileURL(outfile).href)).verifyCustodialInventory();}finally{await rm(folder,{recursive:true,force:true});}
});
