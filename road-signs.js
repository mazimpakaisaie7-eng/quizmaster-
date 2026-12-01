/* Quiz Master Rwanda — Road Safety Academy
 * Searchable bilingual sign encyclopedia, lessons, practice and mock tests.
 * Educational examples only; always apply the current local traffic rules.
 */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const state = {
    signs: [], lessons: [], trafficQuestions: [],
    category: 'all', search: '', language: 'en',
    quiz: [], answers: [], index: 0, selected: null,
    exam: false, scenario: false, secondsLeft: 0, timer: null,
    progress: {seen:[], practiceAttempts:0, practiceBest:0, examAttempts:0, examBest:0}
  };
  const categoryNames = {
    warning: ['Warning signs','Ibyapa biburira'],
    prohibition: ['Prohibitory signs','Ibyapa bibuza'],
    mandatory: ['Mandatory signs','Ibyapa bitegeka'],
    information: ['Information signs','Ibyapa bitanga amakuru'],
    marking: ['Road markings','Imirongo yo mu muhanda'],
    signal: ['Traffic signals','Amatara yo mu muhanda'],
    regulatory: ['Regulatory signs','Ibyapa bigenga ikoreshwa ry’umuhanda'],
    junction: ['Junctions','Amahuriro y’imihanda'],
    safety: ['Road safety','Umutekano wo mu muhanda'],
    foundations: ['Basics','Iby’ibanze']
  };
  const t = (en,rw) => state.language === 'rw' ? rw : en;
  const field = (o,k) => t(o?.[k] || '', o?.[k+'_rw'] || o?.[k] || '');
  const bi = o => t(o?.en || '', o?.rw || o?.en || '');
  const esc = v => String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const shuffle = a => [...a].sort(()=>Math.random()-.5);
  function readProgress(){
    try {
      const p=JSON.parse(localStorage.getItem('qmRoadAcademyProgress')||'{}');
      state.progress={...state.progress,...p,seen:Array.isArray(p.seen)?p.seen:[]};
    } catch(_){}
  }
  function saveProgress(){
    try { localStorage.setItem('qmRoadAcademyProgress',JSON.stringify(state.progress)); } catch(_){}
    renderStats();
  }
  function labelCategory(c){return categoryNames[c]?.[state.language==='rw'?1:0] || c;}
  function navigate(id){
    document.querySelectorAll('.screen').forEach(x=>x.classList.remove('active'));
    $(id)?.classList.add('active');
    window.scrollTo({top:0,behavior:'smooth'});
  }
  async function loadData(){
    const grid=$('roadSignGrid');
    try{
      const [sr,lr,qr]=await Promise.all([
        fetch('./road-signs.json',{cache:'no-store'}),
        fetch('./road-lessons.json',{cache:'no-store'}),
        fetch('./questions.json',{cache:'no-store'})
      ]);
      if(!sr.ok||!lr.ok||!qr.ok) throw new Error('One or more learning files did not load.');
      const [signsData,lessonsData,questionsData]=await Promise.all([sr.json(),lr.json(),qr.json()]);
      if(!Array.isArray(signsData)||!signsData.length) throw new Error('The sign library is empty.');
      state.signs=signsData;
      state.lessons=lessonsData.lessons||[];
      state.trafficQuestions=questionsData.filter(q=>q.category==='traffic' && Array.isArray(q.options) && q.options.length===4);
      renderCategories();renderGrid();renderLessons();renderStats();
      $('roadSignCount').textContent=t(`${state.signs.length} signs • ${state.lessons.length} study lessons`,`Ibyapa ${state.signs.length} • Amasomo ${state.lessons.length}`);
    }catch(err){
      if(grid)grid.innerHTML=`<p class="rs-error">${esc(t('Learning content could not load. Check your connection and refresh.','Inyigisho ntizafungutse. Reba internet wongere ufungure.'))}</p>`;
      console.error('[Road Safety Academy]',err);
    }
  }
  function openAcademy(){
    readProgress();
    setLanguage();
    navigate('roadSignsScreen');
    renderCategories();renderGrid();renderLessons();renderStats();
  }
  function renderCategories(){
    const el=$('roadSignCategories');if(!el)return;
    const opts=[
      ['all',t('All signs','Ibyapa byose')],
      ['warning',labelCategory('warning')],
      ['regulatory',labelCategory('regulatory')],
      ['mandatory',labelCategory('mandatory')],
      ['information',labelCategory('information')],
      ['marking',labelCategory('marking')],
      ['signal',labelCategory('signal')]
    ];
    el.innerHTML=opts.map(([id,name])=>`<button type="button" class="rs-filter ${state.category===id?'selected':''}" data-cat="${esc(id)}" aria-pressed="${state.category===id}">${esc(name)}</button>`).join('');
    el.querySelectorAll('[data-cat]').forEach(b=>b.addEventListener('click',()=>{
      state.category=b.dataset.cat;renderCategories();renderGrid();
    }));
  }
  function visibleSigns(){
    return state.signs.filter(s=>{
      const c=state.category==='regulatory'?['prohibition','mandatory'].includes(s.category):(state.category==='all'||s.category===state.category);
      const hay=[s.name,s.name_rw,s.meaning,s.meaning_rw,s.action,s.action_rw].join(' ').toLocaleLowerCase();
      return c && (!state.search || hay.includes(state.search.toLocaleLowerCase()));
    });
  }
  function renderGrid(){
    const el=$('roadSignGrid');if(!el)return;
    const list=visibleSigns();
    if(!list.length){el.innerHTML=`<p class="rs-empty">${esc(t('No signs match your search. Try another word or category.','Nta cyapa gihuye n’ishakisha. Gerageza irindi jambo cyangwa icyiciro.'))}</p>`;return;}
    el.innerHTML=list.map(s=>`<button type="button" class="rs-card" data-sign="${esc(s.id)}">
      <span class="rs-card-image"><img src="${esc(s.image)}" alt="${esc(field(s,'name'))}" loading="lazy"></span>
      <span class="rs-card-title">${esc(field(s,'name'))}</span>
      <span class="rs-card-type">${esc(labelCategory(s.category))}</span>
    </button>`).join('');
    el.querySelectorAll('[data-sign]').forEach(b=>b.addEventListener('click',()=>showSign(b.dataset.sign)));
  }
  function showSign(id){
    const s=state.signs.find(x=>x.id===id);if(!s)return;
    if(!state.progress.seen.includes(id))state.progress.seen.push(id);
    saveProgress();
    $('roadSignDetail').innerHTML=`<article class="rs-detail">
      <div class="rs-detail-visual"><img src="${esc(s.image)}" alt="${esc(field(s,'name'))}"></div>
      <div class="rs-detail-copy">
        <span class="rs-kicker">${esc(labelCategory(s.category))}</span>
        <h2>${esc(field(s,'name'))}</h2>
        <h3>${esc(t('Meaning','Icyo bisobanura'))}</h3><p>${esc(field(s,'meaning'))}</p>
        <h3>${esc(t('What should you do?','Ugomba gukora iki?'))}</h3><p>${esc(field(s,'action'))}</p>
        <p class="rs-region-note">${esc(t('Sign design note: this is a learning illustration. Designs and legal meanings can vary by country. Follow the sign installed on your road and current local rules.','Icyitonderwa: iki ni igishushanyo cyo kwigishirizaho. Imiterere n’ingaruka z’icyapa bishobora gutandukana bitewe n’igihugu. Kurikiza icyapa kiri mu muhanda wawe n’amategeko y’aho uri.'))}</p>
        <button type="button" class="rs-button secondary" id="rsBackGrid">← ${esc(t('Back to sign library','Subira ku rutonde rw’ibyapa'))}</button>
      </div></article>`;
    $('rsBackGrid').addEventListener('click',()=>{
      $('roadSignDetail').hidden=true;$('roadSignGrid').hidden=false;$('roadSignCategories').hidden=false;
      $('roadSignSearchWrap').hidden=false;
    });
    $('roadSignDetail').hidden=false;$('roadSignGrid').hidden=true;$('roadSignCategories').hidden=true;
    $('roadSignSearchWrap').hidden=true;
    $('roadSignDetail').scrollIntoView({behavior:'smooth',block:'start'});
  }
  function renderLessons(){
    const el=$('roadLessonGrid');if(!el)return;
    el.innerHTML=state.lessons.map(l=>`<button type="button" class="rs-lesson-card" data-lesson="${esc(l.id)}">
      <span class="rs-lesson-icon">▤</span><strong>${esc(bi(l.title))}</strong><span>${esc(bi(l.summary))}</span>
      <small>${esc(t('Read lesson →','Soma isomo →'))}</small></button>`).join('');
    el.querySelectorAll('[data-lesson]').forEach(b=>b.addEventListener('click',()=>showLesson(b.dataset.lesson)));
  }
  function showLesson(id){
    const l=state.lessons.find(x=>x.id===id);if(!l)return;
    const points=state.language==='rw'?l.points.rw:l.points.en;
    $('roadLessonDetail').innerHTML=`<article class="rs-lesson-detail"><span class="rs-kicker">${esc(labelCategory(l.category))}</span><h2>${esc(bi(l.title))}</h2><p>${esc(bi(l.summary))}</p><ol>${points.map(x=>`<li>${esc(x)}</li>`).join('')}</ol><div class="rs-takeaway"><strong>${esc(t('Key takeaway','Icyo ugomba kwibuka'))}</strong><p>${esc(bi(l.takeaway))}</p></div><button class="rs-button secondary" type="button" id="rsLessonBack">← ${esc(t('Back to lessons','Subira ku masomo'))}</button></article>`;
    $('roadLessonDetail').hidden=false;$('roadLessonGrid').hidden=true;
    $('rsLessonBack').addEventListener('click',()=>{$('roadLessonDetail').hidden=true;$('roadLessonGrid').hidden=false;});
    $('roadLessonDetail').scrollIntoView({behavior:'smooth',block:'start'});
  }
  function buildSignQuiz(){
    const pool=shuffle(state.signs).slice(0,Math.min(10,state.signs.length));
    return pool.map(s=>{
      const wrong=shuffle(state.signs.filter(x=>x.id!==s.id)).slice(0,3);
      const choices=shuffle([s,...wrong]).map(x=>({id:x.id,en:x.name,rw:x.name_rw}));
      return {id:s.id,image:s.image,prompt:`What does this road sign mean?`,prompt_rw:'Iki cyapa cyo mu muhanda gisobanura iki?',choices,answerId:s.id,explanation:s.meaning+' '+s.action,explanation_rw:s.meaning_rw+' '+s.action_rw};
    });
  }
  function buildScenarioQuiz(){
    return shuffle(state.trafficQuestions.filter(q=>String(q.id).startsWith('photo_scenario_'))).map(q=>({
      id:q.id,image:q.image||'',prompt:q.question,prompt_rw:q.question_rw,
      choices:q.options.map((v,i)=>({id:String(i),en:v,rw:q.options_rw[i]})),
      answerId:String(q.options.indexOf(q.answer)),
      explanation:q.explanation||'',explanation_rw:q.explanation_rw||''
    }));
  }
  function buildMockExam(){
    return shuffle(state.trafficQuestions).slice(0,Math.min(30,state.trafficQuestions.length)).map(q=>({
      id:q.id,image:q.image||'',prompt:q.question,prompt_rw:q.question_rw,
      choices:q.options.map((v,i)=>({id:String(i),en:v,rw:q.options_rw[i]})),
      answerId:String(q.options.indexOf(q.answer)),
      explanation:q.explanation||'',explanation_rw:q.explanation_rw||''
    }));
  }
  function startQuiz(exam=false,scenarioOnly=false){
    clearInterval(state.timer);state.exam=exam;state.scenario=!!scenarioOnly;
    state.quiz=exam?buildMockExam():(state.scenario?buildScenarioQuiz():buildSignQuiz());
    if(!state.quiz.length)return;
    state.answers=[];state.index=0;state.selected=null;
    $('roadSignStudyArea').hidden=true;$('roadSignQuizArea').hidden=false;$('roadSignReviewArea').hidden=true;
    $('roadSignQuizArea').innerHTML='<div id="roadSignQuestion"></div>';
    state.secondsLeft=exam?30*60:0;
    renderQuestion();
    if(exam){
      updateTimer();
      state.timer=setInterval(()=>{
        state.secondsLeft--;updateTimer();
        if(state.secondsLeft<=0){clearInterval(state.timer);finishQuiz(true);}
      },1000);
    }
  }
  function updateTimer(){
    const el=$('rsTimer');if(!el)return;
    const m=Math.floor(state.secondsLeft/60),s=state.secondsLeft%60;
    el.textContent=`${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
  }
  function renderQuestion(){
    const q=state.quiz[state.index];if(!q){finishQuiz(false);return;}
    state.selected=null;
    const prompt=state.language==='rw'?q.prompt_rw:q.prompt;
    const image=q.image?`<img class="rs-question-image" src="${esc(q.image)}" alt="${esc(t('Question illustration','Ishusho rijyanye n’ikibazo'))}">`:'';
    const progress=Math.round((state.index/state.quiz.length)*100);
    $('roadSignQuestion').innerHTML=`<div class="rs-quiz-top"><span>${esc(state.exam?t('Mock examination','Ikizamini cy’igerageza'):t('Sign practice','Imyitozo y’ibyapa'))} · ${state.index+1}/${state.quiz.length}</span>${state.exam?'<strong id="rsTimer">30:00</strong>':''}</div>
      <div class="rs-progress-track"><span style="width:${progress}%"></span></div>
      ${image}<h2 class="rs-question-title">${esc(prompt)}</h2>
      <div class="rs-options">${q.choices.map(c=>`<button type="button" class="rs-option" data-choice="${esc(c.id)}">${esc(state.language==='rw'?c.rw:c.en)}</button>`).join('')}</div>
      <div class="rs-feedback" id="rsFeedback" aria-live="polite"></div>
      <div class="rs-quiz-controls"><button type="button" class="rs-button secondary" id="rsExit">${esc(t('Exit','Sohoka'))}</button><button type="button" class="rs-button primary" id="rsSubmit" ${state.exam?'':'disabled'}>${esc(state.exam?t('Submit / skip','Ohereza / simbuka'):t('Check answer','Reba igisubizo'))}</button></div>`;
    $('roadSignQuestion').querySelectorAll('[data-choice]').forEach(b=>b.addEventListener('click',()=>{
      if(state.answers[state.index])return;
      state.selected=b.dataset.choice;
      $('roadSignQuestion').querySelectorAll('[data-choice]').forEach(x=>x.classList.toggle('chosen',x===b));
      $('rsSubmit').disabled=false;
    }));
    $('rsSubmit').addEventListener('click',()=>{
      if(state.answers[state.index]){
        state.index++;
        if(state.index<state.quiz.length)renderQuestion();else finishQuiz(false);
      } else submitAnswer();
    });
    $('rsExit').addEventListener('click',()=>{
      if(confirm(t('Exit this test? Your unfinished answers will not be saved.','Ushaka kuva muri iki kizamini? Ibisubizo utarangije ntibizabikwa.'))){
        clearInterval(state.timer);$('roadSignQuizArea').hidden=true;$('roadSignStudyArea').hidden=false;
      }
    });
  }
  function submitAnswer(){
    if(!state.selected && !state.exam)return;
    const q=state.quiz[state.index],correct=Boolean(state.selected && state.selected===q.answerId);
    state.answers[state.index]={selected:state.selected,correct};
    const buttons=$('roadSignQuestion').querySelectorAll('[data-choice]');
    buttons.forEach(b=>{
      b.disabled=true;
      if(!state.exam){
        if(b.dataset.choice===q.answerId)b.classList.add('correct-choice');
        else if(b.dataset.choice===state.selected)b.classList.add('wrong-choice');
      }
    });
    const fb=$('rsFeedback');
    if(state.exam){
      fb.textContent=state.selected?t('Answer saved. Continue to the next question. Feedback is shown after the test.','Igisubizo cyabitswe. Komeza ku kibazo gikurikira. Ibisobanuro urabibona urangije ikizamini.'):t('Question skipped. Continue to the next question.','Iki kibazo uragisimbutse. Komeza ku gikurikira.');
    }else{
      fb.className='rs-feedback '+(correct?'good':'bad');
      fb.textContent=correct?t('Correct! ','Ni byo! ')+(state.language==='rw'?q.explanation_rw:q.explanation):t('Not quite. ','Si byo neza. ')+(state.language==='rw'?q.explanation_rw:q.explanation);
    }
    const btn=$('rsSubmit');btn.disabled=false;
    btn.textContent=state.index===state.quiz.length-1?t('Finish','Soza'):t('Next question','Ikibazo gikurikira');
  }
  function finishQuiz(timedOut){
    clearInterval(state.timer);
    const total=state.quiz.length,correct=state.answers.filter(a=>a?.correct).length;
    const percent=total?Math.round(correct/total*100):0,pass=percent>=70;
    if(state.exam){state.progress.examAttempts++;state.progress.examBest=Math.max(state.progress.examBest,percent);}
    else{state.progress.practiceAttempts++;state.progress.practiceBest=Math.max(state.progress.practiceBest,correct);}
    saveProgress();
    $('roadSignQuizArea').hidden=true;$('roadSignReviewArea').hidden=false;
    $('roadSignReviewArea').innerHTML=`<div class="rs-result">
      <span class="rs-kicker">${esc(state.exam?t('Mock test result','Ibisubizo by’ikizamini'):(state.scenario?t('Road-scene practice result','Ibisubizo by’imyitozo y’amashusho y’umuhanda'):t('Practice result','Ibisubizo by’imyitozo')))}</span>
      <div class="rs-result-score">${correct}/${total}</div><h2>${esc(state.exam?(pass?t('Passed','Watsinze'):t('Keep studying','Komeza wige')):t('Practice completed','Imyitozo irarangiye'))}</h2>
      <p>${esc(t(`${percent}% correct${timedOut?' • Time ended':''}`,`${percent}% by’ukuri${timedOut?' • Igihe cyarangiye':''}`))}</p>
      <p>${esc(t('Review the correct answer and explanation for every question below.','Subiramo igisubizo nyacyo n’impamvu kuri buri kibazo hepfo.'))}</p></div>
      <div class="rs-review-list">${state.quiz.map((q,i)=>{
        const a=state.answers[i],chosen=q.choices.find(c=>c.id===a?.selected),right=q.choices.find(c=>c.id===q.answerId);
        return `<article class="rs-review-item ${a?.correct?'is-correct':'is-wrong'}">${q.image?`<img src="${esc(q.image)}" alt="">`:''}<div><small>${esc(t('Question','Ikibazo'))} ${i+1}</small><strong>${esc(state.language==='rw'?q.prompt_rw:q.prompt)}</strong><p class="${a?.correct?'rs-correct':'rs-wrong'}">${esc(a?.correct?t('Correct','Ni byo'):t('Incorrect','Si byo'))}</p><p><b>${esc(t('Your answer:','Igisubizo cyawe:'))}</b> ${esc(chosen?(state.language==='rw'?chosen.rw:chosen.en):t('Not answered','Nta gisubizo'))}</p><p><b>${esc(t('Correct answer:','Igisubizo nyacyo:'))}</b> ${esc(right?(state.language==='rw'?right.rw:right.en):'')}</p><p>${esc(state.language==='rw'?q.explanation_rw:q.explanation)}</p></div></article>`;
      }).join('')}</div>
      <div class="rs-quiz-controls"><button class="rs-button secondary" type="button" id="rsReviewBack">${esc(t('Back to academy','Subira mu masomo'))}</button><button class="rs-button primary" type="button" id="rsRetry">${esc(t('Try another test','Ongera ugerageze'))}</button></div>`;
    $('rsReviewBack').addEventListener('click',()=>{$('roadSignReviewArea').hidden=true;$('roadSignStudyArea').hidden=false;});
    $('rsRetry').addEventListener('click',()=>startQuiz(state.exam,state.scenario));
  }
  function renderStats(){
    const p=state.progress;
    $('rsSeenCount') && ($('rsSeenCount').textContent=String(p.seen.length));
    $('rsPracticeBest') && ($('rsPracticeBest').textContent=String(p.practiceBest));
    $('rsExamBest') && ($('rsExamBest').textContent=String(p.examBest)+'%');
  }
  function setLanguage(){
    try{state.language=localStorage.getItem('quizmasterLanguage')==='rw'?'rw':'en';}catch(_){state.language='en';}
    const title=$('roadSignTitle');if(title)title.textContent=t('Road Signs Encyclopedia','Ibyapa byo mu muhanda');
    const intro=$('roadSignIntro');if(intro)intro.textContent=t('Search, study and practise with illustrated signs, clear notes and mock tests.','Shakisha, iga kandi ukore imyitozo ukoresheje ibyapa bifite amashusho, inyigisho zisobanutse n’ibizamini by’igerageza.');
    $('roadSignsStudyBtn') && ($('roadSignsStudyBtn').textContent=t('Study library','Amasomo y’ibyapa'));
    $('roadSignsQuizBtn') && ($('roadSignsQuizBtn').textContent=t('Sign practice','Imyitozo y’ibyapa'));
    $('roadSignsExamBtn') && ($('roadSignsExamBtn').textContent=t('Road safety mock exam','Ikizamini cy’igerageza'));
    $('roadScenesQuizBtn') && ($('roadScenesQuizBtn').textContent=t('Road scene practice','Imyitozo y’amashusho y’umuhanda'));
    $('roadSignsHomeBtn') && ($('roadSignsHomeBtn').textContent=t('← Home','← Ahabanza'));
    $('roadLessonHeading') && ($('roadLessonHeading').textContent=t('Road safety lessons','Amasomo y’umutekano wo mu muhanda'));
    $('roadExamNote') && ($('roadExamNote').textContent=t('Sign practice: 10 questions • Road-scene practice: 16 questions • Mock exam: 30 questions in 30 minutes • Practice target: 70% (not an official exam standard).','Imyitozo y’ibyapa: ibibazo 10 • Imyitozo y’amashusho: ibibazo 16 • Ikizamini: ibibazo 30 mu minota 30 • Intego yo gutsinda mu myitozo: 70% (si igipimo cy’ikizamini cya Leta).'));
    $('roadSignDisclaimer') && ($('roadSignDisclaimer').textContent=t('Independent educational resource. Sign illustrations are learning aids and may not reproduce every official national sign design. The applicable road sign, law and authorised instructions always take priority.','Urubuga rwigenga rugamije kwigisha. Ibishushanyo by’ibyapa ni ibyo gufasha kwiga kandi bishobora kudahuza n’imiterere yose y’ibyapa byemewe mu gihugu. Icyapa kiri mu muhanda, amategeko n’amabwiriza y’ababifitiye ububasha ni byo bigomba gukurikizwa.'));
  }
  function init(){
    readProgress();setLanguage();
    $('openRoadSignsBtn')?.addEventListener('click',openAcademy);
    $('roadSignsMenuBtn')?.addEventListener('click',()=>{openAcademy();$('moreMenu')?.classList.remove('open');});
    $('roadSignsHomeBtn')?.addEventListener('click',()=>navigate('homeScreen'));
    $('roadSignsStudyBtn')?.addEventListener('click',()=>{$('roadSignQuizArea').hidden=true;$('roadSignReviewArea').hidden=true;$('roadSignStudyArea').hidden=false;});
    $('roadSignsQuizBtn')?.addEventListener('click',()=>startQuiz(false));
    $('roadSignsExamBtn')?.addEventListener('click',()=>startQuiz(true));
    $('roadScenesQuizBtn')?.addEventListener('click',()=>startQuiz(false,true));
    $('roadSignSearch')?.addEventListener('input',e=>{state.search=e.target.value;renderGrid();});
    loadData();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();