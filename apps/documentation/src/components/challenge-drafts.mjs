// The opaque-origin iframe cannot access localStorage. Only the trusted host persists text.
export const DRAFT_LIMIT = 65536;
export const draftKey = id => `learn-engine:challenge-draft:v1:${id}`;
export function attachDraftBridge(frame,id,storage,host=window) {
  const key=draftKey(id);
  function read(){try{if(!storage)throw Error('Storage unavailable');const code=storage.getItem(key);return {available:true,code:typeof code==='string'&&code.length<=DRAFT_LIMIT?code:null};}catch{return {available:false,code:null};}}
  function reply(type,fields={}){frame.contentWindow?.postMessage({channel:'learn-draft-v1',id,type,...fields},'*');}
  function hydrate(){reply('hydrate',read());}
  function onMessage(event){
    const msg=event.data;
    if(!frame.isConnected||event.source!==frame.contentWindow||event.origin!=='null'||!msg||msg.channel!=='learn-draft-v1'||msg.id!==id)return;
    if(msg.type==='ready'){hydrate();return;}
    if(msg.type!=='save'&&msg.type!=='reset')return;
    if(msg.type==='save'&&(typeof msg.code!=='string'||msg.code.length>DRAFT_LIMIT)){reply('status',{saved:false});return;}
    try{if(!storage)throw Error('Storage unavailable');if(msg.type==='reset')storage.removeItem(key);else storage.setItem(key,msg.code);reply('status',{saved:true});}
    catch{reply('status',{saved:false});}
  }
  host.addEventListener('message',onMessage);frame.addEventListener('load',hydrate);
  return ()=>{host.removeEventListener('message',onMessage);frame.removeEventListener('load',hydrate);};
}
