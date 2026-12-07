import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
const dir=new URL('../../examples/01-beginner/first-scene/',import.meta.url);
const read=name=>readFileSync(new URL(name,dir),'utf8');
const script=read('preview-model.mjs').replace(/^export /gm,'')+'\n'+read('preview-view.mjs').replace(/^import .*\n/m,'');
const html=read('preview.html'),entry='<script type="module" src="./preview-view.mjs"></script>';if(!html.includes(entry))throw Error('Missing preview script slot');
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
writeFileSync(resolve(process.argv[2]||'first-scene-preview.html'),html.replace(entry,()=>'<script>'+script+'</script>').replace('<code id="cpu-source"></code>',()=>'<code id="cpu-source">'+escape(read('preview-model.mjs'))+'</code>'));
