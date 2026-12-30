/* Noah's WordArk • one read-only word on the ready screen.
   No question construction, progress writes, sentence rotation or award sounds. */
window.WordSpotlight=(()=>{
 'use strict';
 const last=Object.create(null);
 const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)');
 const esc=WordCatalog.html;
 let live=null;
 function eligible(r){
   if(!r?.word||!r.meaning||!r.zh)return false;
   if(r.ark){
     // Do not put a sentence recording behind the standalone speaker.
     return !r.ark.noSolo && !!r.voice && (r.voice===r.word||r.voice===r.reading)
       && r.slides.some(s=>s.s&&s.en&&s.sp.length);
   }
   return r.lang==='english_ielts' && r.pos!=='prefix' && r.pos!=='suffix'
     && !!r.sentence1 && !!r.sentence1_en;
 }
 function example(r){
   // Prefer a compact existing example, using the authored span even for an
   // inflection or a split expression. Never consume a review/quiz slide.
   const list=r.ark?r.slides:[1,2,3].map(j=>({j,s:r['sentence'+j],en:r['sentence'+j+'_en']}));
   const size=z=>z.s.length+z.en.length*.35;
   const z=list.filter(x=>x.s&&x.en&&(!r.ark||x.sp.length))
     .reduce((a,b)=>size(a)<=size(b)?a:b);
   if(r.ark)return z;
   const marked=(z.j===1&&r.sentence1_hl)||_highlightEnglishForms(z.s,r.word,r.forms,r);
   const hl=esc(marked).replace(/&lt;(\/?b)&gt;/g,'<$1>');
   return {...z,hl};
 }
 function pick(pool,lang,previous){
   const candidates=pool.filter(r=>r.lang===lang&&eligible(r));
   if(!candidates.length)return null;
   const fresh=previous?candidates.filter(r=>r.word!==previous):candidates;
   const bag=fresh.length?fresh:candidates;
   return bag[Math.floor(Math.random()*bag.length)];
 }

const glint=(x,y,r,c)=>`<path fill="${c}" transform="translate(${x} ${y}) scale(${r/10})" d="M-1.3 -8.6 Q0 -12 1.3 -8.6 C2.7 -3.6 3.5 -2.9 8.4 -1.4 Q11.8 0 8.4 1.4 C3.5 2.8 2.7 3.7 1.3 8.6 Q0 12 -1.3 8.6 C-2.7 3.5 -3.5 2.8 -8.4 1.4 Q-12 0 -8.4 -1.4 C-3.5 -2.8 -2.7 -3.5 -1.3 -8.6Z"/>`;
const spark=`<svg viewBox="0 0 24 24" aria-hidden="true">${glint(9.5,13.5,9.5,'#ffad00')}${glint(18.6,5.1,5,'#ffca23')}${glint(20.9,17.2,3.1,'#ffb607')}</svg>`;
const snd='<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M11.5 4.9Q11.5 3.5 10.2 4.4L5.5 8.3H3C2 8.3 1.4 9 1.4 10v4q0 1.7 1.6 1.7h2.5l4.7 3.9q1.3.9 1.3-.5Z" fill="currentColor"/><path d="M15.2 8.3a5.5 5.5 0 0 1 0 7.4m3.1-10.7a10 10 0 0 1 0 14" stroke="currentColor" stroke-linecap="round" stroke-width="2.45"/></svg>';
const chevron='<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.65" stroke-linecap="round" stroke-linejoin="round" d="M3.1 5.8 8 10.6 12.9 5.8"/></svg>';

 function makeCard(r){
   const lc=LC[r.lang],en=lc.type==='ielts',jp=lc.type==='japanese';
   const word=en?_getCoreWord(r.word):r.word;
   const reading=jp&&r.reading!==r.word?r.reading:'';
   const spoken=en?_englishSpeech(r):r.voice;
   const slide=example(r),code=lc.ttsLang;
   const actorId=window.Mascot?.characterFor?.(r.lang);
   const el=document.createElement('section');
   const wide=r.meaning.length+2*r.zh.length>18 || r.word.length>12 || (jp&&r.word.length>5);
   el.className='spot'+(en?' sp-ielts':'')+(wide?' sp-wide':'');
   el.dataset.wordId=r.id;
   el.dataset.lang=r.lang;
   el.setAttribute('aria-label','Word Spotlight');
   el.setAttribute('dir','ltr');
   const zh=`<span lang="zh-Hant">${esc(r.zh)}</span>`;
   el.innerHTML=`<div class="sp-body">
     <div class="sp-top">
       <div class="sp-title">${spark}Word Spotlight</div>
       <button type="button" class="sp-toggle" aria-controls="sp-example" aria-expanded="false">Example ${chevron}</button>
     </div>
     <div class="sp-info">
       <div aria-hidden="true" class="sp-buddy" data-name="${actorId||''}">
         <div class="sp-halo"></div>
         <svg class="sp-glints" viewBox="0 0 105 78">${glint(11,19,6.6,'#ffc229')}${glint(97,35,5.9,'#ffab00')}${glint(6,53,3.6,'#ffb500')}<circle cx="88" cy="13" r="2" fill="#ffca31"/></svg>
         <div class="sp-figure" data-name="${actorId||''}"></div>
       </div>
       <div class="sp-main">
         <div class="sp-word">
           <span class="sp-spell" data-study-size="${_studySize(word)}" lang="${code}" dir="${lc.rtl?'rtl':'ltr'}">${jp?matchJapaneseText(word):esc(word)}</span>
           ${reading?`<span class="sp-reading" lang="ja">${matchJapaneseText(reading)}</span>`:''}
           <button type="button" class="sp-say" aria-label="Listen to the word">${snd}</button>
         </div>
         <div class="sp-details">
           ${jp&&r.romaji?`<div class="sp-roman" lang="ja-Latn" ${S.romaji?'':'hidden'}>${esc(r.romaji)}</div>`:''}
           ${S.lang==='hebrew'&&r.romaji?`<div class="sp-roman" lang="he-Latn" dir="ltr">${esc(r.romaji)}</div>`:''}
           <div class="sp-trans" dir="ltr"><strong lang="en">${esc(r.meaning)}</strong>${zh}</div>
         </div>
       </div>

     </div>
   </div>
   <div class="sp-ex" id="sp-example" aria-hidden="true"><div class="sp-ex-in">
     <div class="sp-example-line" dir="${lc.rtl?'rtl':'ltr'}">
       <div class="sp-example-copy">
         <div class="sp-sen" dir="${lc.rtl?'rtl':'ltr'}" lang="${code}">${slide.hl}</div>
         <div class="sp-en" dir="ltr" lang="${en?'zh-Hant':'en'}">${esc(slide.en)}</div>
       </div>
       <button type="button" disabled class="sp-say sp-example-say" aria-label="Listen to the example sentence" title="Listen to the example sentence">${snd}</button>
     </div>
   </div></div>`;
   return {el,actorId,spoken,slide,sentence:slide.tts||slide.s};
 }
 // Measure the actual font, including the space reserved for audio and
 // the actor. This runs on entry and width/font changes, never per frame.
 function fit(el){
   const q=s=>el.querySelector(s),info=q('.sp-info');
   const width=info.clientWidth;
   if(!width||!window.getComputedStyle)return;
   const buddy=q('.sp-buddy'),label=q('.sp-spell'),kana=q('.sp-reading');
   const style=getComputedStyle(buddy);
   const space=width-(buddy.hidden?0:buddy.offsetWidth+parseFloat(style.marginLeft)+parseFloat(style.marginRight));
   el.classList.add('sp-measure');
   const measure=node=>node.getBoundingClientRect().width;
   const gap=parseFloat(getComputedStyle(label).marginRight);
   const voice=measure(q('.sp-say'))+gap;
   const head=measure(label),reading=kana?measure(kana):0;
   const meanings=measure(q('.sp-trans strong'))+measure(q('.sp-trans span'))+gap*2+2;
   const room=Math.max(head+voice,reading)>space-2;
   const stack=kana&&head+voice+gap+reading>space-2;
   // Wrap a reading as a whole under the word when necessary. A long
   // term can take the full row without an individually scaled font.
   el.classList.remove('sp-measure');
   el.classList.toggle('sp-room',room);
   el.classList.toggle('sp-stacked',!!stack);
   el.classList.toggle('sp-split',meanings>space-2);
 }
 function watchSize(card){
   const {el}=card;
   if(!window.getComputedStyle||!el.querySelector('.sp-info').getBoundingClientRect)return;
   let lastWidth=0;
   const update=force=>{
     if(live!==card)return;
     const width=el.clientWidth;
     if(!width||(!force&&width===lastWidth))return;
     lastWidth=width;fit(el);
   };
   update(true);
   if(window.ResizeObserver){
     // Fitting can change the height of the card. Do that outside the
     // observation callback and coalesce multiple width changes.
     card.resize=new ResizeObserver(()=>{
       if(live!==card||el.clientWidth===lastWidth||card.layoutFrame)return;
       card.layoutFrame=requestAnimationFrame(()=>{
         card.layoutFrame=0;
         update(false);
       });
     });
     card.resize.observe(el);
   }
   if(document.fonts?.status==='loading')document.fonts.ready.then(()=>update(true));
 }
 function ready(card){
   return card===live&&card.el.isConnected&&card.row.lang===S.lang&&S.activeTab==='play'
     && !S._viewingLessonMap&&!eid('scr-game')?.classList.contains('hidden');
 }
 function halt(card){
   if(card.frame)cancelAnimationFrame(card.frame);
   card.frame=0;card.stamp=null;card.painted=null;
 }
 function animate(){
   const card=live;
   if(!card?.actor)return;
   halt(card);
   if(reduce?.matches){card.actor.seek(0,0);return;}
   const step=now=>{
     card.frame=0;
     if(!ready(card)||document.hidden||reduce?.matches)return;
     if(card.stamp!=null)card.elapsed+=Math.min(90,Math.max(0,now-card.stamp));
     card.stamp=now;
     const t=card.elapsed/1000,seconds=window.WordArkCast.seconds;
     // One greeting, then repeat the character's natural idle clip while visible.
     // The rig updates at most 30 times a second even on high refresh displays.
     if(card.painted==null||now-card.painted>=1000/30-.2){
       card.painted=now;
       card.actor.seek(t<seconds?'hello':'idle',t%seconds);
     }
     card.frame=requestAnimationFrame(step);
   };
   if(ready(card)&&!document.hidden)card.frame=requestAnimationFrame(step);
 }
 function clear(){
   const card=live;
   if(!card)return;
   live=null;
   halt(card);
   card.resize?.disconnect();
   if(card.layoutFrame)cancelAnimationFrame(card.layoutFrame);
   if(card.reveal)clearTimeout(card.reveal);
   stopSpeech(card);
   card.actor?.destroy();
   card.el.remove();
 }
 function syncRomaji(){
   const text=live?.el.querySelector('.sp-roman');
   if(text&&S.lang==='japanese')text.hidden=!S.romaji;
 }
 function toggleExample(card){
   if(!ready(card))return;
   const {el,area}=card;
   const btn=el.querySelector('.sp-toggle'),box=el.querySelector('.sp-ex');
   const open=btn.getAttribute('aria-expanded')!=='true';
   btn.setAttribute('aria-expanded',String(open));
   box.setAttribute('aria-hidden',String(!open));
   const voice=el.querySelector('.sp-example-say');
   voice.disabled=!open;
   if(!open&&card.speaking==='example')stopSpeech(card);
   clearTimeout(card.reveal);
   // Set a pixel height only during the transition. An open example must
   // continue to wrap freely after the viewport or font size changes.
   box.style.height=box.getBoundingClientRect().height+'px';
   void box.offsetHeight;
   box.style.height=(open?box.scrollHeight:0)+'px';
   if(!open)return;
   const reveal=()=>{
     card.reveal=null;
     if(live!==card||btn.getAttribute('aria-expanded')!=='true')return;
     box.style.height='auto';
     if(!ready(card))return;
     const rect=el.getBoundingClientRect(),viewport=area.getBoundingClientRect();
     const dy=Math.min(rect.bottom-viewport.bottom+14,rect.top-viewport.top-8);
     if(dy>0){
       if(area.scrollBy&&!reduce?.matches)area.scrollBy({top:dy,behavior:'smooth'});
       else area.scrollTop+=dy;
     }
   };
   if(reduce?.matches)reveal();
   else card.reveal=setTimeout(reveal,255);
 }
 function resetVoice(card){
   card.speaking='';
   for(const button of card.el.querySelectorAll('.sp-say'))button.removeAttribute('aria-busy');
 }
 function stopSpeech(card){
   if(!card?.speaking)return;
   ++card.sequence;
   resetVoice(card);
   TTS.cancelPending?.();TTS.stop();
 }
 function speak(card,part='word'){
   if(!ready(card)||document.hidden)return;
   const example=part==='example';
   const button=card.el.querySelector(example?'.sp-example-say':'.sp-word .sp-say');
   if(!button||button.disabled||(example&&card.el.querySelector('.sp-ex').getAttribute('aria-hidden')!=='false'))return;
   stopSpeech(card);
   const lang=LC[card.row.lang].ttsLang,serial=++card.sequence;
   card.speaking=part;
   button.setAttribute('aria-busy','true');
   _cancelQueuedTTS();
   try{void TTS.unlock(lang);}catch(_){}
   const done=ok=>{
     if(live!==card||serial!==card.sequence)return;
     resetVoice(card);
     if(ok===false&&ready(card)&&!document.hidden)toast('Audio unavailable. Tap 🔊 to retry.');
   };
   // An example must come from the visible slide, including its authored reading.
   // Keep whole-sentence playback independent of the single-word audio cache.
   if(example)TTS.say(card.sentence,lang,.88,true,done);
   else _sayLearning(card.row,card.spoken,lang,.88,true,done);
 }
 function show(pool){
   clear();
   const area=eid('q-area');
   if(!area?.querySelector('.ready-dual')||S._viewingLessonMap||!Store.isLoadedFor(S.lang))return;
   const row=pick(pool,S.lang,last[S.lang]);
   if(!row)return;
   const card=live={...makeCard(row),row,area,elapsed:0,sequence:0};
   const {el,actorId}=card;
   area.appendChild(el);
   area.scrollTop=0;
   if(S.activeTab==='play')last[S.lang]=row.word;
   el.querySelector('.sp-toggle').onclick=()=>toggleExample(card);
   el.querySelector('.sp-info').onclick=()=>toggleExample(card);
   el.querySelector('.sp-say').onclick=event=>{event.stopPropagation();speak(card)};
   el.querySelector('.sp-example-say').onclick=event=>{event.stopPropagation();speak(card,'example')};
   if(actorId&&window.WordArkCast&&document.createElementNS){
     try{
       card.actor=WordArkCast.create(el.querySelector('.sp-figure'),actorId);
       card.actor.svg.setAttribute('focusable','false');
       animate();
     }catch(e){console.warn('Spotlight character unavailable',e);}
   }
   if(!card.actor)el.querySelector('.sp-buddy').hidden=true;
   watchSize(card);
 }
 function tabChanged(tab,returningFromTips=false){
   if(!live)return;
   if(tab!=='play'){halt(live);stopSpeech(live);return;}
   if(!ready(live)||S._lessonAutoStart||!live.area.querySelector('.ready-dual'))return;
   if(returningFromTips){animate();fit(live.el);return;}
   const pool=S.lessonGroup===null?_freePlayWords():Store.getAll().filter(r=>r._group===S.lessonGroup);
   show(pool);
 }
 function suspend(){
   if(!live)return;
   halt(live);
   stopSpeech(live);
 }
 document.addEventListener('visibilitychange',()=>document.hidden?suspend():animate());
 if(!window.ResizeObserver)window.addEventListener('resize',()=>{if(live)fit(live.el)});
 window.addEventListener('pagehide',suspend);
 window.addEventListener('pageshow',animate);
 reduce?.addEventListener?.('change',animate);
 return Object.freeze({show,clear,tabChanged,syncRomaji,eligible,makeCard,fit,pick,example});
})();
