import {createStaticServer} from './serve.ts';
const port=Number(process.env.PORT||18091);
const server=createStaticServer('sound-effects');
server.listen(port,'127.0.0.1',()=>console.log(`Sound review: http://localhost:${port}/`));
for(const signal of ['SIGINT','SIGTERM'] as const)process.once(signal,()=>server.close());
