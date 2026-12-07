// Static consistency check only. npm ci remains the authoritative dependency check.
const sortedEntries=obj=>Object.entries(obj??{}).sort(([a],[b])=>a.localeCompare(b));
const same=(a,b)=>JSON.stringify(sortedEntries(a))===JSON.stringify(sortedEntries(b));
export function validateLockfile(lock,root,site){
  const errors=[];
  if(lock?.lockfileVersion!==3||!lock.packages||typeof lock.packages!=='object')return ['Expected an npm lockfile v3 with packages'];
  for(const [path,pkg] of [['',root],['apps/documentation',site]]){
    const entry=lock.packages[path];
    if(!entry){errors.push(`Missing lockfile package: ${path||'root'}`);continue;}
    for(const field of ['name','version'])if(entry[field]!==pkg[field])errors.push(`${path||'root'}: ${field} differs from package.json`);
    for(const field of ['dependencies','devDependencies','optionalDependencies'])if(!same(entry[field],pkg[field]))errors.push(`${path||'root'}: ${field} differ from package.json`);
    if(path===''&&JSON.stringify(entry.workspaces??[])!==JSON.stringify(pkg.workspaces??[]))errors.push('Root workspace declarations differ from package.json');
  }
  const linked=lock.packages[`node_modules/${site.name}`];
  if(linked?.link!==true||linked?.resolved!=='apps/documentation')errors.push('Missing documentation workspace link');
  return errors;
}
