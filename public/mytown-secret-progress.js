(function(global){
'use strict';
const KEY='myTownSecretProgress',TOTAL=37,listeners=new Set();
const valid=id=>typeof id==='string'&&(
 /^egg:(?:[1-9]|1[01])$/.test(id)||
 /^poi:[a-z0-9][a-z0-9_-]*$/i.test(id)||
 /^hell:crystal:[0-4]$/.test(id)||
 id==='hell:cave'||
 id==='treasure:chest'||
 id==='treasure:island');
function warn(message,error){if(global.console&&global.console.warn)global.console.warn('[secrets] '+message,error)}
function readJson(key,fallback){
 try{const raw=global.localStorage.getItem(key);return raw?JSON.parse(raw):fallback}
 catch(error){warn('Progres '+key+' tidak dapat dibaca.',error);return fallback}
}
function readSaved(){
 const value=readJson(KEY,[]);
 if(!Array.isArray(value)){warn('Format progres gabungan tidak valid.');return[]}
 return value.filter(valid);
}
let memory=new Set(readSaved());
function current(){const ids=new Set(memory);for(const id of readSaved())ids.add(id);return ids}
function progress(ids){return{found:ids.size,total:TOTAL,complete:ids.size>=TOTAL}}
function publish(){
 const state=progress(memory);
 for(const listener of listeners){try{listener(state)}catch(error){if(global.console&&global.console.error)global.console.error('[secrets] Listener progres gagal.',error)}}
}
function merge(ids){
 if(!Array.isArray(ids))return progress(current());
 const next=current();let changed=false;
 for(const id of ids)if(valid(id)&&!next.has(id)){next.add(id);changed=true}
 memory=next;
 if(!changed)return progress(memory);
 try{global.localStorage.setItem(KEY,JSON.stringify([...next]))}
 catch(error){warn('Progres gabungan tidak dapat disimpan.',error)}
 publish();
 return progress(memory);
}
function seedLegacy(){
 const ids=[],eggs=readJson('myTownEggs',[]);
 if(Array.isArray(eggs))for(const id of eggs)if(Number.isInteger(Number(id))&&Number(id)>=1&&Number(id)<=11)ids.push('egg:'+Number(id));
 const hell=readJson('myTownHell',{});
 if(hell&&Array.isArray(hell.crystals))for(const id of hell.crystals)if(Number.isInteger(id)&&id>=0&&id<5)ids.push('hell:crystal:'+id);
 if(hell&&hell.cave)ids.push('hell:cave');
 const chest=readJson('myTownTreasureState',null);
 if(chest&&chest.claimed===true)ids.push('treasure:chest');
 const island=readJson('mytown_egg_treasure_v1',null);
 if(island&&island.done)ids.push('treasure:island');
 merge(ids);
}
const api={
 total:TOTAL,
 add(id){return merge([id])},
 has(id){return memory.has(id)},
 getProgress(){return progress(memory)},
 subscribe(listener){if(typeof listener!=='function')throw new TypeError('Listener progres harus berupa fungsi');listeners.add(listener);listener(progress(memory));return()=>listeners.delete(listener)}
};
global.MyTownSecretProgress=api;
global.addEventListener('storage',event=>{if(event&&event.key===KEY){for(const id of readSaved())memory.add(id);publish()}});
seedLegacy();
})(window);
