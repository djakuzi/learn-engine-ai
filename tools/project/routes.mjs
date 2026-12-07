// Canonical route checks independent of Docusaurus and third-party dependencies.
import {existsSync,readFileSync,readdirSync} from 'node:fs';
import {join,relative,dirname,resolve} from 'node:path';
const slash=s=>s.split('\\').join('/');
export function collectRoutes(root){
  const docs=join(root,'docs'),pages=[];
  function walk(dir){for(const e of readdirSync(dir,{withFileTypes:true})){const p=join(dir,e.name);if(e.isDirectory())walk(p);else if(e.name.endsWith('.md')&&e.name!=='AGENTS.md')pages.push(p);}}
  for(const name of ['learning','reference'])if(existsSync(join(docs,name)))walk(join(docs,name));
  return pages.map(path=>{const file=slash(relative(docs,path));const id=file.slice(0,-3);const md=readFileSync(path,'utf8');const expected=`/${id.replace(/\/index$/,'')}/`;const slug=md.match(/^---\r?\nslug: ([^\r\n]+)\r?\n---/)?.[1];return {path,file,id,expected,slug,md};});
}
export function validateRoutes(pages){
  const errors=[],slugs=new Set(),paths=new Set(pages.map(p=>resolve(p.path)));
  for(const p of pages){
    if(p.slug!==p.expected)errors.push(`${p.file}: expected explicit slug ${p.expected}, got ${p.slug??'none'}`);
    if(slugs.has(p.slug))errors.push(`${p.file}: duplicate slug ${p.slug}`);
    slugs.add(p.slug);
    for(const [,link] of p.md.matchAll(/\]\(([^):\s]+\.md)(?:#[^)]*)?\)/g)){
      if(!paths.has(resolve(dirname(p.path),link)))errors.push(`${p.file}: unpublished or missing doc link ${link}`);
    }
  }
  return errors;
}
export function missingBuiltRoutes(pages,build){
  const required=['index.html','labs/index.html','assessment/index.html',...pages.map(p=>`docs${p.expected}index.html`)];
  return required.filter(p=>!existsSync(join(build,p)));
}
