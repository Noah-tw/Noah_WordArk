/* Spoken prompts and reading labels are independent of example playback.
   The learning records remain immutable, including their noSolo restrictions. */
const ArkPron = (() => {
  const esc=t=>WordCatalog.html(String(t||''));
  // Bound endings and open slots have no reliable isolated audio. In those
  // cases use a short, explicitly displayed application, never a whole slide.
  const samples={
    he_0023:'מים ואוכל',he_0101:'בתיק שלך',he_0376:'למרות שאני',he_1137:'חוץ מזה',
    de_0832:'der nächste Geldautomat',fr_0083:'je devrais',es_0083:'debería',it_0083:'dovrei',
    fi_0067:'vähimmäismäärä',fi_0082:'toimistosta',fi_0100:'asemalle',fi_0101:'laukussasi',
    fi_0102:'supermarketissa',fi_0103:'huoneeseen',fi_0186:'sängyllä',fi_0248:'kuppinsa',
    fi_0416:'takkinsa',fi_0418:'taksimme',fi_0419:'heidän nimiään',fi_0425:'ottaa laukusta',
    fi_0535:'laskusta',fi_0564:'perusvaiheet',fi_0636:'sinulle',fi_0659:'aamusta asti',
    fi_1135:'minäkin',fi_1142:'lisälaukku',fi_1500:'asuin ennen',fi_1569:'sähkökitara',fi_1667:'vastaanottohan',
    fr_0043:'ce billet-là',fr_0045:'ces deux places-là',fr_0491:'faillir tomber',fr_1500:'avant, j’habitais',
    es_1500:'antes vivía',it_1500:'prima abitavo',
    de_0067:'Mindestanzahl',de_0313:'Lieblingsessen',de_0434:'der Akku ist leer',
    de_0500:'letzte',de_0619:'seiner',de_1500:'früher wohnte ich hier',de_1569:'E-Gitarre',de_2406:'Hauptgrund',
    he_0045:'המושבים שם',he_0082:'מהמשרד',he_0100:'לתחנה',he_0102:'בסופרמרקט',
    he_0251:'להתחכך ברגל',he_0309:'יש לי',he_0366:'יותר מהמסלול השני',he_0556:'אכפת לי',
    he_0573:'לטפל בזה',he_0601:'לעמוד בכאב',he_0603:'מגרד לי',he_0675:'למקרה שיירד גשם',
    he_0774:'עשוי מעץ',he_1093:'כדי שאוכל',he_1138:'בנוסף למים',he_1180:'עד שאתקשר',
    he_1259:'להכפיל בשתיים',he_1499:'מוכן לחלוק',he_1500:'פעם גרתי',he_1501:'רגיל למקום',
    he_1550:'כבר השתמשו בכרטיס',he_1563:'מכור למשחק',he_1649:'אלרגי לשרימפס',
    he_2347:'להאיץ בי',he_2352:'לשלוט בכעס',he_2369:'לתת לי',he_2487:'להפוך לחברים',
    ja_0308:'座り心地が悪い',ja_0416:'兄の',ja_0417:'あの子の',ja_0619:'彼の',ja_0491:'もう少しで転ぶところだった',
    ja_0493:'まだできていない',ja_0618:'お隣さんの',ja_0620:'彼女の',ja_0912:'もう少し速く',ja_1500:'前は住んでた'
  };
  const jpSample={
    '0308':'すわりごこちがわるい','0416':'あにの','0417':'あのこの','0619':'かれの','0491':'もうすこしでころぶところだった',
    '0493':'まだできていない','0618':'おとなりさんの','0620':'かのじょの','0912':'もうすこしはやく','1500':'まえはすんでた'
  };
  // Display readings for grammatical templates. Punctuation is a slot, not
  // an instruction to read the name of a grammatical category out loud.
  const template={
    '0308':'〜ごこちがわるい','0416':'かぞくのよびな＋の','0435':'～がきれる','0486':'わたしの（もの）',
    '0491':'もうすこしで ＋ どうし ＋ ところだった','0493':'まだ ＋ ひてい',
    '0558':'～のほうがすき','0559':'～てもかまわない','0618':'しょゆうしゃ＋の',
    '0620':'しょゆうしゃ＋の','0645':'なにも～ない','0658':'～のあと','0912':'はやく＋ひかくのひょうげん',
    '1007':'だれも…ない','1243':'けっして～ない','1497':'ひょっとして～もってる',
    '1500':'まえは～た','1738':'ぜんぜん～ない','1999':'せんたくきに … いれる','2752':'むりやり～させる'
  };
  function apply(v){
    const k=v.ark.id,ja=v.lang==='japanese';
    if(v.lang==='hebrew'&&!v.romaji){
      const pair=window.ArkHebrewLatin?.[k];
      if(pair&&pair[0]===v.word)v.romaji=pair[1];
    }
    if(ja&&!v.reading&&template[k])v.reading=template[k];
    if(ja&&!v.romaji)v.romaji=roman(v.reading||v.word,k);
    if(samples[v.id]){
      v.saySample=samples[v.id];
      v.voice=ja?jpSample[k]:v.saySample;
    }else if(v.ark.noSolo&&(v.voice===v.sentence1||v.voice===v.sentence1_reading)&&v.voice!==v.word){
      const value=ja?v.reading||v.word:v.word;
      v.voice=value.replace(/^\s*[～〜…]|[～〜…]\s*$/gu,'').replace(/\s*(?:…|\.{3}|[～〜])\s*/gu,ja?'、':', ')
        .replace(/[（）]/g,'').replace(/\s*[+＋]\s*/g,' ').replace(/\s+/g,' ').replace(/,\s*\?$/,'?').trim();
    }
    if(v.id==='fr_0532')v.voice='je peux ?';
    if(v.id==='ja_2369')v.voice='させてくれる';
  }
  // Break only at approved boundaries. A ruby base and its reading always travel together.
  function layout(text,html,cls='jp-unit'){
    if(!text)return html;
    const marks=window.ArkJapaneseBreaks?.[text];
    if(!Array.isArray(marks)||!marks.length)return html;
    const runs=html.match(/<ruby>[^<>]*<rt>[^<>]*<\/rt><\/ruby>|<wbr>|&(?:[a-z]+|#\d+);|[^<&]/gu);
    if(!runs||runs.join('')!==html)return html;
    let n=0,part='',out='';
    const wrap=s=>'<span class="'+cls+'">'+s+'</span>';
    for(const run of runs){
      if(run==='<wbr>')continue;
      if(part&&marks.includes(n)){out+=wrap(part);part=''}
      part+=run;
      n+=run.startsWith('<ruby>')?run.indexOf('<rt>')-6:run[0]==='&'?1:run.length;
    }
    return out&&part&&n===text.length?out+wrap(part):html;
  }
  function label(text,reading){return layout(text,ruby(text,reading))}
  function sample(r){
    if(!r?.saySample)return '';
    const jp=r.lang==='japanese',v=r.saySample;
    const form=jp?label(v,r.voice):esc(v);
    const lang=jp?'ja':LC[r.lang]?.ttsLang||'';
    return '<span class="word-audio-example" dir="ltr"><span lang="en">e.g.</span> <bdi dir="auto" lang="'+esc(lang)+'">'+form+'</bdi></span>';
  }

  // The ten original hand-written romanizations take precedence. Other
  // readings use the game's kana map with the same ou/uu notation.
  function roman(reading,id){
    const fixed=romanPhrases[id];
    if(fixed)return fixed;
    let result='';
    const kana=[...reading];
    for(let i=0;i<kana.length;i++){
      const ch=kana[i],next=kana[i+1]||'';
      if(/[〜～…＋（）\s]/u.test(ch)){result+=ch;continue;}
      if(ch==='ー'){result+=result.slice(-1);continue;}
      if(ch==='っ'||ch==='ッ'){
        const consonant=KANA_ROM[next]||'';
        result+=consonant.startsWith('ch')?'t':consonant.slice(0,1);continue;
      }
      if(ch==='を'){result+=' o ';continue;}
      if(ch==='ん'||ch==='ン'){
        result+=/^[aiueoy]/.test(KANA_ROM[next]||'')?"n'":'n';continue;
      }
      const two=next&&KANA_ROM[ch+next];
      if(two){result+=two;i++;continue;}
      if(!KANA_ROM[ch])return '';
      result+=KANA_ROM[ch];
    }
    return result.trim();
  }
  const romanPhrases={
    '0016':'onamae wa nan desu ka','0083':'～ta hou ga ii','0107':'konbanwa',
    '0169':'ichinichi ni sankai','0307':'chikara ga hairanai','0308':'〜gokochi ga warui',
    '0369':'dondon joutatsu suru','0378':'ima nanji desu ka','0379':'sanji desu','0380':'juuichiji han desu',
    '0381':'dono kurai kakarimasu ka','0416':'kazoku no yobina ＋ no','0435':'～ga kireru',
    '0442':'setsuzoku ga kireru','0475':'shinshukusei ga aru','0485':'anata no (mono)','0486':'watashi no (mono)',
    '0491':'mou sukoshi de ＋ doushi ＋ tokoro datta','0531':'～nai to ikenai','0532':'～te mo ii desu ka',
    '0545':'～te miru','0558':'～no hou ga suki','0559':'～te mo kamawanai',
    '0636':'～no tame ni','0645':'nani mo ～ nai','0658':'～no ato','0710':'～te moraemasu ka',
    '0774':'～de dekite iru','0880':'juunigatsu nijuugonichi','0882':'ichigatsu tsuitachi',
    '0912':'hayaku ＋ hikaku no hyougen','0962':'～ta bakari','0997':'toorigakari no hito',
    '1007':'dare mo … nai','1029':'～de ii','1037':'～to ii','1093':'～you ni',
    '1097':'～dake ja nakute … mo','1101':'～ta koto ga aru','1186':'～ni yoru',
    '1248':'fudan wa','1249':'dono kurai no kankaku','1250':'kamisama no shukufuku ga arimasu you ni',
    '1322':'ima de wa','1325':'karai mono ga nigate','1399':'suwarigokochi ga ii','1456':'jitsu wa',
    '1495':'～tsumori wa nakatta','1496':'doushite mo ～te shimau','1497':'hyottoshite ～ motteru',
    '1499':'～te mo ii','1500':'mae wa ～ta','1519':'jibun ga hazukashii','1598':'ichinichi yasumi o toru',
    '1664':'～te mo','1680':'miken ni shiwa o yoseru','1687':'nodo ni tsumaraseru',
    '1706':'nakama hazure ni suru','1709':'ima jikan aru','1766':'donna ni … te mo',
    '1999':'sentakuki ni … ireru','2109':'katamichi no koukuuken','2110':'oufuku no koukuuken',
    '2237':'otanjoubi omedetou','2305':'shikkari kotei sarete iru','2330':'shiharai kigen o sugite iru',
    '2369':'～(sa)sete kureru','2383':'doriru de ana o akeru','2535':'tenimotsu uketorijo',
    '2546':'aisu kuriimu disshaa','2696':'shikichi no kyoukai','2752':'muriyari ～ saseru','2788':'～no mono'
  };
  const kanji=/[一-龯々0-9０-９]/;
  // Inflected forms come from fixed, per-record spans in the shipped deck.
  // An unseen spelling never inherits an unrelated dictionary pronunciation.
  function answer(row,form){
    if(!kanji.test(form))return '';
    if(form===row.word)return row.reading||'';
    return window.ArkFormKana?.[row.ark.id]?.[form]||'';
  }
  // Align literal kana on both sides of each kanji run. Fall back to a single
  // unit for fused or ambiguous readings instead of splitting inside a mora.
  const hira=s=>s.replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
  function ruby(text,reading){
    if(!text||!reading||!kanji.test(text)||text===reading)return esc(text);
    const rt=(w,r)=>'<ruby>'+esc(w)+'<rt>'+esc(r)+'</rt></ruby>';
    // Display punctuation absent from the phonetic form, without forcing
    // the entire headword into a single unbreakable ruby run.
    const punct=/[、。！？?!]/;
    const pieces={
      '今、時間ある？':['今','いま','、',null,'時間','じかん','ある？',null],
      '公共料金の請求書':['公共','こうきょう','料金','りょうきん','の',null,'請求書','せいきゅうしょ'],
      '神様の祝福がありますように。':['神様','かみさま','の',null,'祝福','しゅくふく','がありますように。',null],
      '12月25日':['12月','じゅうにがつ','25日','にじゅうごにち'],
      '1月1日':['1月','いちがつ','1日','ついたち']
    }[text];
    if(Array.isArray(pieces)){
      let result='',pron='';
      for(let i=0;i<pieces.length;i+=2){
        if(i&&pieces[i+1]&&pieces[i-1])result+='<wbr>';
        result+=pieces[i+1]?rt(pieces[i],pieces[i+1]):esc(pieces[i]);
        pron+=pieces[i+1]||pieces[i].replace(/[、。！？?!]/g,'');
      }
      if(pron===reading)return result;
    }
    if(punct.test(text)&&!punct.test(reading)){
      const parts=text.split(/([、。！？?!]+)/);
      const idx=parts.findIndex(x=>kanji.test(x));
      if(idx>=0&&!parts.slice(idx+1).some(x=>kanji.test(x))){
        const before=parts.slice(0,idx).join('').replace(/[、。！？?!]/g,'');
        const after=parts.slice(idx+1).join('').replace(/[、。！？?!]/g,'');
        if(reading.startsWith(before)&&reading.endsWith(after)){
          const read=reading.slice(before.length,reading.length-after.length);
          return parts.map((x,i)=>i===idx?ruby(x,read):esc(x)).join('');
        }
      }
    }
    const chunks=text.split(/([一-龯々0-9０-９]+)/);
    const literal=s=>hira(s).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
    const pattern=chunks.map((s,i)=>i%2?'(.+?)':literal(s)).join('');
    const s=hira(reading);
    const short=new RegExp('^'+pattern+'$').exec(s);
    if(!short||short[0]!==s)return rt(text,reading);
    const long=new RegExp('^'+pattern.split('(.+?)').join('(.+)')+'$').exec(s);
    if(!long||short.some((v,i)=>long[i]!==v))return rt(text,reading);
    return chunks.map((w,i)=>i%2?rt(w,short[(i+1)/2]):esc(w)).join('');
  }
  // An example has one source text, its own spoken form, and an optional
  // display layer. Never derive the audio or the accepted answer from HTML.
  function annotateExample(r,z){
    const id=r.ark.id+String(z.j),cuts=window.ArkPhraseCuts?.[id]||'';
    const encoded=window.ArkSentenceKana?.[id]||z.s;
    const spans=[],re=/\{([^{}|]+)\|([ぁ-ゖー]+)\}/g;
    let i=0,m,plain='';
    while((m=re.exec(encoded))){
      plain+=encoded.slice(i,m.index);
      const a=plain.length;
      plain+=m[1];
      spans.push([a,plain.length,'<ruby>'+esc(m[1])+'<rt>'+esc(m[2])+'</rt></ruby>']);
      i=re.lastIndex;
    }
    // Reject a stale mapping in its entirety if an example or its target changed.
    if(plain+encoded.slice(i)!==z.s||spans.some(([a,b])=>
      z.sp.some(([l,h])=>(a<l&&l<b)||(a<h&&h<b))))return;
    // Keep the original answer span. Only its presentation can wrap on a small screen.
    const narrow=[...(window.ArkNarrowCuts?.[id]||'')].map(c=>c.charCodeAt(0)-64);
    function range(start,end){
      if(!narrow.length||end-start<7)return plainRange(start,end);
      const divs=narrow.filter(x=>start+2<=x&&x<=end-2&&!spans.some(([a,b])=>a<x&&x<b));
      if(!divs.length)return plainRange(start,end);
      let result='',prev=start;
      for(const pos of [...divs,end]){
        result+='<span class="jp-unit">'+plainRange(prev,pos)+'</span>';prev=pos;
      }
      return result;
    }
    function plainRange(start,end){
      let p=start,html='';
      for(const [a,b,rt] of spans)if(a>=start&&b<=end){
        html+=esc(z.s.slice(p,a))+rt;p=b;
      }
      return html+esc(z.s.slice(p,end));
    }
    // Break hints must never split a reading or the highlighted answer.
    const stops=[...cuts].map(c=>c.charCodeAt(0)-64).filter(x=>x>0&&x<z.s.length&&
      !/^[。、，！？）」』々ぁぃぅぇぉっゃゅょァィゥェォッャュョー]/u.test(z.s.slice(x))&&
      !/[（「『]$/u.test(z.s.slice(0,x))&&
      !spans.some(([a,b])=>a<x&&x<b)&&!z.sp.some(([a,b])=>a<x&&x<b));
    function compose(gap){
      let p=0,html='',i=0,clause='';
      const grouped=stops.some(end=>/[。！？][　 ]*$/u.test(z.s.slice(0,end)));
      for(const end of [...stops,z.s.length]){
        // Group a long clause at its approved boundaries even where the
        // focus starts/ends. Keep one contiguous bold span per answer.
        let chunk='';
        const extras=narrow.filter(x=>p+2<=x&&x<=end-2&&
          !spans.some(([l,h])=>l<x&&x<h)&&!z.sp.some(([l,h])=>l<x&&x<h));
        for(const to of [...extras,end]){
          let piece='';
          while(i<z.sp.length&&z.sp[i][1]<=to){
            const [a,b]=z.sp[i++];
            piece+=range(p,a)+(gap?'___':'<b>'+range(a,b)+'</b>');
            p=b;
          }
          piece+=range(p,to);p=to;
          chunk+=extras.length?'<span class="jp-unit">'+piece+'</span>':piece;
        }
        clause+=stops.length?'<span class="jp-unit">'+chunk+'</span>':chunk;
        if(end===z.s.length||/[。！？][　 ]*$/u.test(z.s.slice(0,end))){
          html+=grouped?'<span class="jp-unit">'+clause+'</span>':clause;clause='';
        }
      }
      return html;
    }
    z.hl=compose(false);
    if(z.sp.length===1){
      z.rubyStem=compose(true);
      z.rubyAnswer=range(...z.sp[0]);
    }
  }
  // Older decks may have only the target reading. Keep that fallback separate.
  function example(row,z){
    if(!row||!z)return '';
    if(z.hl?.includes('<ruby>')||z.hl?.includes('jp-unit'))return z.hl.replace(/<\/?b>/g,'');
    const [a,b]=z.sp[0],pre=z.s.slice(0,a),post=z.s.slice(b);
    const read=answer(row,z.form);
    if(z.sp.length===1&&read){
      const token=ruby(z.form,read);
      if(z.tts===pre+read+post||z.tts===z.s||kanji.test(z.tts))
        return esc(pre)+token+esc(post);
    }
    if(!kanji.test(z.tts)&&z.tts!==z.s)return jpRuby(z.s,z.tts);
    return esc(z.s);
  }
  function cue(row,z){
    if(row.lang!=='japanese')return z.form;
    // Use the reading of the actual span, including inflection and homographs.
    const encoded=window.ArkSentenceKana?.[row.ark.id+String(z.j)];
    if(encoded&&z.rubyAnswer){
      const raw=z.rubyAnswer.replace(/<span class="jp-unit">|<\/span>/g,'').replace(/<ruby>[^<>]+<rt>([^<>]+)<\/rt><\/ruby>/gu,'$1');
      if(!/[&<>]/.test(raw))return raw;
    }
    return answer(row,z.form)||z.form;
  }
  return {apply,sample,ruby,answer,example,annotateExample,cue,layout,label};
})();


/* WordArk V39 • aligned mother-list decks. Public game ID and original slot are immutable. */
const Ark39=(()=>{
  const pick=a=>a[Math.floor(Math.random()*a.length)];
  const clean=v=>String(v||'').normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'');
  const esc=t=>WordCatalog.html(String(t||''));
  const same=(a,b)=>clean(a)===clean(b);
  function contains(a,b) {
    const words=v=>String(v||'').normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
    return (' '+words(a)+' ').includes(' '+words(b)+' ');
  }
  // Card-specific teaching notes are stored in the native tip field.
  function hydrate(r){
    const v={...r,word_raw:r.word,word:r.word.replace(/\|/g,' '),voice:r.ark.speak};
    ArkPron.apply(v);
    v.slides=r.ark.segments.map((sp,i)=>{
      const k='sentence'+(i+1),s=r[k],en=r[k+'_en'],tts=r[k+'_reading']||s;
      let html='',p=0;
      for(const [a,b] of sp){
        if(!(p<=a&&a<b&&b<=s.length))throw Error('Invalid span in '+r.id);
        html+=esc(s.slice(p,a))+'<b>'+esc(s.slice(a,b))+'</b>';p=b;
      }
      const [a,b]=sp[0];
      const slide={s,en,tts,hl:html+esc(s.slice(p)),j:i+1,sp,form:s.slice(a,b),stem:s.slice(0,a)+'___'+s.slice(b)};
      if(r.id.startsWith('ja_'))ArkPron.annotateExample(r,slide);
      return slide;
    });
    // The authored slides remain available for cards, examples and cloze.
    // Only the two sentence reconstruction modes share the short sentence pool.
    if(r.ark.tiles.length){
      const tiles=r.ark.tiles.filter(j=>isShort(v,v.slides[j-1]));
      const modes=tiles.length?r.ark.modes:r.ark.modes.filter(m=>m!=='sentenceTiles');
      v.ark={...r.ark,tiles,modes};
    }
    v.studyNote=null;
    v._blankSlots=r.ark.cloze.map(j=>{const z=v.slides[j-1];return {sent:z.s,sentEn:z.en,sentReading:z.tts,form:z.form};});
    v._blankReachable=!!v._blankSlots.length;
    v.key=clean(v.word);v.enKey=clean(r.meaning);v.sayKey=clean(v.voice);
    // Keep the original English key for option conflicts and tile translations.
    if(r.sense)v.meaning=r.meaning+' ('+r.sense+')';
    v._search=[v.word,v.reading,v.romaji,v.meaning,r.zh,...r.forms].map(searchKey).join(' ');
    return v;
  }
  function annotate(rows){
    const mm=new Map();
    for(const r of rows)mm.set(r.sayKey,(mm.get(r.sayKey)||0)+1);
    const meanings=new Map();
    for(const r of rows){
      let set=meanings.get(r.key);
      if(!set)meanings.set(r.key,set=new Set());
      set.add(r.enKey);
    }
    for(const r of rows){
      r.needSense=!!r.ark.multi||mm.get(r.sayKey)>1;
      r.knownMeanings=meanings.get(r.key);
    }
  }
  // Preserve kana voicing and allow both Japanese syllabaries in Review.
  function searchKey(s){
    return String(s||'').normalize('NFKD').toLowerCase().replace(/[ァ-ヶ]/gu,c=>String.fromCharCode(c.charCodeAt(0)-96))
      .replace(/[^\p{L}\p{N}\u3099\u309a]+/gu,'').normalize('NFC');
  }
  const search=(r,q)=>!q?.trim()||(/^\d{4}$/.test(q.trim())?r.ark.id===q.trim():r._search.includes(searchKey(q)));
  const label=r=>r.lang==='japanese'?ArkPron.label(r.word,r.reading):esc(r.word);
  const gloss=r=>r.meaning;
  const grammarHints={
  "finnish": {
    "on": "is / has",
    "en": "I … not",
    "että": "that (clause)",
    "kun": "when / as",
    "tämän": "this",
    "minulle": "to me",
    "olen": "I am / have",
    "älä": "don’t",
    "ovat": "are / have",
    "tätä": "this",
    "minulla": "I have / on me",
    "mikä": "what / which",
    "minua": "me",
    "se": "it / that",
    "sinulla": "you have / on you",
    "kuinka": "how",
    "mistä": "from where / what",
    "mihin": "where to / what",
    "tarvitsen": "I need",
    "oletko": "are you / have you",
    "ollut": "been",
    "ensin": "first",
    "sinua": "you",
    "olet": "you are / have",
    "oli": "was"
  },
  "german": {
    "ich": "I",
    "habe": "have",
    "hat": "has",
    "nicht": "not",
    "es": "it",
    "mir": "me (dative)",
    "kann": "can",
    "eine": "a / one",
    "hast": "you have",
    "meine": "my / I mean",
    "einen": "a / one",
    "kannst": "you can",
    "war": "was",
    "von": "of / from",
    "bin": "am (also auxiliary)",
    "haben": "have",
    "dass": "that (clause)",
    "mit": "with",
    "wir": "we",
    "dir": "you (dative)",
    "im": "in + dem",
    "muss": "must",
    "du": "you",
    "deine": "your",
    "man": "one / people",
    "zum": "zu + dem",
    "hab": "have (informal)",
    "auch": "also",
    "für": "for",
    "viel": "much / a lot"
  },
  "french": {
    "a": "has",
    "j’ai": "I have",
    "ce": "this / that",
    "cette": "this / that",
    "une": "a / one",
    "peux": "can",
    "c’est": "it is / that is",
    "je": "I",
    "au": "à + le",
    "as": "you have",
    "ma": "my",
    "sont": "are",
    "peut": "can",
    "qui": "who / which",
    "avant": "before",
    "pour": "for / to",
    "mes": "my",
    "moi": "me",
    "tu": "you",
    "peu": "little / few",
    "quelle": "what / which",
    "était": "was",
    "ta": "your",
    "aussi": "also / as",
    "veux": "want",
    "quel": "what / which",
    "vais": "I go / am going",
    "cet": "this / that",
    "m’a": "me + has"
  },
  "spanish": {
    "el": "the",
    "esta": "this",
    "una": "a / one",
    "está": "is (estar)",
    "al": "a + el",
    "del": "de + el",
    "es": "is (ser)",
    "tengo": "I have",
    "puedes": "you can",
    "con": "with",
    "antes": "before",
    "cuando": "when",
    "qué": "what / how",
    "esa": "that",
    "ha": "has",
    "para": "for / to",
    "estoy": "I am",
    "tiene": "has",
    "puede": "can",
    "podemos": "we can",
    "tienes": "you have",
    "necesito": "I need",
    "después": "after / later",
    "estas": "these",
    "otra": "another / other",
    "voy": "I go / am going",
    "he": "I have",
    "mis": "my",
    "quiero": "I want / love",
    "también": "also",
    "están": "are"
  },
  "italian": {
    "il": "the",
    "ho": "I have",
    "è": "is",
    "non": "not",
    "sono": "I am / they are",
    "una": "a / one",
    "questa": "this",
    "ha": "has",
    "i": "the (plural)",
    "hai": "you have",
    "al": "a + il",
    "per": "for / to",
    "del": "di + il",
    "mia": "my / mine",
    "della": "di + la",
    "alla": "a + la",
    "puoi": "you can",
    "sul": "su + il",
    "nel": "in + il",
    "nella": "in + la",
    "po’": "a little",
    "abbiamo": "we have",
    "devo": "I must",
    "era": "was",
    "quella": "that",
    "con": "with",
    "sulla": "su + la",
    "possiamo": "we can",
    "anche": "also / even",
    "tua": "your / yours",
    "hanno": "they have",
    "siamo": "we are",
    "queste": "these",
    "dal": "da + il",
    "può": "can"
  }
};
  function tileHints(r,z,tokens){
    // As in genSentenceTiles, word_map wins over the shared vocabulary.
    // Only allocate the per-question overlay when queuing a full lesson.
    const hints=Object.create(null);
    // A homograph elsewhere in the deck is not a translation of this occurrence.
    const english=' '+z.en.toLowerCase().replace(/[^a-z0-9’']+/g,' ').trim()+' ';
    const contextGloss=key=>{
      const raw=Store.tileTransBase[key];
      if(typeof raw!=='string')return '';
      const meaning=raw.replace(/ [(][^()]+[)]$/,'').trim();
      if(!/^[a-zA-Z0-9’' -]+$/.test(meaning))return '';
      const token=meaning.toLowerCase().replace(/[^a-z0-9’']+/g,' ').trim();
      return token&&english.includes(' '+token+' ')?meaning:'';
    };
    const set=(word,meaning)=>{
      if(!word||!meaning)return;
      const raw=word.replace(/\|/g,' ');
      for(const key of [raw,raw.replace(/^[¿¡.,!?;:«»"()]+|[.,!?;:«»"()]+$/g,'')]){
        if(key){hints[key]=meaning;hints[key.toLowerCase()]=meaning;}
      }
    };
    if(z.sp.length===1){
      const [a,b]=z.sp[0];
      if((!a||/\s/.test(z.s[a-1]))&&(b===z.s.length||/[\s.,!?;:«»"()]/.test(z.s[b])))set(z.form,r.sense?r.meaning.slice(0,-r.sense.length-3):r.meaning);
    }
    Object.entries(r.word_map||{}).forEach(([w,m])=>set(w,m));
    // The lesson may teach a suffix (e.g. -ssa), but the learner taps
    // the complete word (laukussasi). Resolve labels before shuffling.
    // An index alone must never transfer a label to a newly edited word.
    const notes=window.VOCAB_INDEX?.[r.lang]?.tileNotes?.[r.ark.id+z.j];
    const labels=new Array(tokens.length).fill(null);
    if(notes){
      for(const [n,surface,text] of notes){
        if(tokens[n]!==surface||!text)continue;
        labels[n]=text;
      }
    }
    // Keep tileTrans available to older clients for unique word forms.
    // Capture each position first, including two identical words with
    // different grammatical functions.
    const answerHints=tokens.map((w,i)=>{
      if(labels[i])return labels[i];
      const end=w.replace(/[¿¡.,!?;:«»"()]+$/,'');
      const base=end.replace(/^[¿¡.,!?;:«»"()]+/,'');
      for(const key of [w,end,base,w.toLowerCase(),end.toLowerCase(),base.toLowerCase()]){
        if(typeof hints[key]==='string'&&hints[key])return hints[key];
      }
      const lower=base.toLowerCase();
      const grammar=grammarHints[r.lang];
      if(grammar&&Object.hasOwn(grammar,lower))return grammar[lower];
      if(r.lang==='german' && /^(der|die|das|den|dem|des)$/.test(lower) &&
          /^[A-ZÄÖÜ]/.test(tokens[i+1]||'') && !/[,;]$/.test(w))return 'the';
      for(const key of [w,end,base,w.toLowerCase(),end.toLowerCase(),base.toLowerCase()]){
        const checked=contextGloss(key);
        if(checked)return checked;
      }
      return '';
    });
    for(let i=0;i<tokens.length;i++)if(answerHints[i])set(tokens[i],answerHints[i]);
    return {tileTrans:hints,answerHints};
  }
  const distinct=(r,x)=>x&&x.ark&&r.lang===x.lang&&r.id!==x.id&&r.key!==x.key&&r.enKey!==x.enKey&&
    r.sayKey!==x.sayKey&&!r.knownMeanings?.has(x.enKey)&&!x.knownMeanings?.has(r.enKey)&&!r.ark.avoid.includes(x.ark.id)&&!x.ark.avoid.includes(r.ark.id);
  function candidates(r,pool,visit){
    // Try the selected lesson first. Filling a spare choice never records progress.
    const used=new Set([r.id]);
    function walk(arr,max){
      if(!max)return false;
      let i=Math.floor(Math.random()*max);
      for(let k=0;k<max;k++){
        const x=arr[(i+k)%max];if(!x||used.has(x.id))continue;
        used.add(x.id);if(!x.ark?.okDist||!distinct(r,x))continue;
        if(visit(x))return true;
      }return false;
    }
    if(walk(pool,pool.length))return;
    const a=Store.getAll();
    let hi=a.length,lo=0;
    while(lo<hi){const m=(lo+hi)>>1;if(a[m].ark.lesson<=r.ark.lesson)lo=m+1;else hi=m;}
    if(walk(a,lo))return;
    if(lo<a.length)walk(a,a.length);
  }
  // Use the original word boundaries and existing phrase/meaning maps.
  // No regrouping, truncation, extra slides or hidden continuation tiles.
  function sentenceTokens(r,z){
    const tokens=[];
    for(const t of z.s.split(' ')){
      if(!/[\p{L}\p{N}]/u.test(t)&&tokens.length)tokens[tokens.length-1]+=' '+t;
      else tokens.push(t);
    }
    const fields=[...Object.keys(r.word_map||{}),r.word_raw].filter(v=>v&&v.includes('|'))
      .map(v=>v.toLowerCase().split('|')).sort((a,b)=>b.length-a.length);
    for(let i=0;fields.length&&i<tokens.length;i++){
      const parts=fields.find(f=>f.length<tokens.length&&i+f.length<=tokens.length&&
        f.every((v,j)=>v===_stClean(tokens[i+j])));
      if(parts)tokens.splice(i,parts.length,tokens.slice(i,i+parts.length).join(' '));
    }
    return tokens;
  }
  const MAX_TILES=5;
  function isShort(r,z){
    if(!z||z.s.length>45||/[.!?…;:]\s*\S|\s[—–]\s/u.test(z.s))return false;
    const words=z.s.split(/\s+/u).filter(t=>/[\p{L}\p{N}]/u.test(t));
    if(words.length<2||words.length>MAX_TILES)return false;
    const tokens=sentenceTokens(r,z);
    return tokens.length>=2&&tokens.length<=MAX_TILES&&tokens.every(t=>/[\p{L}\p{N}]/u.test(t));
  }
  // Keep hint verification independent of the quiz's eligibility filter.
  function sentenceMaterial(r,z){
    const answerTiles=sentenceTokens(r,z);
    return {answerTiles,...tileHints(r,z,answerTiles)};
  }
  const allowed=(r,m)=>r.ark.modes.includes(m);
  function slide(r,m,j){
    const a=m==='blank'?r.ark.cloze:m==='sentenceTiles'?r.ark.tiles:r.ark.unique;
    return r.slides[(j||pick(a)||1)-1];
  }
  function make(r,m,pool,lc,j){
    if(!allowed(r,m)||m==='matching')return null;
    if(m==='sentenceTiles'&&j!=null&&!r.ark.tiles.includes(j))return null;
    const z=slide(r,m,j),wm=m==='listening',base={ark:true,lang:r.lang,wordId:r.id,z,sentence1:z.s,sentence1_en:z.en,displayWord:r.word,displayReading:r.reading||null,displayHint:r.meaning,
      displayIpa:r.ipa||null,zh:r.zh||'',sentence1_reading:r['sentence'+z.j+'_reading']||null,
      meta:{romaji:r.romaji||null},tts:r.voice};
    if(m==='characterTiles'||m==='kanaSpelling'){
      const native=m==='characterTiles'?genCharacterTiles(r,pool,lc):genKanaSpelling(r,pool,lc);
      return {...base,...native,tts:r.voice};
    }
    if(m==='sentenceTiles'){
      if(!isShort(r,z))return null;
      const {answerTiles:tokens,...hints}=sentenceMaterial(r,z);
      let tiles=shuffle([...tokens]);
      if(tiles.join(' ')===z.s)tiles.push(tiles.shift());
      return {...base,mode:m,answer:z.s,tiles,answerTiles:tokens,...hints,tts:z.tts,prompt:'Put the words in order.'};
    }
    const val=x=>m==='definition'?x.meaning:m==='reading'?x.reading:x.word;
    const answer=m==='blank'?z.form:val(r);
    if(!answer)return null;
    const q={...base,mode:wm?'listeningWord':m,answer,acceptedForms:[answer],options:[answer],speech:Object.create(null)};
    q.prompt=({definition:'What does this word mean?',spelling:'Choose the correct word.',
      reading:'Choose the correct reading.',listening:'What word do you hear?',blank:'Choose the missing word.'})[m];
    if(m==='blank'){
      q.fillWord=answer;q.sentenceDisplay=z.stem;q.sentenceEn=z.en;q.tts=z.tts;
    }
    if(m==='definition')q.displayHint=r.ipa||null;
    if(m==='reading'){q.displayReading=null;q.tts=null;}
    if(wm)q.meta={revealWord:r.word,meaning:r.meaning};
    q.optMeanings=Object.create(null);q.optReadings=Object.create(null);
    function option(text,row){
      if(m!=='definition')q.optMeanings[text]=row.meaning;
      if(lc.type==='japanese'&&['blank','spelling','listening'].includes(m)){
        const kana=ArkPron.answer(row,text);
        if(kana)q.optReadings[text]=kana;
      }
    }
    option(answer,r);
    // The tap names the form in this sentence. The prompt and replay keep the full sentence.
    q.speech[answer]=m==='blank'?ArkPron.cue(r,z):r.voice;
    const keys=new Set([clean(answer)]),others=[r];
    candidates(r,pool,x=>{
      if((wm||m==='spelling')&&!allowed(x,m))return;
      if(m==='reading'&&!allowed(x,'reading'))return;
      if(others.slice(1).some(y=>!distinct(y,x)))return;
      const a=val(x),k=clean(a);
      if(!k||keys.has(k)||a==='—')return;
      if(m==='blank'&&(contains(z.s,a)||contains(q.sentenceEn,a)||r.forms.some(f=>same(f,a))))return;
      if(m==='spelling'&&contains(r.meaning,a))return;
      if(m==='definition'&&contains(a,x.word))return;
      if(m==='definition'&&(contains(z.s,a)||contains(r.word,a)))return;
      keys.add(k);others.push(x);q.options.push(a);q.speech[a]=x.voice;option(a,x);
      return q.options.length===4;
    });
    if(q.options.length<2)return null;
    q.options=shuffle(q.options);return q;
  }
  function listeningSentence(r,pool,lc,j){
    if(!allowed(r,'listening'))return null;
    const st=make(r,'sentenceTiles',pool,lc,j);
    return st?{...st,mode:'listeningSentence',prompt:'Tap what you hear in order.'}:null;
  }
  function pair(r){
    return {id:r.id,word:r.word,reading:r.reading||null,meaning:r.meaning,voice:r.voice};
  }
  function queue(rows,modes,pool,lc){
    const used=new Set(),qs=[],single=modes.filter(m=>m!=='matching'),only=!single.length;
    const needsPair=r=>!single.some(m=>allowed(r,m));
    if(modes.includes('matching')&&(only||rows.length>=5||rows.some(needsPair))){
      const pending=rows.filter(r=>allowed(r,'matching')&&
        (only||Prog.status(r.lang,r.id)!=='new'||needsPair(r)));
      const required=pending.some(needsPair);
      if(required&&!only){
        for(const r of rows)if(allowed(r,'matching')&&!pending.includes(r))pending.push(r);
      }
      pending.sort((a,b)=>Number(needsPair(b))-Number(needsPair(a))||
        Number(Prog.status(a.lang,a.id)==='new')-Number(Prog.status(b.lang,b.id)==='new'));
      function addGroup(group,partner){
        group.forEach(r=>used.add(r.id));
        const pairs=group.map(pair);
        qs.push({ark:true,mode:'matching',prompt:'Match each word to its meaning.',pairs,wordIds:group.map(r=>r.id),lang:lc.id,practicePartner:partner?.id});
      }
      const compatible=(r,x)=>distinct(r,x)&&!same(gloss(r),gloss(x))&&!same(r.zh,x.zh);
      while(pending.length>=2){
        const group=[pending.shift()];
        const newWord=r=>Prog.status(r.lang,r.id)==='new';
        const limit=newWord(group[0])?2:pending.length===4?3:4;
        for(let i=0;i<pending.length&&group.length<limit;){
          const x=pending[i];
          if((!newWord(x)||group.filter(newWord).length<2)&&group.every(r=>compatible(r,x)))group.push(pending.splice(i,1)[0]);
          else i++;
        }
        if(group.length<2)continue;
        addGroup(group);
        if(!only&&!pending.some(needsPair))break;
      }
      // A final unpaired card can practise using one already selected partner.
      // Never record a second SRS result for that partner.
      if(only||required)for(const r of rows){
        if(used.has(r.id)||!allowed(r,'matching')||!needsPair(r))continue;
        const partner=rows.find(x=>used.has(x.id)&&compatible(r,x));
        if(partner)addGroup([r,partner],partner);
      }
    }
    const counts={};
    for(const r of rows){
      if(used.has(r.id))continue;
      for(const m of shuffle([...single]).sort((a,b)=>(counts[a]||0)-(counts[b]||0))){
        let q=make(r,m,pool,lc);if(!q)continue;
        if(m==='listening'&&r.ark.tiles.length&&Math.random()<0.5){
          q=listeningSentence(r,pool,lc)||q;
        }
        qs.push(q);counts[m]=(counts[m]||0)+1;break;
      }
    }
    if(only)return qs; // a practice partner must have appeared before reuse
    const singles=shuffle(qs.filter(q=>q.mode!=='matching'));
    const groups=qs.filter(q=>q.mode==='matching');
    for(const group of groups){
      const first=Math.min(3,singles.length);
      const slot=group.practicePartner?singles.length:first+Math.floor(Math.random()*(singles.length-first+1));
      singles.splice(slot,0,group);
    }
    return singles;
  }
  // Delegate to the uploaded card renderers. No extra feedback or audio panel.
  function card(q){
    if(q.mode==='blank')return blankCardHtml(q);
    if(q.mode==='sentenceTiles')return sentenceTilesCardHtml(q);
    if(q.mode==='spelling')return spellingCardHtml(q);
    if(q.mode==='listeningWord')return listeningWordHtml(q);
    if(q.mode==='listeningSentence')return listeningSentenceHtml(q);
    return wordCardHtml(q);
  }
  function audioFailed(){
    const q=S.q;if(!q?.ark||!q.mode.startsWith('listening')||S.phase!=='waiting')return;
    q._audioFallback=true;
    if(q.mode==='listeningSentence'){
      q.mode='sentenceTiles';q.prompt='Put the words in order.';q.sentence1_en=q.z.en;renderQ(q);toast('Audio unavailable. Use the translation.',3500);return;
    }
    const r=Store.getById(S.lang,q.wordId);if(!r)return;
    const v=make(r,'definition',Store.getAll(),getLc());if(!v)return;
    Object.assign(q,v);renderQ(q);toast('Audio unavailable. Try the meaning instead.',3500);
  }
  function ref(r,id){
    const a=window.ArkReadOnly?.[r]?.[id];
    if(!a)return '';
    const rows=a.examples.map(([s,en])=>'<div dir="auto">'+esc(s)+'</div><div class="r-sent-trans" lang="en" dir="ltr">'+esc(en)+'</div>').join('');
    const via=[...new Set([a.source,...(a.via||[])].filter(Boolean))];
    return '<section class="ark-ref"><strong>'+id+' · '+esc(a.head)+'</strong><div>'+esc(a.sense)+'</div><small>Reference only'+(via.length?' · '+via.map(esc).join(' / '):'')+'</small>'+rows+(!rows?'<p>'+esc(a.why)+'</p>':'')+'</section>';
  }
  function links(r){return [...new Set(r.ark.related.map(v=>v.slice(0,4)))].map(id=>ref(r.lang,id)).join('');}
  return {hydrate,annotate,make,queue,card,label,links,ref,search,allowed,audioFailed,sentenceMaterial,listeningSentence};
})();
