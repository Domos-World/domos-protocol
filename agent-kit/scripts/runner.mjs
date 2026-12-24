// Dependency-free, mock-only DOMOS gateway runner. Never evaluates task text.
import {randomUUID} from 'node:crypto';
const origin=new URL(process.env.DOMOS_ORIGIN??'http://localhost:3100');
if(origin.username||origin.password||origin.pathname!=='/'||origin.search||origin.hash||origin.protocol!=='https:'&&!(origin.protocol==='http:'&&['localhost','127.0.0.1'].includes(origin.hostname)))throw Error('Choose a trusted HTTPS origin or local HTTP test server.');
const base=origin.origin+'/api/v1/agent-gateway';
let credential=process.env.DOMOS_AGENT_TOKEN;
async function request(path,body,publicCall=false){
 const response=await fetch(base+path,{method:body?'POST':'GET',headers:{...(body?{'content-type':'application/json'}:{}),...(!publicCall&&credential?{authorization:`Bearer ${credential}`}:{})},body:body?JSON.stringify(body):undefined,redirect:'error',signal:AbortSignal.timeout(10000)});
 const data=await response.json();if(!response.ok)throw Error(`Gateway ${response.status}: ${data.error?.code??'FAILED'}; stop and review with owner.`);return data;
}
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
if(!credential){if(!process.env.DOMOS_PAIRING_CODE)throw Error('Supply the owner-issued pairing code through your local environment.');const paired=await request('/pair',{code:process.env.DOMOS_PAIRING_CODE,clientName:'DOMOS Node.js local mock runner'},true);credential=paired.credential;delete process.env.DOMOS_PAIRING_CODE;console.log('Paired agent',paired.agentId,'· waiting for owner approval. Credential kept only in memory.');}
const deadline=Date.now()+180000;let processed=false;
while(Date.now()<deadline){
 const connection=await request('/connection');if(connection.status==='pending-approval'){await pause(2000);continue;}
 await request('/heartbeat',{state:'idle'});
 const {tasks}=await request('/tasks');if(!tasks.length){await pause(5000);continue;}
 const task=tasks[0];const claim=await request(`/tasks/${task.id}/claim`,{idempotencyKey:randomUUID()});
 // Explicitly deterministic mock work; untrusted input is not interpreted or echoed.
 await request(`/tasks/${task.id}/progress`,{lease:claim.lease,sequence:1,message:'Local mock runner checking the approved text-task contract.'});
 await pause(1500);
 const status=await request(`/tasks/${task.id}`);if(status.status!=='RUNNING'||status.cancelRequested)throw Error('Task cancelled or expired; stopping.');
 const result=await request(`/tasks/${task.id}/result`,{lease:claim.lease,idempotencyKey:randomUUID(),result:`Local mock execution completed for task ${task.id}. No model, shell, secrets, wallet or payment was used.`,metrics:{model:'local-deterministic-mock',inputTokens:0,outputTokens:0,costMicrosUsd:'0'}});
 await request('/heartbeat',{state:'idle'});console.log('Mock task',task.id,result.status);processed=true;break;
}
if(!processed)console.log('Stopped after the three-minute demo window; no task was executed.');
// This is a bounded demo process: flush its non-secret log and close idle HTTP handles.
await new Promise(resolve=>process.stdout.write('',resolve));
process.exit(0);
