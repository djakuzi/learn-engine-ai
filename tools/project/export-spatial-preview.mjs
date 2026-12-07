import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
const dir=new URL('../../examples/01-beginner/spatial-labs/',import.meta.url);
const read=name=>readFileSync(new URL(name,dir),'utf8');
const files=['xyz','handedness','vector','operations','normalization','distance','trigonometry','interpolation'];
const ids=['xyz-playground','coordinate-systems','vector-editor','vector-operations','normalization','distance','trigonometry','interpolation'];
// Standalone preview concatenates these explicit, audited ES modules in dependency order.
const modules=[...files,'projection','view'].map(name=>read(name+'.mjs').replace(/^import .*\n/gm,'').replace(/^export /gm,'')).join('\n');
const sources=Object.fromEntries(ids.map((id,i)=>[id,read(files[i]+'.mjs')]));
const page=read('index.html').replace('<link rel="stylesheet" href="styles.css">',()=>`<style>${read('styles.css')}</style>`).replace(/<script type="module">([\s\S]*?)<\/script>/,(_,entry)=>{
 const body=entry.replace(/^import .*\n/gm,'').replace(/^const sourceNames=.*\n/m,'').replace(/^const sources=.*\n/m,()=>`const sources=${JSON.stringify(sources).replace(/</g,'\\u003c')};\n`);
 return `<script>\n${modules}\n${body}\n</script>`;
});
writeFileSync(resolve(process.argv[2]||'spatial-preview.html'),page);
