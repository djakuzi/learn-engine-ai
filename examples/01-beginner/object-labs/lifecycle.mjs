// Explicit teaching ownership: counters track owned resources, not GPU memory.
export function createSceneLifecycle({allocate=()=>({dispose(){}}),subscribe=()=>()=>{}}={}) {
  const objects=new Map(), resources=new Map();let mounted=false,shared=true,nextId=1,unsubscribe=null,disposed=0;
  function mount(share=true){if(mounted)return;unsubscribe=subscribe();mounted=true;shared=share;}
  function add(){if(!mounted)return null;const id=nextId++,key=shared?'shared':id;
    if(!resources.has(key))resources.set(key,{refs:0,resource:allocate()});
    resources.get(key).refs++;objects.set(id,key);return id;
  }
  function remove(id){if(!objects.has(id))return false;const key=objects.get(id),entry=resources.get(key);objects.delete(id);
    if(--entry.refs===0){entry.resource.dispose();resources.delete(key);disposed++;}return true;
  }
  function unmount(){if(!mounted)return;for(const id of objects.keys())remove(id);unsubscribe?.();unsubscribe=null;mounted=false;}
  function snapshot(){return {mounted,shared,objects:[...objects.keys()],resources:resources.size,disposed,listeners:mounted?1:0};}
  return {mount,add,remove,unmount,snapshot};
}
