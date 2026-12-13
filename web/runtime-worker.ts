/// <reference lib="webworker" />
import {startRuntimeOwner} from './runtime-owner';
import type {RuntimeConfig} from './contracts';
declare const self:DedicatedWorkerGlobalScope;
self.onmessage=(event:MessageEvent<{config:RuntimeConfig;scope:string;isolated?:string;transient?:boolean}>)=>{self.onmessage=null;void startRuntimeOwner(event.data);};
