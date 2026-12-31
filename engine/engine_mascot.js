/* WordArk · completion screen. Use the same character in both finish paths. */
(function(){
 'use strict';
 const cast=window.WordArkCast,ids=Object.freeze({english_ielts:'fox',french:'mime',german:'dog',finnish:'moss',spanish:'chilli',italian:'chef',japanese:'tanuki',hebrew:'camel'});
 const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)');
 let actor=null,host=null,language=null,id=null,action=0,job=0,carry=0,stamp=null,repeat=false;
 const remaining=Object.create(null);
 const current=()=>typeof S==='object'&&S.lang||language||'finnish';
 const live=()=>host&&host.isConnected&&actor&&host.contains(actor.svg);
 const foreground=()=>live()&&!host.closest('.screen.hidden')&&!document.hidden&&(typeof S!=='object'||S.activeTab==='play');
 function stop(){
   if(job)cancelAnimationFrame(job);
   job=0;stamp=null;
 }
 function unmount(){
   stop();repeat=false;carry=0;action=0;
   if(actor)actor.destroy();
   actor=null;host=null;
 }
 function announce(){
   if(!actor)return;
   actor.svg.dataset.state=cast.modes[action];
 }
 function tick(now){
   job=0;
   if(!live()){unmount();return}
   if(!foreground()||reduce?.matches){stamp=null;return}
   if(stamp!==null)carry+=Math.max(0,Math.min(90,now-stamp));
   stamp=now;
   if(carry>=cast.seconds*1000){
     carry%=cast.seconds*1000;
     if(!repeat){action=0;announce()}
     else if(typeof SFX!=='undefined')SFX.mascotLoop();
   }
   actor.seek(action,carry/1000);
   job=requestAnimationFrame(tick);
 }
 function launch(m,loop=false){
   stop();carry=0;action=m;repeat=loop;
   if(!live())return;
   announce();
   if(reduce?.matches){actor.seek(0,0);return}
   actor.seek(action,0);
   if(foreground())job=requestAnimationFrame(tick);
 }
 function bind(lang){
   const next=lang||current(),node=document.getElementById('mascot-host');
   const key=ids[next];
   if(!key)return null;
   if(node===host&&live()&&language===next)return id;
   unmount();language=next;id=key;
   if(!node)return id;
   host=node;
   host.textContent='';
   host.dataset.cast=key;
   host.classList.remove('is-loading','load-error');
   actor=cast.create(host,key);
   actor.svg.setAttribute('aria-hidden','true');actor.svg.setAttribute('focusable','false');
   launch(0);
   return id;
 }
 function choose(key){
   const list=remaining[key]||(remaining[key]=[]);
   if(!list.length){
     list.push(1,2,3,4,5);
     if(key==='mime')list.push(6);
     for(let i=list.length-1;i>0;i--){
       const j=Math.floor(Math.random()*(i+1));
       [list[i],list[j]]=[list[j],list[i]];
     }
     if(list[list.length-1]===last[key])[list[0],list[list.length-1]]=[list[list.length-1],list[0]];
   }
   return last[key]=list.pop();
 }
 const last=Object.create(null);
 function celebrate(){
   if(!live())return;
   launch(choose(id),true);
   // SFX.finish() already queued BOTH sounds in the original tap.
   // Only later visible animation cycles need another mascot chime.
 }
 const setLanguage=lang=>Promise.resolve(bind(lang));
 function onQuestion(lang){
   if(!document.getElementById('mascot-host')){
     if(host)unmount();
     language=lang||current();id=ids[language];return Promise.resolve(id);
   }
   return setLanguage(lang);
 }
 function resume(){
   stop();
   if(!live()){unmount();return}
   if(reduce?.matches){actor.seek(0,0);return}
   if(foreground())job=requestAnimationFrame(tick);
 }
 document.addEventListener('visibilitychange',resume);
 window.addEventListener('pagehide',stop);
 window.addEventListener('pageshow',resume);
 reduce?.addEventListener?.('change',resume);
 window.Mascot={characterFor:lang=>ids[lang],setLanguage,onQuestion,celebrate,refreshHost:()=>setLanguage(current()),
   resume,idle:()=>launch(0),sad:()=>launch(0),cheer:()=>launch(2),dance:()=>launch(2),play:()=>launch(3),airWall:()=>launch(4),
   getState:()=>({language,character:id,state:live()?cast.modes[action]:null})};
})();
