/* RoadWise Rwanda — Smart Study Helper (offline/local knowledge search)
 * Uses only the app's reviewed local learning files. No API key, network AI,
 * account, or paid service is required. It retrieves and explains matching
 * material; it does not generate unrestricted answers.
 */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const ui = { modal: $('qmTutorModal'), input: $('qmTutorInput'), send: $('qmTutorSend'), close: $('qmTutorClose'), results: $('qmTutorResults'), status: $('qmTutorStatus'), quick: $('qmTutorQuick') };
  if (!ui.modal || !ui.input || !ui.send || !ui.results) return;

  let records = [];
  let ready = false;
  let loading = false;
  let lastFocus = null;
  const language = () => {
    try {
      const saved = (localStorage.getItem('quizmasterLanguage') || 'rw').toLowerCase();
      return ['rw','en','fr'].includes(saved) ? saved : 'rw';
    } catch (_) {
      return 'rw';
    }
  };

  function applyTutorLocale() {
    const lang = language();
    const copy = {
      rw: {
        heading:'🤖 Umufasha w’amasomo',
        description:'Baza ku mategeko y’umuhanda, ibyapa n’amasomo. Umufasha ashakisha mu masomo yagenzuwe ari muri uru rubuga.',
        label:'Andika ikibazo', placeholder:'Urugero: Icyapa cya STOP gisobanura iki?',
        send:'Shaka igisubizo', close:'Funga umufasha',
        quick:[['Ibyapa biburira','Ibyapa biburira'],['Amatara yo mu muhanda','Amatara yo mu muhanda'],['Kwambuka umuhanda','Kwambuka umuhanda'],['Itegeko rishya 2026','Itegeko N° 014/2026']]
      },
      en: {
        heading:'🤖 Road Rules Study Assistant',
        description:'Ask about Rwanda road rules, traffic signs and lessons. The assistant searches the reviewed learning library included in this app.',
        label:'Ask a question', placeholder:'Example: What does a STOP sign mean?',
        send:'Find an answer', close:'Close assistant',
        quick:[['Warning signs','warning road signs'],['Traffic lights','traffic lights'],['Pedestrian crossing','pedestrian crossing'],['2026 road law','Law 014/2026']]
      },
      fr: {
        heading:'🤖 Assistant d’apprentissage routier',
        description:'Posez vos questions sur le code de la route rwandais, les panneaux et les leçons. L’assistant recherche dans les ressources vérifiées de cette application.',
        label:'Saisissez une question', placeholder:'Exemple : que signifie un panneau STOP ?',
        send:'Rechercher', close:'Fermer l’assistant',
        quick:[['Panneaux de danger','panneaux de danger'],['Feux de circulation','feux de circulation'],['Passage piéton','passage piéton'],['Loi routière 2026','Loi 014/2026']]
      }
    }[lang];
    const setText = (id, value) => { const el=$(id); if(el) el.textContent=value; };
    setText('qmTutorHeading',copy.heading);
    setText('qmTutorDescription',copy.description);
    setText('qmTutorLabel',copy.label);
    setText('qmTutorSend',copy.send);
    const input=$('qmTutorInput'); if(input) input.placeholder=copy.placeholder;
    const close=$('qmTutorClose'); if(close) close.setAttribute('aria-label',copy.close);
    if(ui.quick){
      [...ui.quick.querySelectorAll('button[data-query]')].forEach((b,i)=>{
        if(copy.quick[i]){b.textContent=copy.quick[i][0];b.dataset.query=copy.quick[i][1];}
      });
    }
  }
  const value = (obj, key, lang) => { const raw=obj?.[key]; if(raw && typeof raw==='object' && !Array.isArray(raw)) return raw[lang] ?? raw.en ?? ''; if(lang==='rw' && obj?.[key+'_rw']) return obj[key+'_rw']; return raw ?? ''; };
  const clean = v => String(v ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9\s']/g, ' ').replace(/\s+/g, ' ').trim();
  const words = s => [...new Set(clean(s).split(' ').filter(w => w.length > 2))];
  const flatten = v => Array.isArray(v) ? v.map(flatten).join(' ') : v && typeof v === 'object' ? Object.values(v).map(flatten).join(' ') : String(v ?? '');
  const textFor = (o, lang) => {
    const bits = [];
    for (const k of ['title','name','question','description','meaning','action','summary','definition','takeaway','body','points','explanation','options']) {
      if (o?.[k] !== undefined) bits.push(typeof o[k] === 'object' && !Array.isArray(o[k]) ? value(o,k,lang) : flatten(o[k]));
      const rw = o?.[k + '_rw']; if (lang === 'rw' && rw) bits.push(flatten(rw));
    }
    return bits.join(' ');
  };
  function add(type, item, lang) {
    const title = value(item,'title',lang) || value(item,'name',lang) || value(item,'question',lang) || item.id;
    const bodyParts = [];
    for (const k of ['summary','description','meaning','action','definition','body','points','takeaway']) {
      if (item[k] !== undefined) bodyParts.push(typeof item[k] === 'object' && !Array.isArray(item[k]) ? value(item,k,lang) : flatten(item[k]));
      if (lang === 'rw' && item[k+'_rw']) bodyParts.push(flatten(item[k+'_rw']));
    }
    const body = bodyParts.join(' ').trim();
    records.push({type,item,title:String(title || ''),body,hay:clean(textFor(item,lang) + ' ' + textFor(item,lang === 'rw' ? 'en' : 'rw'))});
  }
  async function load() {
    if (ready || loading) return;
    loading = true;
    records = [];
    try {
      const [q,a,s,l] = await Promise.all(['questions.json','articles.json','road-signs.json','road-lessons.json'].map(async f => { const r=await fetch('./'+f,{cache:'no-cache'}); if(!r.ok) throw new Error(f); return r.json(); }));
      const lang=language();
      (Array.isArray(q)?q:[]).forEach(x=>add('question',x,lang));
      (a.articles||[]).forEach(x=>add('article',x,lang));
      (s||[]).forEach(x=>add('sign',x,lang));
      (l.lessons||[]).forEach(x=>add('lesson',x,lang));
      ready=true;
      ui.status.textContent = lang==='rw' ? `Umufasha yiteguye: amasoko ${records.length} yo kwigiraho.` : lang==='fr' ? `Assistant prêt : ${records.length} ressources pédagogiques chargées.` : `Study helper ready: ${records.length} learning references loaded.`;
    } catch (e) {
      const lang=language();
      ui.status.textContent = lang==='rw' ? 'Amakuru yo kwigiraho ntiyafungutse. Ongera ugerageze internet cyangwa refresh.' : lang==='fr' ? 'Les ressources pédagogiques ne sont pas accessibles. Actualisez la page et réessayez.' : 'Learning files could not be loaded. Refresh and try again.';
    } finally {
      loading = false;
    }
  }
  function recordTitle(record, lang) {
    const item = record.item;
    return value(item,'title',lang) || value(item,'name',lang) || value(item,'question',lang) || item.id || '';
  }
  function recordBody(item, lang) {
    const parts = [];
    for (const key of ['summary','description','meaning','action','definition','body','points','takeaway']) {
      if (item[key] !== undefined) parts.push(typeof item[key] === 'object' && !Array.isArray(item[key]) ? value(item,key,lang) : flatten(item[key]));
      if (lang === 'rw' && item[key+'_rw']) parts.push(flatten(item[key+'_rw']));
    }
    return parts.join(' ').trim();
  }
  function answer(query) {
    if (!ready) { const l=language(); ui.results.textContent = l==='rw'?'Tegereza amasomo abanze gufunguka.':l==='fr'?'Veuillez attendre le chargement des ressources.':'Please wait for the learning library to load.'; return; }
    const lang=language(), terms=words(query);
    if (!terms.length) { ui.results.textContent=lang==='rw'?'Andika ikibazo kirimo amagambo make asobanura icyo ushaka kumenya.':lang==='fr'?'Saisissez quelques mots décrivant ce que vous souhaitez apprendre.':'Type a question with a few topic words.'; return; }
    const ranked=records.map(r=>{
      let score=0;
      const title=clean(recordTitle(r,lang)), hay=r.hay;
      for(const w of terms){ if(title.includes(w)) score+=5; if(hay.includes(w)) score+=2; }
      if(r.type==='question' && (query.includes('?') || /question|ikibazo|ikibazo cya/.test(clean(query)))) score+=0.3;
      return {...r,score};
    }).filter(r=>r.score>0).sort((a,b)=>b.score-a.score).slice(0,5);
    ui.results.replaceChildren();
    if(!ranked.length){
      const p=document.createElement('p'); p.textContent=lang==='rw'?'Sinabonye isomo rihuye neza n’amagambo wanditse. Gerageza amagambo nka: icyapa, amatara, kwambuka, umuvuduko, moto, cyangwa umutekano.':'I could not find a close match in the current study library. Try words such as road sign, traffic lights, crossing, speed, motorcycle or safety.';
      ui.results.append(p); return;
    }
    const intro=document.createElement('p'); intro.className='qm-tutor-intro'; intro.textContent=lang==='rw'?'Dore amasomo n’ingero bihuye n’ikibazo cyawe. Soma ibisobanuro n’aho byavuye.':'Here are matching lessons and examples from the study library. Read the explanation and its source.'; ui.results.append(intro);
    for(const r of ranked){
      const card=document.createElement('article'); card.className='qm-tutor-result';
      const title=recordTitle(r,lang);
      const h=document.createElement('h3'); h.textContent=title; card.append(h);
      const labels={rw:{question:'Ikibazo cyo kwitoza',article:'Isomo rirerire',sign:'Icyapa',lesson:'Isomo'},en:{question:'Practice question',article:'Learning Centre',sign:'Road sign',lesson:'Lesson'},fr:{question:'Question pratique',article:'Centre d’apprentissage',sign:'Panneau',lesson:'Leçon'}};
      const label=document.createElement('span'); label.className='qm-tutor-tag'; label.textContent=labels[lang][r.type]; card.append(label);
      if(r.type==='sign' && r.item.image){const img=document.createElement('img');img.src=r.item.image;img.alt=title;img.loading='lazy';card.append(img);}
      if(r.type==='question'){
        const correct=value(r.item,'answer',lang); const explanation=value(r.item,'explanation',lang);
        const p=document.createElement('p');p.textContent=lang==='rw'?'Igisubizo cy’icyo kibazo: ':lang==='fr'?'Réponse : ':'Answer: '; const strong=document.createElement('strong');strong.textContent=correct;p.append(strong);card.append(p);
        if(explanation){const e=document.createElement('p');e.textContent=explanation;card.append(e);}
      } else {
        const body=recordBody(r.item,lang);
        if(body){const p=document.createElement('p');p.textContent=body.slice(0,900)+(body.length>900?'…':'');card.append(p);}
      }
      if(r.type==='sign'){
        const meaning=value(r.item,'meaning',lang)||value(r.item,'description',lang); if(meaning){const p=document.createElement('p');p.textContent=meaning;card.append(p);}
        const caution=document.createElement('small');caution.textContent=lang==='rw'?'Icyitonderwa: ibipimo by’ibyapa n’amategeko bishobora gutandukana; kurikiza amabwiriza yemewe y’u Rwanda.':'Note: sign standards and rules can vary; follow current official Rwanda guidance.';card.append(caution);
      }
      ui.results.append(card);
    }
    const note=document.createElement('p');note.className='qm-tutor-note';note.textContent=lang==='rw'?'Uyu mufasha ashakisha mu masomo ari muri app; si umwarimu wemewe kandi ntusimbura amategeko agezweho cyangwa amabwiriza y’inzego zibifitiye ububasha.':'This helper searches the app’s learning materials; it is not an official authority and does not replace current law or instructions from the relevant authorities.';ui.results.append(note);
  }
  function open(){
    lastFocus = document.activeElement;
    applyTutorLocale();
    ui.modal.hidden = false;
    document.body.classList.add('qm-tutor-open');
    ui.input.focus();
    if(!ready) load();
  }
  function close(){
    ui.modal.hidden = true;
    document.body.classList.remove('qm-tutor-open');
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  }
  $('qmTutorMenuBtn')?.addEventListener('click',open);
  $('qmTutorHomeBtn')?.addEventListener('click',open);
  ui.close?.addEventListener('click',close);
  ui.modal.addEventListener('click',e=>{if(e.target===ui.modal)close();});
  ui.send.addEventListener('click',()=>answer(ui.input.value));
  ui.input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();answer(ui.input.value);}});
  ui.quick?.addEventListener('click',e=>{const b=e.target.closest('button[data-query]');if(!b)return;ui.input.value=b.dataset.query;answer(ui.input.value);});
  document.addEventListener('keydown',e=>{
    if (ui.modal.hidden) return;
    if (e.key === 'Escape') {
      close();
      return;
    }
    if (e.key === 'Tab') {
      const focusable = [...ui.modal.querySelectorAll('button:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])')];
      if (!focusable.length) return;
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault(); first.focus();
      }
    }
  });
  applyTutorLocale();
  load();
})();
