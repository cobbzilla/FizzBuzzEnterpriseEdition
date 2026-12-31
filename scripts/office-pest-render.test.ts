import test from 'node:test';
import {build} from 'esbuild';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
test('all articulated species have bounded geometry, stable pause poses and complete disposal',async()=>{const folder=await mkdtemp(join(tmpdir(),'slopbuzz-pests-'));try{const outfile=join(folder,'fixture.mjs');await build({entryPoints:['scripts/office-pest-render.fixture.ts'],outfile,bundle:true,platform:'node',format:'esm',logLevel:'silent'});(await import(pathToFileURL(outfile).href)).verifyPests();}finally{await rm(folder,{recursive:true,force:true});}});
