/** Container-only browser server with real display and virtual audio devices. */
import {execFileSync,spawn} from 'node:child_process';
import {mkdtempSync} from 'node:fs';
import {createRequire} from 'node:module';

if(process.platform!=='linux')throw Error('Run browser-server.ts inside the resource-capped test container.');
// Container restarts preserve /tmp but recycle PIDs. A fresh runtime directory
// prevents PulseAudio from mistaking its old PID file for a live audio server.
process.env.XDG_RUNTIME_DIR=mkdtempSync('/tmp/slopbuzz-browser-runtime-');
execFileSync('pulseaudio',['--start','--exit-idle-time=-1','--load=module-null-sink sink_name=slopbuzz_test','--log-target=stderr','--log-level=error'],{stdio:'inherit'});
const cli=createRequire(import.meta.url).resolve('@playwright/test/cli');
const server=spawn('xvfb-run',['-a',process.execPath,cli,'run-server','--host','0.0.0.0','--port','3000'],{stdio:'inherit',detached:true});
const stop=()=>{if(server.pid)try{process.kill(-server.pid,'SIGTERM');}catch(error){if((error as NodeJS.ErrnoException).code!=='ESRCH')throw error;}};
process.once('SIGINT',stop);process.once('SIGTERM',stop);
try{
 process.exitCode=await new Promise<number>((resolve,reject)=>{server.once('error',reject);server.once('exit',code=>resolve(code??0));});
}finally{
 try{execFileSync('pulseaudio',['--kill'],{stdio:'ignore'});}catch{}
}
