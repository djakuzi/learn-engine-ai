import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
const dir=new URL('../../examples/01-beginner/time-labs/',import.meta.url);
const read=name=>readFileSync(new URL(name,dir),'utf8');
const files=['fps','loop'];
const modules=[...files,'view'].map(name=>read(name+'.mjs').replace(/^import .*\n/gm,'').replace(/^export /gm,'')).join('\n');
const ids=['fps-comparison','game-loop'];
const sourceNames=['fps','loop'];
const sources=Object.fromEntries(ids.map((id,i)=>[id,read(sourceNames[i]+'.mjs')]));
const page=read('index.html').replace('<link rel="stylesheet" href="../spatial-labs/styles.css">',()=>`<style>${read('../spatial-labs/styles.css')}</style>`).replace(/<script type="module">([\s\S]*?)<\/script>/,(_,entry)=>{
 const body=entry.replace(/^import .*\n/gm,'').replace(/^const sourceNames=.*\n/m,'').replace(/^const sources=.*\n/m,()=>`const sources=${JSON.stringify(sources).replace(/</g,'\\u003c')};\n`);
 return `<script>\n${modules}\n${body}\n</script>`;
});
writeFileSync(resolve(process.argv[2]||'time-preview.html'),page);
