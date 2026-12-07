// Verify local evidence for the exact source tree; does not establish independent trust or approve release.
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {sourceDigest,stageIds} from './production-acceptance.mjs';

const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const sameSource=(a,b)=>a?.sha256===b.sha256&&a?.files===b.files;
export function verifyEvidence(report,dir,readLog){
  const errors=[];
  if(report?.schema!==2)return ['Expected acceptance evidence schema 2'];
  if(!report.finishedAt||report.technicalStatus!=='pass'||report.sourceStable!==true)errors.push('Technical acceptance did not pass on stable sources');
  if(report.initialLock!==true||report.lockGenerated!==false||report.reproducibleInput!==true)errors.push('Rerun with an existing reviewed lockfile (no diagnostic generation)');
  const current=sourceDigest(dir);
  if(!sameSource(report.initialSource,current)||!sameSource(report.finalSource,current))errors.push('Evidence does not match current source tree');
  const stages=Array.isArray(report.stages)?report.stages:[];
  if(stages.length!==stageIds.length||stages.some((s,i)=>s?.id!==stageIds[i]))errors.push('Missing, duplicate, or unexpected acceptance stages');
  for(const s of stages){
    if(!stageIds.includes(s?.id))continue;
    if(s.status!=='pass')errors.push(`${s.id}: stage did not pass`);
    // Existing lock and its static validation are recorded without subprocess logs.
    if(s.id==='lock-generation'){
      if(s.detail!=='Existing lockfile')errors.push('Expected an existing lockfile');
      continue;
    }
    if(s.id==='lock-validation'){
      if(!Array.isArray(s.errors)||s.errors.length)errors.push('Lockfile validation failed');
      continue;
    }
    if(s.exitCode!==0||s.signal!==null||s.error!==null)errors.push(`${s.id}: unsuccessful command`);
    const name=`${s.id}.log`;
    if(s.log!==name||typeof s.logSha256!=='string'){errors.push(`${s.id}: missing log metadata`);continue;}
    try{if(digest(readLog(name))!==s.logSha256)errors.push(`${s.id}: log checksum mismatch`);}catch{errors.push(`${s.id}: log missing`);}
  }
  return errors;
}
function main(){
  const root=fileURLToPath(new URL('../../',import.meta.url));
  const evidence=resolve(process.argv[2]??join(root,'release-evidence'));
  try{
    const report=JSON.parse(readFileSync(join(evidence,'report.json'),'utf8'));
    const errors=verifyEvidence(report,root,name=>readFileSync(join(evidence,name)));
    if(errors.length){console.error(errors.join('\n'));process.exitCode=1;}
    else console.log('Technical evidence matches current sources. Manual review and release authorization are still required.');
  }catch(e){console.error(e.message);process.exitCode=1;}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))main();
