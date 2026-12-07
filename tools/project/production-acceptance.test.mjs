import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {runAcceptance,sourceDigest} from './production-acceptance.mjs';
const status=(stages,id)=>stages.find(s=>s.id===id).status;
function execute({lock=true,diagnosticLock=false,fail=[],errors=[]}={}){const calls=[];const stages=runAcceptance({hasLock:()=>lock,diagnosticLock,checkLock:()=>errors,run:(id,command)=>{calls.push([id,command]);return {exitCode:fail.includes(id)?1:0};}});return {stages,calls};}
test('missing lock blocks install and build but not independent WebGL check',()=>{const {stages,calls}=execute({lock:false});assert.equal(status(stages,'lock-generation'),'blocked');assert.equal(status(stages,'production-browser'),'blocked');assert.ok(calls.some(([id])=>id==='webgl'));assert.ok(!calls.some(([id])=>id==='install'));});
test('diagnostic lock must be generated and validated before npm ci',()=>{const {stages,calls}=execute({lock:false,diagnosticLock:true});assert.ok(stages.every(s=>s.status==='pass'));assert.deepEqual(calls.find(([id])=>id==='lock-generation')[1].slice(0,4),['npm','install','--package-lock-only','--ignore-scripts']);assert.equal(calls.find(([id])=>id==='install')[1][1],'ci');});
test('failed lock or invalid lock cannot allow installation',()=>{for(const opts of [{lock:false,diagnosticLock:true,fail:['lock-generation']},{errors:['bad lock']}]){const {stages}=execute(opts);assert.equal(status(stages,'install'),'blocked');assert.equal(status(stages,'build'),'blocked');}});
test('build or WebGL failure blocks production-browser only',()=>{for(const id of ['build','webgl']){const {stages}=execute({fail:[id]});assert.equal(status(stages,id),'fail');assert.equal(status(stages,'production-browser'),'blocked');}});
test('source digest ignores generated output but detects content changes',()=>{const dir=mkdtempSync(join(tmpdir(),'learn-release-'));try{mkdirSync(join(dir,'apps/documentation/src/generated'),{recursive:true});mkdirSync(join(dir,'docs'));writeFileSync(join(dir,'docs/lesson.md'),'a');const before=sourceDigest(dir);writeFileSync(join(dir,'apps/documentation/src/generated/learning.json'),'x');assert.deepEqual(sourceDigest(dir),before);writeFileSync(join(dir,'docs/lesson.md'),'b');assert.notEqual(sourceDigest(dir).sha256,before.sha256);}finally{rmSync(dir,{recursive:true,force:true});}});

test('missing generated routes block production browser tests but not WebGL',()=>{const {stages}=execute({fail:['built-routes']});assert.equal(status(stages,'build'),'pass');assert.equal(status(stages,'built-routes'),'fail');assert.equal(status(stages,'webgl'),'pass');assert.equal(status(stages,'production-browser'),'blocked');});

test('standalone example builds and browser checks are independent of documentation build',()=>{const {stages}=execute({fail:['build']});assert.equal(status(stages,'example-builds'),'pass');assert.equal(status(stages,'example-browser'),'pass');assert.equal(status(stages,'production-browser'),'blocked');});
test('a failed standalone build blocks its browser stage without masking site checks',()=>{const {stages}=execute({fail:['example-builds']});assert.equal(status(stages,'example-builds'),'fail');assert.equal(status(stages,'example-browser'),'blocked');assert.equal(status(stages,'production-browser'),'pass');});

test('dependency audit uses a high severity gate and does not mask diagnostic builds',()=>{const {stages,calls}=execute({fail:['dependency-audit']});assert.deepEqual(calls.find(([id])=>id==='dependency-audit')[1],['npm','audit','--audit-level=high','--json','--fetch-retries=0']);assert.equal(status(stages,'dependency-audit'),'fail');assert.equal(status(stages,'build'),'pass');assert.equal(status(stages,'example-builds'),'pass');});
test('failed install blocks dependency audit',()=>{const {stages,calls}=execute({fail:['install']});assert.equal(status(stages,'dependency-audit'),'blocked');assert.ok(!calls.some(([id])=>id==='dependency-audit'));});
