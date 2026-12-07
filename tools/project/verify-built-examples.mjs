// Validate the standalone Vite entrypoints without confusing their output with the Docusaurus site.
import {existsSync, readFileSync, statSync} from 'node:fs';
import {join, resolve, relative, isAbsolute} from 'node:path';
import {fileURLToPath} from 'node:url';
export const standaloneExamples=['first-scene','crystal-collector'];
export function verifyExampleOutput(dir){
  const errors=[],index=join(dir,'index.html');
  if(!existsSync(index))return ['Missing index.html'];
  const html=readFileSync(index,'utf8');
  const tags=[...html.matchAll(/<(?:script|link)\b[^>]*>/gi)].map(m=>m[0]);
  const scripts=tags.filter(t=>/^<script\b/i.test(t)&&/\btype=["']module["']/i.test(t));
  if(!scripts.length)errors.push('Missing compiled module script');
  for(const tag of tags){
    const script=/^<script\b/i.test(tag),stylesheet=/\brel=["'](?:stylesheet|modulepreload)["']/i.test(tag);
    if(!script&&!stylesheet)continue;
    const src=tag.match(/\b(?:src|href)=["']([^"']+)["']/i)?.[1];
    if(!src){if(script)errors.push('Unbundled inline script');continue;}
    if(!src.startsWith('./')||/[?#]/.test(src)){errors.push(`Expected relative built asset: ${src}`);continue;}
    if(script&&!src.endsWith('.js'))errors.push(`Expected bundled JavaScript: ${src}`);
    const asset=resolve(dir,src),rel=relative(dir,asset);
    if(rel.startsWith('..')||isAbsolute(rel)||!existsSync(asset)||!statSync(asset).isFile()||statSync(asset).size===0)errors.push(`Missing or invalid asset: ${src}`);
  }
  return errors;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const root=fileURLToPath(new URL('../../examples/01-beginner/',import.meta.url));
  const errors=standaloneExamples.flatMap(name=>verifyExampleOutput(join(root,name,'dist')).map(e=>`${name}: ${e}`));
  if(errors.length){console.error(errors.join('\n'));process.exitCode=1;}
  else console.log(`Verified ${standaloneExamples.length} compiled standalone Vite entrypoints.`);
}
