'use strict';

function shuffled(values, rng = Math.random) {
  const copy = [...values];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
function gradeResponses(questions, answers) {
  const items = questions.map(q => ({id:q.id, area:q.area, selected:answers[q.id], correct:answers[q.id] === q.correct}));
  const correct = items.filter(item => item.correct).length;
  const total = questions.length;
  const required = Math.ceil(total * 0.8);
  return {items, correct, total, required, percent:total ? correct / total * 100 : 0, passed:total > 0 && correct >= required};
}
if (typeof module !== 'undefined' && module.exports) module.exports = {shuffled, gradeResponses};

if (typeof document !== 'undefined') {
  const questions = window.EMBOLIE_QUESTIONS;
  const main = document.querySelector('#main');
  const areaInfo = {
    anatomie:{name:'Anatomie & Kreislauf', short:'Anatomie', page:37, pages:'18–19 und 37', tip:'Verfolgen Sie den Blutweg vom Bein über das rechte Herz zur Lunge. Unterscheiden Sie Belüftung und Durchblutung.'},
    embolie:{name:'Lungenembolie verstehen', short:'Lungenembolie', page:37, pages:'37–38', tip:'Wiederholen Sie die Entstehung und Folgen einer Lungenembolie. Unterscheiden Sie Antikoagulation und Thrombolyse.'},
    pflege:{name:'Beobachten & handeln', short:'Pflege', page:37, pages:'37–38', tip:'Wiederholen Sie Warnzeichen und das sichere Handeln im Notfall. Trennen Sie die Akutsituation von der späteren Prophylaxe.'}
  };
  let current = 0, answers = {}, optionOrders = {}, attempt = 0, finished = false;
  const esc = text => String(text).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const percentText = value => new Intl.NumberFormat('de-CH',{maximumFractionDigits:1}).format(value);
  const lungArt = `<svg viewBox="0 0 420 420" role="img" aria-label="Schematische Lunge mit verzweigten Atemwegen"><path d="M189 105C160 75 137 94 109 121C70 157 48 220 52 283C55 329 104 348 158 321C185 308 191 279 191 242Z" fill="#8bc8cc" stroke="#0b3b4a" stroke-width="5"/><path d="M231 105C260 75 283 94 311 121C350 157 372 220 368 283C365 329 316 348 262 321C235 308 229 279 229 242Z" fill="#8bc8cc" stroke="#0b3b4a" stroke-width="5"/><path d="M210 44V168M210 153L143 208M210 153L277 208M143 208L104 254M143 208L160 270M277 208L316 254M277 208L260 270M109 248L80 265M109 248L117 291M161 261L143 296M308 248L339 265M308 248L301 291M259 261L277 296" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/><path d="M210 44V168M210 153L143 208M210 153L277 208M143 208L104 254M143 208L160 270M277 208L316 254M277 208L260 270" fill="none" stroke="#146f80" stroke-width="6" stroke-linecap="round"/><path d="M68 362Q210 295 352 362" fill="none" stroke="#d94b34" stroke-width="9" stroke-linecap="round"/><circle cx="325" cy="82" r="22" fill="#fff"/><text x="325" y="89" text-anchor="middle" font-family="Arial" font-size="20" fill="#146f80">O₂</text><circle cx="83" cy="76" r="16" fill="#d94b34" opacity=".8"/></svg>`;
  const diagrams = {perfusion:`<svg viewBox="0 0 660 320" role="img" aria-label="Vereinfachtes Schema: Ein offener Atemweg mündet in eine Alveole. Ein Blutgefäss führt von links zum umgebenden Kapillarnetz. Ein Gerinnsel liegt vor diesem Netz im Lungenarterienast."><defs><marker id="blood-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#146f80"/></marker></defs><path d="M315 30V78C245 82 224 159 263 207C291 247 369 247 397 207C436 159 415 82 345 78V30" fill="#e2f2f2" stroke="#146f80" stroke-width="5"/><path d="M330 28V98" stroke="#146f80" stroke-width="4" marker-end="url(#blood-arrow)"/><path d="M50 160H150Q201 160 213 211Q232 276 330 282Q428 276 447 211Q459 160 510 160H610" fill="none" stroke="#b6cbd0" stroke-width="22"/><path d="M50 160H101" fill="none" stroke="#146f80" stroke-width="22"/><path d="M36 125H86" stroke="#146f80" stroke-width="4" marker-end="url(#blood-arrow)"/><ellipse cx="117" cy="160" rx="16" ry="21" fill="#d94b34" stroke="#933b30" stroke-width="3"/><path d="M132 179L157 212M433 253L505 278" stroke="#52717b" stroke-width="2"/><g font-family="Arial" font-size="18" fill="#193d47"><text x="330" y="20" text-anchor="middle">Atemluft</text><text x="330" y="159" text-anchor="middle">Alveole</text><text x="24" y="238">Lungenarterienast</text><text x="153" y="215">Gerinnsel</text><text x="507" y="284">Kapillaren</text></g></svg>`};
  const diagramCaptions = {perfusion:'Offener Atemweg zur Alveole; davorliegender Lungenarterienast mit Gerinnsel (Koralle); Kapillarnetz um die Alveole.'};
  function moveFocus() { main.focus({preventScroll:true}); window.scrollTo({top:0, behavior:'instant'}); }
  function home() {
    main.innerHTML = `<section class="hero"><div class="hero-copy"><p class="eyebrow">B4 · Ihr Weg zum Fachgespräch</p><h1>Lungenembolie verstehen.<br><span>Wissen vernetzen.</span></h1><p class="intro">Wie kann ein Gerinnsel im Bein die Atmung gefährden? Begleiten Sie Frau Terosa durch 15 Fragen.</p><div class="metrics"><div class="metric"><strong>15</strong><span>Fragen</span></div><div class="metric"><strong>80 %</strong><span>Ihr Ziel</span></div><div class="metric"><strong>15–20 Min.</strong><span>Orientierung, kein Zeitlimit</span></div></div><button class="primary" id="start">Wissenscheck starten</button><p class="start-note">Eine passende Antwort pro Frage. 12 richtige Antworten führen zum Fachgespräch.</p></div><div class="hero-art">${lungArt}<span class="art-tag one">Anatomie trifft Alltag</span><span class="art-tag two">Verstehen statt auswendig lernen</span></div></section><section class="how" aria-label="So funktioniert der Wissenscheck"><div class="how-card"><span class="step">1</span><h3>Selbstständig beantworten</h3><p>Bearbeiten Sie zunächst alle Fragen ohne Unterlagen. Ihre Antworten können Sie vor der Auswertung ändern.</p></div><div class="how-card"><span class="step">2</span><h3>Rückmeldung nutzen</h3><p>Am Schluss sehen Sie Ihren Prozentwert, Erklärungen und die Bereiche, die Sie nochmals üben sollten.</p></div><div class="how-card"><span class="step">3</span><h3>Zum Fachgespräch</h3><p>Ab 80 % dürfen Sie zur Lehrperson. Darunter: gezielt wiederholen und einen neuen Versuch starten.</p></div></section><div class="case-intro"><strong>Ihr Fall: Frau Terosa, 73 Jahre.</strong> Die Bewohnerin eines Pflegeheims lebt mit einer leichten Demenz. Sie bekommt plötzlich Atemnot und Schmerzen im Brustkorb. Das rechte Bein ist geschwollen, warm und schmerzhaft. Es besteht der Verdacht auf eine Lungenembolie. Weitere Angaben finden Sie bei den einzelnen Fragen.</div>`;
    document.querySelector('#start').addEventListener('click', startAttempt);
  }
  function startAttempt() {
    current = 0; answers = {}; optionOrders = {}; attempt++; finished = false;
    for (const q of questions) optionOrders[q.id] = shuffled(q.options.map((_,i) => i));
    renderQuestion();
  }
  function renderQuestion() {
    const q = questions[current], answered = Object.keys(answers).length;
    const figure = q.diagram && diagrams[q.diagram] ? `<figure class="diagram">${diagrams[q.diagram]}<figcaption>${esc(diagramCaptions[q.diagram] || '')}<span>Schematische Darstellung · nicht massstabsgetreu</span></figcaption></figure>` : '';
    main.innerHTML = `<div class="worktop"><p class="eyebrow">Lungenembolie · Wissen verbinden</p><span class="counter">Frage ${current+1} von ${questions.length} · Versuch ${attempt}</span></div><progress max="${questions.length}" value="${answered}" aria-label="Beantwortete Fragen">${answered} von ${questions.length}</progress><div class="quiz-layout"><section class="question-card"><span class="area-tag">${esc(areaInfo[q.area].name)}</span><h1 id="question-title">${esc(q.title)}</h1><p class="stem" id="question-stem">${esc(q.stem)}</p>${figure}<p class="instruction" id="choice-instruction">Wählen Sie genau eine Antwort.</p><fieldset class="answers" aria-labelledby="question-title question-stem" aria-describedby="choice-instruction"><legend class="sr-only">Antwortmöglichkeiten</legend>${optionOrders[q.id].map((value,i)=>`<label class="option"><input type="radio" name="answer" value="${value}" ${answers[q.id] === value ? 'checked' : ''}><span class="option-letter" aria-hidden="true">${String.fromCharCode(65+i)}</span><span>${esc(q.options[value])}</span></label>`).join('')}</fieldset><p class="error" id="error" role="alert"></p><div class="actions"><button class="secondary" id="previous" ${current===0 ? 'disabled' : ''}>Zurück</button><button class="primary" id="next">${current===questions.length-1 ? 'Ergebnis anzeigen' : 'Weiter'}</button></div></section><aside class="sidebar"><h2>Frau Terosa</h2><p>73 Jahre · Leichte Demenz<br>Verdacht auf Lungenembolie</p><hr><span class="goal">80 %</span><p>Mindestens 12 von 15 Fragen richtig: Dann geht es zum Fachgespräch.</p><hr><p class="small">Nehmen Sie sich Zeit. Die Erklärungen erhalten Sie am Ende. Bis dahin können Sie zurückgehen und Ihre Auswahl ändern.</p></aside></div>`;
    main.querySelectorAll('input[name="answer"]').forEach(input=>input.addEventListener('change',()=>{answers[q.id] = Number(input.value); document.querySelector('#error').textContent=''; main.querySelector('progress').value=Object.keys(answers).length;}));
    document.querySelector('#previous').addEventListener('click',()=>{if(current>0){current--;renderQuestion();}});
    document.querySelector('#next').addEventListener('click',()=>{
      if (!Number.isInteger(answers[q.id])) {document.querySelector('#error').textContent='Bitte wählen Sie zuerst eine Antwort.';return;}
      if (current<questions.length-1){current++;renderQuestion();}
      else if (questions.every(item=>Number.isInteger(answers[item.id]))) {finished=true;renderResult();}
    });
    moveFocus();
  }
  function renderResult() {
    if(!finished) return;
    const result = gradeResponses(questions,answers);
    const headline = result.passed ? 'Geschafft!' : 'Noch nicht am Ziel.';
    const message = result.passed ? 'Gehen Sie nun zum Fachgespräch zu Ihrer Lehrperson.' : 'Leider noch zu wenig. Versuchen Sie es noch einmal. Sie benötigen mindestens 80 % richtig beantwortete Fragen, um zum Fachgespräch gehen zu können.';
    const areas = Object.entries(areaInfo).map(([key, info]) => {
      const items=result.items.filter(q=>q.area===key), correct=items.filter(q=>q.correct).length, rate=correct/items.length*100;
      return `<article class="area-card"><h3>${esc(info.name)}</h3><span class="area-score">${correct}/${items.length}</span><p>${rate>=80 ? 'Gut gelungen. Prüfen Sie, ob Sie die Zusammenhänge auch in eigenen Worten erklären können.' : esc(info.tip)}</p>${key === 'pflege' ? '<p class="small">Die passenden Lehrmittelstellen finden Sie unten bei den einzelnen Fragen.</p>' : `<a href="https://app.edubase.ch/#doc/60580/${info.page}" target="_blank" rel="noopener">Lehrmittel · S. ${info.pages}</a>`}</article>`;
    }).join('');
    main.innerHTML=`<section class="result-head" aria-labelledby="result-title"><div class="score-ring" style="--score:${result.percent}" role="img" aria-label="${percentText(result.percent)} Prozent richtig"><div class="score-text"><strong>${percentText(result.percent)} %</strong><span>${result.correct} von ${result.total} richtig</span></div></div><div><span class="status ${result.passed?'':'retry'}">${result.passed?'Ziel erreicht · Fachgespräch':'Erneut üben'}</span><h1 id="result-title">${headline}</h1><p id="result-message">${message}</p><p class="result-subtitle">${result.passed ? 'Zeigen Sie Ihrer Lehrperson dieses Ergebnis.' : 'Nutzen Sie zuerst die Erklärungen unten und wiederholen Sie die passenden Lehrmittelstellen.'} Versuch ${attempt} · Ziel: ${result.required}/${result.total} richtig.</p></div></section><section class="areas" aria-label="Ihre Ergebnisse nach Themen">${areas}</section><section class="reflection"><h2>${result.passed?'Vorbereitung auf Ihr Fachgespräch':'Ihr nächster Lernschritt'}</h2><p>${result.passed?'Erklären Sie in eigenen Worten: Wie gelangt ein Gerinnsel vom Bein in die Lunge? Warum ist rasche Hilfe wichtig, und was verändert sich nach der Stabilisierung?':'Öffnen Sie die Fragen, bei denen Sie noch unsicher waren. Erklären Sie danach ohne Unterlagen, weshalb die richtige Antwort passt. Starten Sie anschliessend den vollständigen Wissenscheck erneut.'}</p></section><div class="review-toolbar"><h2>Ihre Antworten im Rückblick</h2><label><input type="checkbox" id="only-errors" ${result.correct<result.total?'checked':''}> Nur Fehler anzeigen</label></div><section class="review-list" id="review-list" aria-label="Antworten und Erklärungen"></section><div class="result-actions"><button class="primary" id="retry">Erneut versuchen</button><button class="secondary" id="print">Ergebnis drucken / als PDF sichern</button></div><p class="small">Jeder Versuch beginnt mit allen 15 Fragen und neu angeordneten Antwortmöglichkeiten. Jede Frage zählt gleich viel.</p>`;
    const updateReview=()=>{
      const onlyErrors=document.querySelector('#only-errors').checked;
      document.querySelector('#review-list').innerHTML = questions.map((q,i)=>{
        const correct=answers[q.id]===q.correct;
        if(onlyErrors&&correct)return '';
        return `<details class="review ${correct?'':'wrong'}"><summary><span class="flag">${correct?'Richtig':'Noch üben'}</span><span>${i+1}. ${esc(q.title)}</span></summary><div class="review-body"><p>${esc(q.stem)}</p><p><span class="answer-label">Ihre Antwort</span>${esc(q.options[answers[q.id]])}</p>${correct?'':`<p class="correct-answer"><span class="answer-label">Richtige Antwort</span>${esc(q.options[q.correct])}</p>`}<p class="explanation">${esc(q.explanation)}</p><a href="https://app.edubase.ch/#doc/${q.bookDoc || 60580}/${q.page}" target="_blank" rel="noopener">Im Lehrmittel nachlesen · ${esc(q.bookLabel || 'Band 3, B Teil 2')}, S. ${q.page}</a></div></details>`;
      }).join('') || '<p>In diesem Versuch haben Sie alle Fragen richtig beantwortet.</p>';
    };
    document.querySelector('#only-errors').addEventListener('change',updateReview);updateReview();
    document.querySelector('#retry').addEventListener('click',startAttempt);
    document.querySelector('#print').addEventListener('click',()=>window.print());
    moveFocus();
  }
  const dialog = document.querySelector('#sources-dialog');
  document.querySelector('#sources-button').addEventListener('click',()=>{document.querySelector('#source-correction').hidden = !finished;dialog.showModal();});
  document.querySelector('#close-sources').addEventListener('click',()=>dialog.close());
  if(!Array.isArray(questions)||questions.length!==15){main.innerHTML='<h1>Die Fragen konnten nicht geladen werden.</h1><p>Bitte laden Sie die Seite erneut.</p>';}
  else home();
}
