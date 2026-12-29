import type {LiveOfficeReply} from './live-office-protocol.ts';

type Snapshot=Extract<LiveOfficeReply,{kind:'snapshot'}>;
type Joined=Extract<LiveOfficeReply,{kind:'joined'}>;
/** Bound a slow view's queue without delivering new-run evidence before its identity. */
export class LiveOfficeDelivery {
 visible=false;
 private awaiting=false;private sequence?:number;private run?:string;
 private dirty=false;private pending?:Snapshot;private sentAt=0;
 private readonly send:(message:LiveOfficeReply)=>void;private readonly joined:()=>Joined;private readonly now:()=>number;
 constructor(send:(message:LiveOfficeReply)=>void,joined:()=>Joined,now=Date.now){this.send=send;this.joined=joined;this.now=now;}
 post(message:LiveOfficeReply){
  if((message.kind==='traction'||message.kind==='feline-messes')&&(!this.visible||this.dirty||this.awaiting&&this.now()-this.sentAt>250)){this.dirty=true;return;}
  if(message.kind==='score'||message.kind==='packet'||message.kind==='disclosed'||message.kind==='discoveries'){
   const run=message.kind==='score'?message.state.current?.id:message.kind==='discoveries'?message.state.run??this.run:message.run;
   if(this.dirty||run!==this.run||!this.visible||this.awaiting&&this.now()-this.sentAt>250){this.dirty=true;return;}
  }
  if(message.kind==='snapshot'){
   if(this.dirty&&!this.awaiting&&this.visible){this.synchronize();return;}
   if(this.awaiting||!this.visible&&this.now()-this.sentAt<1000){this.pending=message;return;}
  }
  if(message.kind==='snapshot'||message.kind==='joined'){
   this.awaiting=true;this.sequence=message.snapshot.sequence;this.run=message.snapshot.run;this.sentAt=this.now();this.pending=undefined;
  }
  this.send(message);
 }
 synchronize(){this.dirty=false;this.post(this.joined());}
 acknowledge(sequence:number){if(sequence!==this.sequence)return;this.awaiting=false;this.flush();}
 flush(){if(this.awaiting)return;if(this.dirty&&this.visible)this.synchronize();else if(this.pending)this.post(this.pending);}
}
