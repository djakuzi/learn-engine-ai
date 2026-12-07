// Run production checks without publication or status changes. Evidence is not a release approval.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, openSync, closeSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { isAbsolute, join, relative, resolve, sep } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { validateLockfile } from './lockfile.mjs';
const root=fileURLToPath(new URL('../../',import.meta.url));
const excluded=new Set(['.git','node_modules','.docusaurus','build','dist','__pycache__','coverage','test-results','playwright-report','release-evidence']);
// Digest only versioned source areas and root configuration, never generated site data.
export function sourceDigest(dir,{omitLock=false}={}){
  const files=[];
  function walk(path){for(const e of readdirSync(path,{withFileTypes:true})){const p=join(path,e.name),rel=relative(dir,p).split('\\').join('/');if(excluded.has(e.name)||rel==='apps/documentation/src/generated'||e.name==='.DS_Store')continue;if(e.isDirectory())walk(p);else if(e.isFile())files.push(rel);}}
  for(const name of ['.agents','.ai-core','.github','apps','curriculum','docs','examples','tools','AGENTS.md','README.md','CONTRIBUTING.md','CHANGELOG.md','.gitignore','package.json','package-lock.json']){
    const path=join(dir,name);if((omitLock&&name==='package-lock.json')||!existsSync(path))continue;
    if(['.agents','.ai-core','.github','apps','curriculum','docs','examples','tools'].includes(name))walk(path);else files.push(name);
  }
  const h=createHash('sha256');for(const file of files.sort()){const digest=createHash('sha256').update(readFileSync(join(dir,file))).digest('hex');h.update(`${file}\0${digest}\n`);}return {sha256:h.digest('hex'),files:files.length};
}
export const stageIds=Object.freeze(['core','site-data','lock-generation','lock-validation','install','dependency-audit','build','example-builds','built-routes','webgl','production-browser','example-browser']);

// Do not mix previous logs with a new run, or write reports into source directories.
export function prepareEvidenceDirectory(dir,out){
  const rel=relative(resolve(dir),resolve(out));
  const inside=rel===''||(!isAbsolute(rel)&&rel!=='..'&&!rel.startsWith('..'+sep));
  if(inside&&rel.split(sep)[0]!=='release-evidence')throw Error('Use release-evidence/ or an output directory outside the project');
  if(existsSync(out)&&readdirSync(out).length)throw Error('Evidence directory is not empty; choose a fresh --out directory');
  mkdirSync(out,{recursive:true});
}

export function runAcceptance({hasLock,diagnosticLock=false,run,checkLock,checkpoint=()=>{}}){
  const stages=[];
  function add(id,status,detail={}){stages.push({id,status,...detail});checkpoint(stages);return status==='pass';}
  function step(id,command,dependencies=[],timeout=600000){const blocked=dependencies.filter(d=>!stages.some(s=>s.id===d&&s.status==='pass'));if(blocked.length)return add(id,'blocked',{requires:blocked});const result=run(id,command,timeout);return add(id,result.exitCode===0?'pass':'fail',result);}
  step('core',['npm','run','verify:core']);
  step('site-data',['node','tools/project/prepare-site.mjs'],['core']);
  if(hasLock())add('lock-generation','pass',{detail:'Existing lockfile'});
  else if(diagnosticLock)step('lock-generation',['npm','install','--package-lock-only','--ignore-scripts','--no-audit','--no-fund','--fetch-retries=0'],['core']);
  else add('lock-generation','blocked',{detail:'Missing lockfile; use --diagnostic-lock to generate it explicitly'});
  if(stages.find(s=>s.id==='lock-generation').status==='pass'){
    const errors=checkLock();add('lock-validation',errors.length?'fail':'pass',{errors});
  }else add('lock-validation','blocked',{requires:['lock-generation']});
  step('install',['npm','ci','--no-audit','--no-fund'],['core','lock-validation']);
  // Audit the installed dependency tree; keep diagnostic builds independent of the audit result.
  step('dependency-audit',['npm','audit','--audit-level=high','--json','--fetch-retries=0'],['install'],120000);
  step('build',['npm','run','build'],['install','site-data']);
  step('example-builds',['npm','run','build:examples'],['install']);
  step('built-routes',['node','tools/project/verify-built-routes.mjs'],['build']);
  // Probe WebGL independently of the dependency/build path so both blockers are visible.
  step('webgl',['python','tools/project/browser-capabilities.py'],[],120000);
  step('production-browser',['python','tools/project/browser-docusaurus.py'],['built-routes','webgl'],900000);
  step('example-browser',['python','tools/project/browser-built-examples.py'],['example-builds','webgl'],180000);
  return stages;
}
function main(){
  const args=process.argv.slice(2);let diagnosticLock=false,out=resolve(root,'release-evidence'),installTimeout=600000;
  for(let i=0;i<args.length;i++){if(args[i]==='--diagnostic-lock')diagnosticLock=true;else if(args[i]==='--out'&&args[i+1])out=resolve(args[++i]);else if(args[i]==='--install-timeout'&&args[i+1])installTimeout=Number(args[++i])*1000;else throw Error('Usage: production-acceptance.mjs [--diagnostic-lock] [--out DIR] [--install-timeout SECONDS]');}
  if(!Number.isFinite(installTimeout)||installTimeout<=0)throw Error('Invalid timeout');prepareEvidenceDirectory(root,out);
  const initial=sourceDigest(root);const initialWithoutLock=sourceDigest(root,{omitLock:true});const hasLock=()=>existsSync(join(root,'package-lock.json'));const initialLock=hasLock();
  const json=p=>JSON.parse(readFileSync(join(root,p),'utf8'));
  const report={schema:2,startedAt:new Date().toISOString(),node:process.version,platform:process.platform,initialSource:initial,initialLock,technicalStatus:'running',releaseApproval:false,stages:[]};
  const save=()=>writeFileSync(join(out,'report.json'),JSON.stringify(report,null,2)+'\n');save();
  function run(id,command,timeout){
    const path=join(out,id+'.log');const fd=openSync(path,'w');const start=Date.now();let result;
    try{writeFileSync(fd,'$ '+command.join(' ')+'\n');result=spawnSync(command[0],command.slice(1),{cwd:root,env:process.env,stdio:['ignore',fd,fd],timeout:['lock-generation','install'].includes(id)?installTimeout:timeout});}
    finally{closeSync(fd);}
    const detail={exitCode:result.status??null,signal:result.signal??null,error:result.error?.message??null,durationMs:Date.now()-start,log:id+'.log',logSha256:createHash('sha256').update(readFileSync(path)).digest('hex'),command};
    console.log(`${id}: ${detail.exitCode===0?'PASS':'FAIL'} (${detail.durationMs} ms)`);return detail;
  }
  report.stages=runAcceptance({hasLock,diagnosticLock,run,checkLock:()=>{try{return validateLockfile(json('package-lock.json'),json('package.json'),json('apps/documentation/package.json'));}catch(e){return [e.message];}},checkpoint:stages=>{report.stages=stages;save();}});
  report.finishedAt=new Date().toISOString();report.finalSource=sourceDigest(root);report.lockGenerated=!initialLock&&hasLock();
  report.sourceStable=initialWithoutLock.sha256===sourceDigest(root,{omitLock:true}).sha256&&(!initialLock||initial.sha256===report.finalSource.sha256);
  report.technicalStatus=report.sourceStable&&report.stages.every(s=>s.status==='pass')?'pass':'blocked';
  // A diagnostic lock is not yet a reviewed/committed lock; rerun on the committed tree.
  report.reproducibleInput=initialLock&&initial.sha256===report.finalSource.sha256;
  report.next=report.technicalStatus==='pass'?'Review evidence and educational acceptance; commit any generated lock and rerun. No automatic approval.':'Inspect failed logs; rerun in a capable environment.';
  save();console.log(`Evidence: ${join(out,'report.json')} (${report.technicalStatus})`);
  if(report.technicalStatus!=='pass')process.exitCode=1;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))main();
