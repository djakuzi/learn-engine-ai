import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {verifyExampleOutput} from './verify-built-examples.mjs';
function fixture(fn){const dir=mkdtempSync(join(tmpdir(),'learn-example-'));try{mkdirSync(join(dir,'assets'));writeFileSync(join(dir,'assets/index.js'),'export {};');writeFileSync(join(dir,'assets/style.css'),'body{}');const html=s=>writeFileSync(join(dir,'index.html'),s);fn(dir,html);}finally{rmSync(dir,{recursive:true,force:true});}}
test('standalone Vite verification accepts relative, nonempty bundled assets',()=>fixture((dir,html)=>{html('<script type="module" crossorigin src="./assets/index.js"></script><link rel="stylesheet" href="./assets/style.css">');assert.deepEqual(verifyExampleOutput(dir),[]);}));
test('standalone Vite verification rejects missing, absolute and uncompiled entries',()=>fixture((dir,html)=>{assert.deepEqual(verifyExampleOutput(dir),['Missing index.html']);for(const src of ['/assets/index.js','./main.mjs','./assets/missing.js','./../index.js','https://example.com/index.js']){html(`<script type="module" src="${src}"></script>`);assert.ok(verifyExampleOutput(dir).length,src);}html('<script type="module">import "three";</script>');assert.ok(verifyExampleOutput(dir).length);html('<h1>Only HTML</h1>');assert.ok(verifyExampleOutput(dir).length);}));
