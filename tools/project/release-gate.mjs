import {validateLockfile} from './lockfile.mjs';
import {existsSync,readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const root=new URL('../../',import.meta.url);
const read=p=>JSON.parse(readFileSync(new URL(p,root),'utf8'));
const {lessons,levels}=read('curriculum/manifest.json');
const {laboratories}=read('curriculum/laboratories.json');
const errors=[];
if(!existsSync(fileURLToPath(new URL('package-lock.json',root))))errors.push('Missing package-lock.json');
else {try{errors.push(...validateLockfile(read('package-lock.json'),read('package.json'),read('apps/documentation/package.json')));}catch(error){errors.push(`Cannot read lockfile: ${error.message}`);}}
if(levels.find(l=>l.id===1)?.status!=='ready')errors.push('Beginner level is not ready');
const incomplete=lessons.filter(l=>l.level===1&&l.status!=='ready');if(incomplete.length)errors.push(`${incomplete.length} Beginner lessons not ready`);
const unfinished=laboratories.filter(l=>l.status!=='ready');if(unfinished.length)errors.push(`${unfinished.length} laboratories not ready`);
if(errors.length){console.error(errors.join('\n'));process.exitCode=1;}else console.log('Release metadata gate passed. Build and browser evidence must also pass.');
