import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
const dir=new URL('../../examples/01-beginner/game-state/',import.meta.url);
const read=name=>readFileSync(new URL(name,dir),'utf8');
// Bundle the two dependency-free modules into a portable HTML demo.
const model=read('model.mjs').replace(/^export /gm,'');
const view=read('view.mjs').replace(/^import .*\n/m,'').replace(/^export /gm,'');
const html=read('index.html').replace(/<script type="module">[\s\S]*?<\/script>/,()=>`<script>\n${model}\n${view}\nmountGameState(document.querySelector('#lab'));\n</script>`);
if(html===read('index.html'))throw Error('Missing demo entry');
writeFileSync(resolve(process.argv[2]||'game-state-preview.html'),html);
