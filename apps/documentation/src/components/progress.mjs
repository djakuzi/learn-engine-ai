const KEY='learn-engine:progress:v1';
export function readProgress(storage) {
  try { const ids=JSON.parse(storage.getItem(KEY)||'[]'); return Array.isArray(ids)?[...new Set(ids.filter(id=>typeof id==='string'))]:[]; } catch { return []; }
}
export function updateProgress(storage,id,done) {
  const ids=new Set(readProgress(storage)); if(done) ids.add(id); else ids.delete(id);
  const next=[...ids]; try{ storage.setItem(KEY,JSON.stringify(next)); }catch{} return next;
}

// Keep a coherent session snapshot when storage is denied or its quota is exhausted.
// A failed write must not be overwritten by a subsequent read of the old persisted value.
export function createProgressSession() {
  let ids=[], dirty=false;
  return {
    refresh(storage) { if(!dirty) ids=readProgress(storage); return [...ids]; },
    update(storage,id,done) {
      if(!dirty) ids=readProgress(storage);
      const next=new Set(ids); if(done)next.add(id);else next.delete(id);
      ids=[...next];
      try { if(!storage)throw Error('Storage unavailable');storage.setItem(KEY,JSON.stringify(ids));dirty=false; }
      catch { dirty=true; }
      return {ids:[...ids],persisted:!dirty};
    },
    persisted(){return !dirty;},
  };
}
