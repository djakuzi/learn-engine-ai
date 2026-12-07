import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
const dir=new URL('../../examples/01-beginner/crystal-collector/',import.meta.url);
const read=name=>readFileSync(new URL(name,dir),'utf8');
const modules=['../input-labs/movement','../time-labs/loop','model','preview-renderer','view'].map(name=>read(name+'.mjs').replace(/^import .*\n/gm,'').replace(/^export /gm,'')).join('\n');
const page=read('index.html').replace('<link rel="stylesheet" href="./styles.css">',()=>`<style>${read('styles.css')}</style>`).replace(/<script type="module">[\s\S]*?<\/script>/,()=>`<script>${modules}\nmountCrystalCollector(document.querySelector('#game'));document.querySelector('#source').textContent=${JSON.stringify(read('model.mjs')).replace(/</g,'\\u003c')};</script>`);
writeFileSync(resolve(process.argv[2]||'crystal-preview.html'),page);
