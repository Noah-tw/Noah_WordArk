/* ─── PUBLIC ACTIONS ──────────────────────────────────────── */
function G_cyclePool(){
  SFX.click();
  const order=['all','new','unfamiliar','mastered'];
  const next=order[(order.indexOf(S.pool)+1)%order.length];
  S.pool=next;
  _updatePoolCycleBtn();
  startSession();
}
function _updatePoolCycleBtn(){
  const btn=eid('pool-cycle-btn');if(!btn)return;
  const map={
    all:  {label:'📚 All',   cls:''},
    new:  {label:'✨ New',   cls:'is-new'},
    unfamiliar:{label:'🔁 Practice',cls:'is-unfamiliar'},
    mastered:  {label:'🏆 Mastered',  cls:'is-mastered'}
  };
  const {label,cls}=map[S.pool]||map.all;
  btn.textContent=label;
  btn.className='btn-pool-cycle'+(cls?' '+cls:'');
}
function G_landingPool(p, btn){
  SFX.click(); S.pool=p;
  // Update all mastery chip groups (landing + filter sheet)
  document.querySelectorAll('.l-mchip').forEach(b=>b.classList.toggle('sel',b.dataset.p===p));
  updateLandingStats();
  G_updateFilterChips();
}
function G_updateFilterChips(){
  const labels={all:'📚 All',new:'✨ New',unfamiliar:'🔁 Practice',mastered:'🏆 Mastered'};
  const chip=eid('filter-pool-chip');
  if(chip){
    chip.textContent=labels[S.pool]||'📚 All';
    chip.classList.toggle('all',S.pool==='all');
  }
  const catChip=eid('filter-cat-chip');
  if(catChip){
    if(S.cat==='all'){catChip.style.display='none';}
    else{catChip.style.display='';catChip.textContent='📂 '+S.cat;}
  }
  // Sync landing category button
  const lBtn=eid('l-cat-btn'); const lText=eid('l-cat-btn-text');
  if(lText)lText.textContent=S.cat==='all'?'All categories':S.cat;
  if(lBtn)lBtn.classList.toggle('active',S.cat!=='all');
  // Sync landing pool chips
  document.querySelectorAll('.l-mchip').forEach(b=>b.classList.toggle('sel',b.dataset.p===S.pool));
}
function G_leaveResume(){
  SFX.click();
  const strip=eid('game-strip');if(strip)strip.style.display='flex';
  _updateGameStrip();
  if(S.q&&S.phase!=='done'){renderQ(S.q);}
  else if(S.qi<S.queue.length){loadQ();}
  else{showComplete();}
}
function G_headerBack(){
  if(TipShelf.active())return TipShelf.back();
  if(S.activeTab==='play'&&S._viewingLessonMap)return G_closeLessonMap();
  if(S.activeTab==='play'&&S._atResults)return G_leaveAndReady();
  G_goHome();
}
function _backLabel(){
  const title=TipShelf.active()?'Back to '+(TipShelf.inDetail()?'Tips list':TipShelf.origin()==='play'?'Game':'Review'):
    S.activeTab==='play'&&(S._viewingLessonMap||S._atResults)?'Back to Game':'Home';
  qsa('[data-nav-back]').forEach(button=>{
    button.title=title;button.setAttribute('aria-label',title);
  });
}

function G_leaveAndReady(){
  // Build a fresh queue and show the ready screen (not skip it)
  SFX.click();
  _resetSessionDisplay();
  startSession(true);
}
function G_leaveAndNew(){
  SFX.click();
  _resetSessionDisplay();
  startSession(true);
}
function G_goHome(){
  window.WordSpotlight?.clear();
  ++_langSwitchSeq;
  S._interstitialQ=null;TipShelf.close(false);
  S.q=null;S.queue=[];S._cardFlow=null;S._introCard=null;S.qi=0;
  SFX.click();_cancelQueuedTTS();TTS.stop();
  cancelSessionBuild();
  S.lessonGroup=null;S._viewingLessonMap=false;S._lessonAutoStart=false;S._atResults=false;
  updateCatBtn();
  updateLandingStats();
  buildLandingLangs();
  eid('scr-game').classList.add('hidden');
  eid('scr-landing').classList.remove('hidden');
}
function _studyNav(t){
  for(const button of qsa('.g-tab')){
    const on=button.dataset.t===t;
    button.classList.toggle('on',on);
    button.setAttribute('aria-pressed',String(on));
  }
}
function G_tab(t,openingTips=false){
  // Tips shares Review's read-only panel, never its word filters.
  if(t==='tips'){
    if(TipShelf.active()){if(TipShelf.inDetail())TipShelf.back();return;}
    if(!Store.isLoadedFor(S.lang)){toast('Wait for this language to load.');return;}
    const from=S.activeTab;
    if(from!=='review')G_tab('review',true);
    else SFX.click();
    TipShelf.open(from);
    return;
  }
  if(t!=='play'&&t!=='review')return;
  const previousTab=S.activeTab;
  const leavingTips=TipShelf.active();
  if(t==='review'&&leavingTips&&TipShelf.origin()==='review'){
    // Use the mounted review list. Rebuilding it would reset its scroll position.
    SFX.click();TipShelf.close(false);_syncTabChrome();return;
  }
  // Reselecting the visible game tab must not silence the pending question
  // or cancel the only callback that unlocks a listening exercise.
  if(t==='play'&&previousTab===t&&S.q&&S.phase==='waiting'&&
      eid('panel-play')?.classList.contains('on')&&!S._viewingLessonMap){
    _syncTabChrome();return;
  }
  SFX.click();_cancelQueuedTTS();TTS.stop();
  if(t!=='review'||leavingTips)TipShelf.close(false);
  S.activeTab=t;
  _studyNav(t);
  qsa('.g-panel').forEach(p=>p.classList.toggle('on',p.id==='panel-'+t));
  _syncTabChrome();
  if(previousTab!==t)window.WordSpotlight?.tabChanged(t,leavingTips);
  if(S._atResults&&previousTab!==t)window.Mascot?.resume?.();
  if(t==='review'){if(!openingTips){buildRevTopics();renderReview(S.revFilter);}}
  else if(previousTab==='review'){
    const area=eid('q-area');
    if(S._interstitialQ===S.q&&S.q){
      const btn=area.querySelector('.ic-say-btn');
      if(btn&&btn.dataset.spoken!=='1')_queueTipVoice(S.q,btn);
    }else if(!S.q?._heard&&area.querySelector('.listen-big-btn'))_playListening(S.q);
    else if(S._introCard&&area.querySelector('.intro-card'))G_introSpeak();
    else if(S.q&&S.phase==='waiting'&&!S._interstitialQ&&!S._viewingLessonMap&&area.querySelector('.wcard'))_autoQuestion(S.q);
  }
}
function _syncTabChrome(){
  const review=S.activeTab==='review',map=!review&&S._viewingLessonMap;
  const sg=eid('subbar-game'),sr=eid('subbar-review'),sb=eid('g-subbar'),bb=eid('bot-bar');
  if(sg)sg.style.display=review?'none':'contents';
  if(sr)sr.style.display=review?'flex':'none';
  // The map hides the PARENT, so restoring only the Review child cannot work.
  if(sb){sb.style.display=map?'none':'';sb.classList.toggle('review-mode',review);}
  if(bb)bb.style.display=review||map||S._interstitialQ||S._atResults?'none':'flex';
  _backLabel();
  // Review always has its full header, including when visited mid-round.
  eid('scr-game')?.classList.toggle('review-active',review);
}
function _resetSessionDisplay(){
  S.goal=0;S.score={ok:0,no:0};
  const strip=eid('game-strip');if(strip)strip.style.display='none';
}
// An open filter/mode sheet must not replace a live question or its score.
function _poolChanged(snap){
  return !!snap&&(snap.pool!==S.pool||snap.cleared!==S.catsCleared||
    snap.cats.size!==S.cats.size||[...snap.cats].some(c=>!S.cats.has(c)));
}
function _previewWords(){
  updateCatBtn();buildCatSheet();
  if(!S._catsSnapshot){_resetSessionDisplay();startSession();}
}
function _applyGameSettings(){
  _cancelQueuedTTS();TTS.stop();
  _resetSessionDisplay();startSession(true);
}
function G_confirmWords(){
  if(S.lang==='english_ielts'){G_applyWordBrowse('game');return;}
  const changed=_poolChanged(S._catsSnapshot);
  if(changed&&!_freePlayWords().length)return;
  SFX.click();
  S._catsSnapshot=null;
  G_closeOv('ov-cats');
  if(changed)_applyGameSettings();
}
function _modesChanged(){
  return S._modeDraft&&(S._modeDraft.length!==S.modes.length||S.modes.some(k=>!S._modeDraft.includes(k)));
}
function G_confirmModes(){
  SFX.click();
  const changed=_modesChanged();
  if(changed)S.modes=S._modeDraft;
  G_closeOv('ov-modes');
  if(changed)_applyGameSettings();
}
function _modesLabel(){
  const b=eid('mode-done-btn');
  if(b)b.classList.toggle('changed',!!_modesChanged());
  if(b)b.textContent=S.lessonGroup!==null&&_modesChanged()?'Switch to Free Practice':'Done';
}
function G_toggleCat(c){
  SFX.click();
  if(S.catsCleared){
    // After Clear All, first tap starts a fresh explicit selection (not additive to sentinel)
    S.catsCleared=false;
    S.cats=new Set([c]);
  } else if(S.cats.size===0){
    // All-selected state — tapping one topic means "only this topic"
    S.cats=new Set([c]);
  } else {
    if(S.cats.has(c)) S.cats.delete(c);
    else S.cats.add(c);
  }
  _previewWords();
}
function G_setCat(c){
  // legacy single-select helper
  SFX.click();
  S.cats=c==='all'?new Set():new Set([c]);
  _previewWords();
}
function G_selectAllCats(){
  SFX.click();
  S.cats=new Set(); // empty = all topics
  S.catsCleared=false;
  _previewWords();
}
function G_clearAllCats(){
  SFX.click();
  S.cats=new Set(); // doesn't matter — catsCleared drives render
  S.catsCleared=true;
  _previewWords();
}
function G_setPool(p){
  SFX.click();S.pool=p;
  // Reset topic selection to all when switching tabs — avoids stale cross-tab selection
  S.cats=new Set();
  S.catsCleared=false;
  _previewWords();
}
function G_toggleMode(id){
  SFX.click();
  const lc=LC[S.lang];if(!lc.defaultModes.includes(id))return;
  const modes=S._modeDraft||S.modes;
  const i=modes.indexOf(id);
  if(i>=0){if(modes.length<=1){toast('Keep at least one mode.');return;}modes.splice(i,1);}
  else modes.push(id);
  qsa('.mode-btn').forEach(b=>b.classList.toggle('on',modes.includes(b.dataset.id)));
  if(S._modeDraft)_modesLabel();
  else startSession();
}
function _syncRomajiBtn(){
  const he=S.lang==='hebrew',jp=S.lang==='japanese';
  const on=he?S.heLatin!==false:!!S.romaji;
  eid('scr-game')?.classList.toggle('he-no-latin',he&&!on);
  const btn=eid('btn-romaji-toggle');if(!btn)return;
  btn.style.display=he||jp?'flex':'none';
  if(he||jp){
    const label=btn.querySelector('span');
    if(label)label.textContent=he?'Latin':'Rōmaji';
    btn.title=he?'Show Hebrew pronunciation in Latin letters':'Toggle romaji';
    btn.setAttribute('aria-label',btn.title);
    btn.setAttribute('aria-pressed',String(on));
    btn.classList.toggle('on',on);
    const thumb=btn.querySelector('.romaji-thumb');
    if(thumb)thumb.style.left=on?'14px':'2px';
  }
}
function G_loadError(id){
  if(S.lang!==id || !Store.failed(id))return;
  cancelSessionBuild();
  const msg='<div role="alert" style="padding:12px;text-align:center">'+
    LC[id].name+' could not load. Check that all game folders are present.'+
    '<br><button type="button" class="btn-go" onclick="G_retryLang()">Retry</button></div>';
  const err=eid('language-error');
  err.hidden=false;err.innerHTML=msg;
  eid('btn-go').disabled=true;eid('btn-go').style.display='none';
  eid('l-total').textContent='—';
  if(eid('scr-landing').classList.contains('hidden')){
    if(S.activeTab==='review')G_tab('play');
    eid('q-area').innerHTML=msg;
  }
}
function G_retryLang(){
  const id=S.lang,seq=++_langSwitchSeq;
  _showLanguageLoadingState();
  eid('q-area').textContent='Loading vocabulary…';
  Store.load(id,ok=>{
    if(!ok||id!==S.lang||seq!==_langSwitchSeq)return;
    updateLangBtn();updateCatBtn();updatePoolBtn();updateLandingStats();_syncRomajiBtn();
    if(eid('scr-landing').classList.contains('hidden')){G_tab('play');startSession(true);}
  });
}
function G_switchLang(id){
  SFX.click();
  if(id===S.lang){G_closeOv('ov-lang');if(Store.failed(id))G_retryLang();return;}

  window.WordSpotlight?.clear();
  const switchSeq=++_langSwitchSeq;
  cancelSessionBuild();
  _cancelQueuedTTS();
  TTS.stop();

  S._interstitialQ=null;TipShelf.close(false);
  S.lang=id;S.cats=new Set();S.catsCleared=false;S.pool='all';
  _resetWordBrowse();
  // Always use the new language's full default modes — prevents blank screen
  S.modes=[...LC[id].defaultModes];
  // Reset romaji to ON whenever switching to Japanese
  if(id==='japanese') S.romaji=true;
  // BUG-FIX: clear lesson state on lang switch to prevent _doStartSession guard blocking
  S.lessonGroup=null; S._viewingLessonMap=false; S._lessonAutoStart=false;S._atResults=false;
  S.queue=[];S.qi=0;S.q=null;S._introCard=null;S._cardFlow=null;
  G_closeOv('ov-lang');

  // Show loading indicator while vocab file fetches
  const area=eid('q-area');
  if(area) area.innerHTML='<div style="text-align:center;padding-top:60px;color:#A0A6BF;font-weight:700;font-size:1.1em;">Loading vocabulary… 📚</div>';

  updateLangBtn();
  _showLanguageLoadingState();
  buildModeBtns();buildLangGrid();
  _syncRomajiBtn();
  // BUG-FIX: updateLandingStats() was called here (before Store.load() callback),
  // so _langTotals[id] hadn't been set yet → showed 0 words on language switch.
  // Moved inside the onReady callback below so it always runs after _langTotals is set.

  // BUG-FIX (race condition): Store.load() is async — vocab file may not yet be parsed
  // when startSession() was called on the next line. Pass onReady callback so
  // startSession() only fires after the full vocab array is loaded and processed.
  Store.load(id, activated => {
    if(activated===false||switchSeq!==_langSwitchSeq||S.lang!==id)return;
    updateCatBtn();updatePoolBtn();
    updateLandingStats();
    G_tab('play');
    startSession(true);
  });
}
function _updateRevTopicBtn(){
  const btn=eid('rev-topic-btn');if(!btn)return;
  btn.className='btn-filter';
  if(S.revFilter==='new')             btn.classList.add('pool-new');
  else if(S.revFilter==='unfamiliar') btn.classList.add('pool-unfamiliar');
  else if(S.revFilter==='mastered')   btn.classList.add('pool-mastered');
  else if(S.revFilter==='favorite')   btn.classList.add('pool-favorite');
  else                                btn.classList.add('pool-all');
}
function G_revFilter(f){
  SFX.click();
  S.revFilter=f;
  qsa('.rev-tab').forEach(b=>b.classList.toggle('on',b.dataset.f===f));
  _updateRevTopicBtn();
  buildRevTopics();
  renderReview(f);
}
function G_toggleFav(btn){
  SFX.click();
  const {lang,id}=btn.dataset;
  const on=Prog.toggleFav(lang,id);
  btn.classList.toggle('on',on);
  btn.textContent=on?'❤️':'🤍';
  // If viewing the Favorites tab, drop the card immediately on un-favorite
  if(S.revFilter==='favorite'&&!on){buildRevTopics();renderReview('favorite');}
  // Keep word-count badges / topic sheet counts in sync if they're on screen
  if(typeof updatePoolBtn==='function') updatePoolBtn();
}
function G_setRevTopic(cat){
  SFX.click();
  S.revTopic=cat;
  const lbl=eid('rev-topic-label');

  if(lbl)lbl.textContent=cat==='all'?'📂 All topics':_catIcon(cat)+' '+cat;

  const btn=eid('rev-topic-btn');
  if(btn)btn.classList.toggle('active',cat!=='all');
  G_closeOv('ov-topic');
  _updateRevTopicBtn();
  buildRevTopics();
  renderReview(S.revFilter);
}
// Same stale-language race as renderReview() in engine_render.js — own counter so a
// newer call (new filter tap, new language) cleanly supersedes a pending retry.
let _revTopicsBuildSeq = 0;
function buildRevTopics(){
  const el=eid('rev-cat-list');if(!el)return;

  if(!Store.isLoadedFor(S.lang)){
    if(Store.failed(S.lang)){G_loadError(S.lang);return;}
    el.innerHTML='<div class="cat-item cat-all"><span class="cat-item-name">Loading…</span></div>';
    const seq=++_revTopicsBuildSeq;
    setTimeout(()=>{ if(seq===_revTopicsBuildSeq) buildRevTopics(); },50);
    return;
  }
  _revTopicsBuildSeq++; // invalidate any retry queued before this real build

  buildWordBrowseControls('review');
  const title=eid('rev-filter-title');
  if(title)title.textContent=S.lang==='english_ielts'?'Choose words':'Topics';
  // The only English source category is not a useful navigation choice.
  el.hidden=S.lang==='english_ielts'&&Store.getCats().length<=1;

  const cats=Store.getCats();
  const allWords=Store.getAll();

  // BUG-FIX: Store.count() returns current language's count but may be stale during
  // language switches. Use Prog.stats() total (derived from _langTotals) instead.
  const _st=Prog.stats(S.lang);
  const _total=_st.new+_st.unfamiliar+_st.mastered;
  const allItem=`<div class="cat-item cat-all${S.revTopic==='all'?' on':''}" onclick="G_setRevTopic('all')"><span class="cat-item-icon">📂</span><span class="cat-item-name">All topics</span><span class="cat-item-count">${_total} words</span></div>`;


  const catItems=cats.map(c=>{
    const count=allWords.filter(r=>r.category===c).length;
    return `<div class="cat-item${S.revTopic===c?' on':''}" onclick="G_setRevTopic('${c.replace(/'/g,"\\'")}')"><span class="cat-item-icon">${_catIcon(c)}</span><span class="cat-item-name">${c}</span><span class="cat-item-count">${count}</span></div>`;
  }).join('');
  el.innerHTML=allItem+catItems;
}
function G_openOv(id){
  SFX.click();
  if(id==='ov-settings'){const box=eid('xp-box');if(box)box.value='';}
  if(id==='ov-modes'){
    S._modeDraft=[...S.modes];buildModeBtns();_modesLabel();
    const label=eid('mode-title');
    if(label)label.textContent=S.lessonGroup===null?'🎮 Question Types':'Free Practice · Question Types';
  }
  if(id==='ov-topic'){beginWordBrowse('review');buildRevTopics();}
  if(id==='ov-cats'){
    beginWordBrowse('game');
    // Snapshot state so Done button can detect changes
    S._catsSnapshot={lang:S.lang,cats:new Set(S.cats),cleared:S.catsCleared,pool:S.pool};
    buildCatSheet();
    if(S.lessonGroup!==null&&eid('game-filter-title'))eid('game-filter-title').textContent='Free practice';
  }
  eid(id)?.classList.add('on');
  if((id==='ov-topic'||id==='ov-cats')&&S.lang==='english_ielts')eid(id)?.querySelector('.browse-dismiss')?.focus({preventScroll:true});
}
function G_closeOv(id){
  // NOTE: deliberately no SFX.click() here — several callers (G_switchLang,
  // G_doReset, G_setRevTopic) already play their own click before reaching this,
  // and two HTML buttons chain straight into G_openOv() which also plays one.
  // Adding a click here would double-fire in those cases. The genuinely silent
  // call sites (backdrop-tap-to-dismiss + standalone Close/Done/Cancel buttons)
  // get SFX.click() added at the call site in index.html instead — see there.
  if(id==='ov-modes')S._modeDraft=null;
  if(id==='ov-cats'){
    const snap=S._catsSnapshot;
    S._catsSnapshot=null;
    if(snap&&S.lang!=='english_ielts'&&snap.lang===S.lang&&_poolChanged(snap)){
      S.pool=snap.pool;S.cats=snap.cats;S.catsCleared=snap.cleared;updateCatBtn();
    }
  }
  eid(id)?.classList.remove('on');
  if(id==='ov-topic'||id==='ov-cats')endWordBrowse(id==='ov-topic'?'review':'game');
}
function G_exportProgress(){
  SFX.click();const code=Prog.exportCode();
  const box=eid('xp-box');if(box)box.value=code;
  if(navigator.clipboard&&code)
    navigator.clipboard.writeText(code).then(()=>toast('Copied! ✓')).catch(()=>toast('Select text and copy manually.'));
  else toast('Select all text above and copy.');
}
function G_importProgress(){
  SFX.click();const box=eid('xp-box');if(!box)return;
  const code=box.value.trim();
  if(!code){toast('Paste your code first.');return;}
  if(Prog.importCode(code)){
    toast(Prog.temporary()?'Imported for this session. Copy a backup before leaving.':'Imported! ✓');
    updateLandingStats();
    if(S.activeTab==='review'&&Store.isLoadedFor(S.lang))renderReview(S.revFilter);
  }
  else toast('Invalid code.');
}
function G_speakNow(){
  SFX.click(true);const q=S.q;
  if(q?.ark&&q.mode==='reading'){
    _cancelQueuedTTS();TTS.say(q.speech[q.answer],LC[S.lang].ttsLang,0.9);return;
  }
  if(!q||!q.tts)return;
  // IELTS counts a pre-answer replay as assistance. In the other courses
  // hearing the whole example is a normal part of the exercise.
  if(S.lang==='english_ielts'&&q.mode==='blank'&&S.phase==='waiting')q._assisted=true;
  _cancelQueuedTTS(); // a manual tap must not be interrupted by an older auto-play timer
  if(q.mode.startsWith('listening')&&S.phase==='waiting'){
    _playListening(q);return;
  }
  _speakQuestion(q,q.tts,.9);
}
let _listeningRequest=null;
function _cancelListening(){
  if(_listeningRequest)clearTimeout(_listeningRequest.timer);
  _listeningRequest=null;
}
function _playListening(q){
  if(!q||S.q!==q||!q.mode.startsWith('listening')||S.phase!=='waiting'||S._introCard||S.activeTab==='review')return;
  _cancelListening();
  const request=_listeningRequest={q};
  const done=ok=>{
    if(request!==_listeningRequest)return;
    _cancelListening();
    if(S.q!==q||S.phase!=='waiting'||S._introCard||S.activeTab==='review'||S._viewingLessonMap||S.lang!==q.lang)return;
    if(ok){
      q._heard=true;
      G_unlockListenMC();
      const hint=eid('btn-hint');if(hint)hint.disabled=false;
      return;
    }
    // Replay failure must not replace a question that was heard successfully.
    if(q._heard){toast('Audio unavailable.');return;}
    if(q.ark){Ark39.audioFailed();return;}
    const record=Store.getById(S.lang,q.wordId);
    if(!record)return;
    const pool=Store.getAll(),lc=getLc();
    const replacement=canBlank(record,lc)?genBlank(record,pool,lc):genDefinition(record,pool,lc);
    // Keep skip / hint / grading history and queue identity. A supported fallback
    // is ordinary practice and cannot count as independent English listening.
    Object.assign(q,replacement,{_audioFallback:true});
    renderQ(q);
    toast('Audio unavailable. Try a text question.',3500);
  };
  request.timer=setTimeout(()=>{
    if(_listeningRequest!==request)return;
    TTS.stop();
    done(false);
  },15000);
  try{_sayLearning(Store.getById(S.lang,q.wordId),q.tts,LC[S.lang].ttsLang,0.85,false,done);}
  catch(e){done(false);}
}

function G_unlockListenMC(){
  // BUG FIX (mc-locked bypass): buttons were rendered with disabled=true to block G_onMC.
  // Must remove both the CSS class AND the disabled attribute to make them interactive.
  qsa('.mc-locked').forEach(b=>{
    b.classList.remove('mc-locked');
    b.disabled=false;
  });
  const hint=eid('listen-word-hint');
  if(hint)hint.textContent='Pick the word you heard';
}
function G_toggleRomaji(){
  SFX.click();
  if(S.lang==='hebrew'){
    S.heLatin=S.heLatin===false;
    _syncRomajiBtn();
    window.WordSpotlight?.syncRomaji();
    return;
  }
  S.romaji=!S.romaji;
  window.WordSpotlight?.syncRomaji();
  _syncRomajiBtn();
  // Update in-place without re-rendering — avoids jump
  const introRomaji=document.querySelector('.intro-romaji');
  if(introRomaji) introRomaji.style.display=S.romaji?'':'none';
  const pronEl=document.querySelector('.wc-pron');
  if(pronEl) pronEl.style.display=S.romaji?'':'none';
  // Toggle romaji labels on kana spelling tiles (bank) and filled slots
  const disp=S.romaji?'':'none';
  for(const cls of ['.ic-translit','.rtip-pron']){
    qsa(cls).forEach(el=>{if(el.getAttribute('lang')==='ja-Latn')el.hidden=!S.romaji;});
  }
  qsa('.r-hint.jp-roman').forEach(el=>el.style.display=disp);
  qsa('.ct-tile-label').forEach(el=>el.style.display=disp);
  qsa('.ct-slot-rom').forEach(el=>el.style.display=disp);
}
function G_playSentTts(btn){SFX.click(true);_cancelQueuedTTS();TTS.say(btn.dataset.tts,btn.dataset.lang,0.85);}
function G_toggleSent(btn){
  SFX.click();
  const body=btn.nextElementSibling;
  const open=btn.getAttribute('aria-expanded')==='true';
  btn.setAttribute('aria-expanded',String(!open));
  body.classList.toggle('open',!open);
  btn.textContent=open?'📖 Example':'📖 Hide';
}
function G_doReset(){SFX.click();Prog.reset();S.lastSessionWords=new Set();S._roundWords=new Set();S.introSeen=new Set();S.lessonGroup=null;S._viewingLessonMap=false;S._lessonAutoStart=false;S._atResults=false;G_closeOv('ov-reset');updateLandingStats();startSession();toast(Prog.temporary()?'Reset for this session only. Storage unavailable.':'Progress reset.');}



/* ─── INTERSTITIAL ACTIONS ───────────────────────────────── */
function G_continueFromInterstitial(){
  const q=S.q;
  if(S.activeTab!=='play'||!eid('q-area').querySelector('.interstitial-card'))return;
  // BUG-FIX (Aug 19 2026, per Noah): loadQ() (engine_session.js) returns early, BEFORE
  // its own renderQ()/TTS.say(), whenever an interstitial card is due — deferring both
  // to this "Continue" tap. This function was only ever doing the renderQ() half; the
  // matching listening-mode guaranteed auto-play was never called at all. Every single
  // listening question immediately following an interstitial (tip/idiom card or
  // encouragement card, every 5 questions) was 100% silent, not an occasional race —
  // almost certainly the single biggest contributor to "especially after ... idiom card".
  const _willAutoplay=!!(q&&(q.tts||q.ark));
  SFX.click(_willAutoplay); // skipBonus: same <audio>-collision fix as G_next()/G_skip()
  _cancelQueuedTTS();       // BUG-FIX: if tapped inside the 550ms auto-pronounce delay,
  TTS.stop();               // the pending timer would otherwise fire late and speak the
                             // old idiom over the next (already-rendered) question.
  // Re-establish both iOS audio paths from this real tap. Do not await it: the question
  // renders immediately, and TTS preloads/retains the newest requested word until the
  // short readiness barrier is genuinely settled.
  try{void TTS.unlock(LC[S.lang].ttsLang);}catch(e){}
  // Restore bot-bar and game-strip, then render the queued question
  const bb=eid('bot-bar'); if(bb) bb.style.display='flex';
  const strip=eid('game-strip');
  if(strip&&S.goal>0) strip.style.display='flex';
  _updateGameStrip();
  if(S._interstitialQ===q&&q){
    S._interstitialQ=null;
    _enterQuestion(q);
  }else if(q)renderQ(q);

}

/* ─── LESSON MAP ACTIONS ─────────────────────────────────── */
function G_openLessonMap(){
  window.WordSpotlight?.clear();
  if(!Store.isLoadedFor(S.lang))return;
  _cancelQueuedTTS();TTS.stop();
  SFX.click();
  cancelSessionBuild(); // A queued ready screen must not overwrite the map.
  S._viewingLessonMap=true;
  S._atResults=false;S._lessonAutoStart=false;S._interstitialQ=null;S.q=null;S._introCard=null;S._cardFlow=null;
  const strip=eid('game-strip'); if(strip) strip.style.display='none';
  _syncTabChrome();
  if(typeof updateLessonMapHeader==='function') updateLessonMapHeader();
  buildLessonMap();
}
function G_closeLessonMap(){
  SFX.click();
  S.lessonGroup=null;S._lessonAutoStart=false;
  S._viewingLessonMap=false; // BUG-FIX: must clear BEFORE startSession or guard blocks it
  _syncTabChrome();
  updateCatBtn();
  startSession();
}
function G_startLesson(groupNum){
  if(!Store.isLoadedFor(S.lang))return;
  S.q=null;S._introCard=null;S._cardFlow=null;
  SFX.click();
  S.lessonGroup=groupNum;
  if(S._viewingLessonMap)S._mapPosition={lang:S.lang,y:eid('q-area')?.querySelector('.lm-wrap')?.scrollTop||0,group:groupNum};
  S._viewingLessonMap=false; // BUG-FIX: clear map view flag before startSession fires
  // Lessons use their own pool and modes. Free practice keeps its settings.
  S._atResults=false;
  S.goal=0; S.score={ok:0,no:0};
  S._lessonAutoStart=true;
  // G_tab() intentionally stops old audio, so it MUST run before unlock(). The previous
  // order started the iOS unlock and immediately cancelled it with G_tab()->TTS.stop().
  G_tab('play');
  updateCatBtn();
  try{void TTS.unlock(LC[S.lang].ttsLang);}catch(e){}
  startSession(true);
}
function buildLessonMap(){
  const area=eid('q-area'); if(!area)return;
  const groups=Store.getGroups(S.lang);
  const done=groups.filter(g=>g.done).length;
  const total=groups.length;
  const pct=total?Math.round(done/total*100):0;

  if(!groups.length){
    area.innerHTML='<div style="text-align:center;padding:40px;color:var(--ink3);">Loading…</div>';
    return;
  }

  const offsets=[16,36,56,72,56,36,16,8];
  const dotRows=groups.map((g,i)=>{
    const off=offsets[i%offsets.length];
    const statusCls=g.done?'lg-done':g.inProgress?'lg-active':'lg-available';
    const lbl=g.done?'✓':String(g.group);
    const pct2=g.total?Math.round(g.mastered/g.total*100):0;
    const ring=g.inProgress
      ?`<svg class="lg-ring" viewBox="0 0 44 44"><circle cx="22" cy="22" r="19" stroke-dasharray="${Math.round(pct2*1.195)} 120"/></svg>`:'';
    const connector=i<groups.length-1
      ?`<div class="lg-connector${g.done?' lg-conn-done':''}" style="margin-left:${off+20}px"></div>`:'';
    return `<button type="button" class="lg-row" data-lesson="${g.group}" style="padding-left:${off}px"
      aria-label="Lesson ${g.group}, ${g.mastered} of ${g.total} mastered" onclick="G_startLesson(${g.group})">
      <span class="lg-dot ${statusCls}" aria-hidden="true">${lbl}${ring}</span>
      <span class="lg-label">Lesson ${g.group}<span class="lg-sub">${g.mastered}/${g.total}</span></span>
    </button>${connector}`;
  }).join('');

  area.innerHTML=`<div class="lm-wrap">
    <div class="lm-topbar">
      <button class="lm-back-btn" onclick="G_closeLessonMap()">← Back</button>
      <div class="lm-prog-label">${done} / ${total} complete</div>
    </div>
    <div class="prog-track" style="margin:0 16px 16px"><div class="prog-fill" style="width:${pct}%"></div></div>
    <div class="lesson-map-list">${dotRows}</div>
  </div>`;
  const last=S._mapPosition;
  area.scrollTop=0;
  const panel=area.querySelector('.lm-wrap');
  if(panel&&last?.lang===S.lang)panel.scrollTop=last.y;
}

/* ─── BOOT ────────────────────────────────────────────────── */
// BUG-FIX #122 (iOS AudioContext suspension): iOS Safari suspends AudioContext when
// the user backgrounds the app. visibilitychange/pageshow/focus fire on return.
// resumeCtx() un-suspends the AudioContext; resetIfStuck() clears any stuck isPlaying flag.
(function(){
  function _onFg(){
    try{SFX.resumeCtx();}catch{}
    setTimeout(()=>{try{TTS.resetIfStuck();}catch{}},300);
  }
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)_onFg();});
  window.addEventListener('pageshow',e=>{if(e.persisted)_onFg();}); // bfcache restore
  window.addEventListener('focus',_onFg); // desktop tab focus
})();

document.addEventListener('DOMContentLoaded',()=>{
  initWordBrowse();
  console.log('game.js loaded: VocabGame Engine v5 - intro+hint');
  Prog.load();
  S.lastSessionWords = Prog.loadLastSession(); // BUG-6 FIX: restore SRS spacing after reload
  const lc=LC[S.lang];
  S.modes=[...lc.defaultModes];
  buildLandingLangs();buildLangGrid();buildModeBtns();
  _showLanguageLoadingState();
  const initialSwitch=_langSwitchSeq;
  Store.load(S.lang, ok => {
    if(!ok||initialSwitch!==_langSwitchSeq)return;
    updateLangBtn();updateCatBtn();updatePoolBtn();_updateFilterBtn();updateLandingStats();
    _syncRomajiBtn();
  });
  eid('btn-go').onclick=()=>{
    if(!Store.isLoadedFor(S.lang))return;
    SFX.click();
    eid('scr-landing').classList.add('hidden');
    eid('scr-game').classList.remove('hidden');
    // FIX (Aug 2026, standalone-PWA bottom gap): re-run the same viewport
    // recalc used at cold launch (see index.html) now that #scr-game is the
    // element actually visible — it wasn't on screen yet when the cold-launch
    // one ran.
    if(window.isStandalonePWA && window.forceViewportRecalc){
      window.forceViewportRecalc();
    }
    // BUG-FIX (stale tab across language switch): if the user left off on the Review
    // tab for a previous language, G_goHome() never resets tab state, so re-entering
    // via btn-go would show review's leftover DOM/CSS state for the OLD language until
    // the user manually clicked a tab. Starting a session should always land on Play.
    G_tab('play');
    startSession(true);
  };
});
