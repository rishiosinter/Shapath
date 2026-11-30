// Shapath — main app logic
(function () {
  'use strict';

  const state = {
    uiLang: 'hi',
    voiceLang: 'hi-IN',
    recognition: null,
    listening: false,
    speaking: true,
    docType: null,
    fields: {},
    queue: [],
    currentField: null,
    awaitingAnswer: false,
    stage: 'idle', // idle | confirming | collecting | review
    pendingType: null,
    apiKey: localStorage.getItem('shapath_apikey') || '',
    useAI: false,
  };
  window.SHAPATH_STATE = state;

  // ---------- helpers ----------
  const $ = (id) => document.getElementById(id);
  const t = (k) => window.SHAPATH_T(k);

  function setStage(s) { state.stage = s; renderStatus(); }

  function renderStatus() {
    const micBtn = $('micBtn');
    const micLabel = $('micLabel');
    const statusDot = $('statusDot');
    if (state.listening) {
      micBtn.classList.add('listening');
      micLabel.textContent = t('stopMic');
      statusDot.textContent = t('listening');
      statusDot.classList.add('live');
    } else {
      micBtn.classList.remove('listening');
      micLabel.textContent = t('startMic');
      statusDot.textContent = t('notListening');
      statusDot.classList.remove('live');
    }
  }

  function speak(text) {
    if (!state.speaking) return;
    try {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = state.voiceLang;
      // pick a voice matching lang
      const voices = window.speechSynthesis.getVoices();
      const v = voices.find(v => v.lang === state.voiceLang) || voices.find(v => v.lang.startsWith(state.voiceLang.split('-')[0]));
      if (v) u.voice = v;
      u.rate = 0.95;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
    } catch (e) { /* ignore */ }
  }

  function addChat(role, text) {
    const box = $('chatBox');
    const div = document.createElement('div');
    div.className = 'chat-msg ' + role;
    div.textContent = text;
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
  }

  function todayStr() {
    const d = new Date();
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = d.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  }

  // ---------- extraction (rule-based) ----------
  const FIELD_PATTERNS = {
    phone: /\b[6-9]\d{9}\b/,
    email: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/,
    aadhaar: /\b\d{4}\s?\d{4}\s?\d{4}\b/,
    pan: /\b[A-Z]{5}\d{4}[A-Z]\b/,
  };

  function extractCommon(text, fields, tmpl) {
    const out = { ...fields };
    const mPhone = text.match(FIELD_PATTERNS.phone);
    if (mPhone && !out.phone) out.phone = mPhone[0];
    const mEmail = text.match(FIELD_PATTERNS.email);
    if (mEmail && !out.email) out.email = mEmail[0];
    if (!tmpl || tmpl.id !== 'lost_document') {
      const mAad = text.match(FIELD_PATTERNS.aadhaar);
      if (mAad && !out.id_number) out.id_number = mAad[0];
      const mPan = text.match(FIELD_PATTERNS.pan);
      if (mPan && !out.id_number) out.id_number = mPan[0];
    }
    // date: if says "aaj" / "today"
    if (/\b(aaj|today|aaj ki)\b/i.test(text) && !out.date) out.date = todayStr();
    return out;
  }

  function detectDocType(text) {
    const low = text.toLowerCase();
    // Priority rules for distinctive terms
    if (/\b(khoya|lost|gum gaya|missing|chori|stolen|duplicate)\b/.test(low)) return window.SHAPATH_TEMPLATES.find(t => t.id === 'lost_document');
    if (/\b(rti|right to information|suchana ka adhikar)\b/.test(low)) return window.SHAPATH_TEMPLATES.find(t => t.id === 'rti');
    if (/naam/.test(low) && /galat|correction|sudhaar|shuddhi|spelling/.test(low)) return window.SHAPATH_TEMPLATES.find(t => t.id === 'name_correction');
    let best = null, bestScore = 0;
    for (const tmpl of window.SHAPATH_TEMPLATES) {
      let score = 0;
      for (const kw of tmpl.keywords) {
        if (low.includes(kw.toLowerCase())) score += kw.length;
      }
      if (score > bestScore) { bestScore = score; best = tmpl; }
    }
    if (bestScore < 3) return null;
    return best;
  }

  // Simple name extraction patterns
  function extractNames(text, tmpl, fields) {
    const out = { ...fields };
    // "mera naam X hai" / "my name is X" / "naam: X"
    const namePatterns = [
      /mera naam\s+(.+?)(?=\s+(?:hai|hoon|hun)\b|$)/i,
      /my name is\s+([A-Za-z\s]{2,40})/i,
      /naam\s*[:\-]\s*([A-Za-z\u0900-\u097F][A-Za-z\u0900-\u097F\s]{1,40})/i,
      /i am\s+([A-Za-z\s]{2,40})/i,
    ];
    for (const p of namePatterns) {
      const m = text.match(p);
      if (m && !out.deponent_name && !out.applicant_name) {
        const nm = m[1].trim().replace(/[,.;].*$/, '').trim();
        if (nm.length >= 2 && nm.length <= 45) {
          const key = tmpl.fields.find(f => f.key === 'deponent_name' || f.key === 'applicant_name');
          if (key) out[key.key] = nm;
        }
      }
    }
    // father's name
    const fatherPatterns = [
      /pita ka naam\s+(.+?)(?=\s+(?:hai|hoon|hun)\b|$)/i,
      /father'?s? name\s+([A-Za-z\s]{2,40})/i,
      /pita\s*[:\-]\s*([A-Za-z\u0900-\u097F][A-Za-z\u0900-\u097F\s]{1,40})/i,
    ];
    for (const p of fatherPatterns) {
      const m = text.match(p);
      if (m && !out.father_name) {
        const nm = m[1].trim().replace(/[,.;].*$/, '').trim();
        if (nm.length >= 2 && nm.length <= 45) out.father_name = nm;
      }
    }
    // age
    const ageM = text.match(/umar\s*(\d{1,3})/i) || text.match(/age\s*(\d{1,3})/i) || text.match(/(\d{1,3})\s*(saal|years?|varsh)/i);
    if (ageM && !out.age) out.age = ageM[1];
    // place/city: "city X" / "main X mein hoon"
    // wrong/correct name for name correction
    if (tmpl.id === 'name_correction') {
      const wrongM = text.match(/galat naam\s*"?([A-Za-z\u0900-\u097F\s]{2,30}?)(?=\s*(?:hai|,|sahi|galat|$))/i) || text.match(/naam\s+([A-Za-z\u0900-\u097F\s]{2,30}?)\s+galat\b/i) || text.match(/wrongly\s+([A-Za-z\s]{2,30})/i);
      if (wrongM && !out.wrong_name) out.wrong_name = wrongM[1].trim().replace(/[,.;].*$/, '').trim();
      const correctM = text.match(/sahi naam\s*"?([A-Za-z\u0900-\u097F\s]{2,30}?)(?=\s*(?:hai|,|document|galat|$))/i) || text.match(/correct name\s+([A-Za-z\s]{2,30})/i);
      if (correctM && !out.correct_name) out.correct_name = correctM[1].trim().replace(/[,.;].*$/, '').trim();
      const msM = text.match(/\b(\d{1,2}(?:th|st|nd|rd)?\s*marksheet)\b/i);
      if (msM && !out.document_name) out.document_name = msM[1].trim();
      else {
        const docTerms = ['degree','diploma','passport','aadhaar','pan card','driving license','birth certificate','transfer certificate','leaving certificate','marksheet','certificate'];
        let foundDoc = null;
        const low = text.toLowerCase();
        for (const term of docTerms) { if (low.includes(term)) { foundDoc = term; break; } }
        if (foundDoc && !out.document_name) out.document_name = foundDoc;
      }
    }
    // template-specific extraction
    if (tmpl.id === 'address') {
      const oldM = text.match(/purana pata\s+(.+?)(?=,?\s*naya pata|$)/i) || text.match(/old address\s+(.+?)(?=,?\s*new address|$)/i);
      if (oldM && !out.old_address) out.old_address = oldM[1].trim().replace(/,$/, '').trim();
      const newM = text.match(/naya pata\s+(.+?)(?=,?\s*(?:karan|reason|aaj)|$)/i) || text.match(/new address\s+(.+?)(?=,?\s*reason|$)/i);
      if (newM && !out.new_address) out.new_address = newM[1].trim().replace(/,$/, '').trim();
      const reasonM = text.match(/karan\s+(.+?)(?=,?\s*aaj|$)/i) || text.match(/reason\s+(.+?)$/i);
      if (reasonM && !out.reason) out.reason = reasonM[1].trim();
    }
    if (tmpl.id === 'rti') {
      const authM = text.match(/department\s+(.+?)(?=\s+se\b|,|$)/i) || text.match(/office\s+(.+?)(?=,|$)/i);
      if (authM && !out.authority) out.authority = authM[1].trim().replace(/,$/, '').replace(/\s+se$/i, '').trim();
      const infoM = text.match(/jaankari\s+(?:chahiye\s+)?(.+?)(?=,?\s*(?:mera|aaj|phone|$))/i) || text.match(/information\s+(.+?)(?=,?\s*aaj|$)/i);
      if (infoM && !out.info_sought) out.info_sought = infoM[1].trim();
      const periodM = text.match(/avadhi\s+(.+?)(?=,?\s*aaj|$)/i) || text.match(/period\s+(.+?)(?=,?\s*aaj|$)/i);
      if (periodM && !out.period) out.period = periodM[1].trim();
    }
    if (tmpl.id === 'lost_document') {
      const docTerms = ['PAN card','Aadhaar card','passport','driving license','marksheet','degree','certificate','ration card','voter id','bank passbook'];
      const low = text.toLowerCase();
      let found = null;
      for (const term of docTerms) { if (low.includes(term.toLowerCase())) { found = term; break; } }
      if (found && !out.doc_type) out.doc_type = found;
      // document details: PAN number etc
      const panM = text.match(/\b[A-Z]{5}\d{4}[A-Z]\b/);
      if (panM && !out.doc_details) out.doc_details = panM[0];
      // circumstances: after 'wallet'/'gir gaya' etc. Capture tail after 'khoya hai'?
      const circM = text.match(/,\s*([^,]+),\s*aaj\b/i) || text.match(/(?:wallet|gir gaya|chori)[^.]*$/i);
      if (circM && !out.circumstances) out.circumstances = (circM[1] || circM[0]).trim();
    }
    if (tmpl.id === 'general') {
      const stmtM = text.match(/declare\s+karna\s+hai\s+ki\s+(.+?)(?=,?\s*aaj|$)/i) || text.match(/declare\s+(.+?)(?=,?\s*aaj|$)/i) || text.match(/statement\s+(.+?)(?=,?\s*aaj|$)/i);
      if (stmtM && !out.statement) out.statement = stmtM[1].trim();
    }
    // address extraction (generic)
    const addrM = text.match(/address\s+(.+?)(?=,|$)/i);
    if (addrM && !out.address && !out.old_address && !out.new_address) {
      let a = addrM[1].trim().replace(/,$/, '').trim();
      if (a.length >= 3 && a.length <= 80) out.address = a;
    }
    // place extraction
    const placeM = text.match(/aaj\s+([A-Za-z\u0900-\u097F]{2,30})(?:\s*$|,)/i) || text.match(/city\s+([A-Za-z\s]{2,30})/i) || text.match(/place\s+([A-Za-z\s]{2,30})/i);
    if (placeM && !out.place) {
      const pl = placeM[1].trim();
      if (pl.length >= 2 && pl.length <= 30) out.place = pl;
    }
    return out;
  }

  function extractFieldsRule(text, tmpl) {
    let fields = extractCommon(text, {}, tmpl);
    fields = extractNames(text, tmpl, fields);
    // address-ish: capture after "address" keyword? keep simple: if template has address and text has long phrase
    return fields;
  }

  async function extractFieldsAI(text, tmpl) {
    if (!state.apiKey) return null;
    try {
      const schema = tmpl.fields.map(f => `${f.key}: ${f.labelEn}`).join(', ');
      const prompt = `You are a field extractor for a legal document template. Extract values from the user's speech transcript and return ONLY a JSON object with keys among: ${schema}. Use null for missing. Do not invent. Transcript: """${text}"""`;
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + state.apiKey },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0,
          response_format: { type: 'json_object' }
        })
      });
      if (!res.ok) return null;
      const data = await res.json();
      const content = data.choices?.[0]?.message?.content;
      if (!content) return null;
      const obj = JSON.parse(content);
      // clean nulls
      const out = {};
      for (const k in obj) if (obj[k] !== null && obj[k] !== undefined && String(obj[k]).trim() !== '') out[k] = obj[k];
      return out;
    } catch (e) {
      console.warn('AI extract failed', e);
      return null;
    }
  }

  // ---------- conversation control ----------
  function resetAll() {
    state.docType = null;
    state.fields = {};
    state.queue = [];
    state.currentField = null;
    state.awaitingAnswer = false;
    state.pendingType = null;
    state.stage = 'idle';
    $('chatBox').innerHTML = '';
    $('reviewSection').classList.add('hidden');
    $('docPreview').classList.add('hidden');
    $('docOutput').innerHTML = '';
    renderStatus();
    addChat('bot', t('tagline') + ' ' + t('subtitle'));
    speak(t('tagline'));
  }

  function startCollecting(tmpl) {
    state.docType = tmpl.id;
    state.fields = state.fields || {};
    // merge pending extracted
    // build queue of missing required fields
    const missing = [];
    for (const f of tmpl.fields) {
      if (!state.fields[f.key] || !String(state.fields[f.key]).trim()) {
        missing.push(f.key);
      }
    }
    state.queue = missing;
    state.awaitingAnswer = false;
    state.currentField = null;
    if (missing.length === 0) {
      finishCollecting();
      return;
    }
    setStage('collecting');
    askNext();
  }

  function askNext() {
    if (state.queue.length === 0) {
      finishCollecting();
      return;
    }
    const key = state.queue.shift();
    state.currentField = key;
    state.awaitingAnswer = true;
    const tmpl = window.SHAPATH_getTemplate(state.docType);
    const field = tmpl.fields.find(f => f.key === key);
    const q = (state.uiLang === 'hi') ? field.qHi : field.qEn;
    addChat('bot', q);
    speak(q);
  }

  function handleAnswer(text) {
    if (!state.awaitingAnswer || !state.currentField) return false;
    const key = state.currentField;
    const tmpl = window.SHAPATH_getTemplate(state.docType);
    const field = tmpl.fields.find(f => f.key === key);
    let val = text.trim();
    if (key === 'date' && /^(aaj|today|aaj ki)$/i.test(val)) val = todayStr();
    if (key === 'id_number' && val && !/\d/.test(val)) val = '';
    // skip handling
    if (/^(skip|chodo|nahi|no)$/i.test(val)) val = '';
    // cleanup trailing punctuation
    val = val.replace(/[.!?]+$/, '').trim();
    state.fields[key] = val;
    state.awaitingAnswer = false;
    state.currentField = null;
    addChat('user', val || t('skip'));
    // confirm capture
    if (val) addChat('bot', `${t('extracted')}: ${field.labelHi || field.labelEn} = ${val}`);
    askNext();
    return true;
  }

  function finishCollecting() {
    setStage('review');
    state.awaitingAnswer = false;
    addChat('bot', t('done'));
    speak(t('done'));
    renderReview();
  }

  async function handleTranscript(text) {
    text = text.trim();
    if (!text) { addChat('bot', t('noSpeech')); return; }
    addChat('user', text);

    if (state.stage === 'review') {
      addChat('bot', t('reviewTitle') + ' — ' + t('edit') + '. ' + t('changeType') + ' / ' + t('reset'));
      return;
    }

    // If collecting and awaiting answer -> treat as answer
    if (state.stage === 'collecting' && state.awaitingAnswer) {
      handleAnswer(text);
      return;
    }

    // If confirming type
    if (state.stage === 'confirming') {
      if (/^(haan|yes|han|yeah|yep|correct|sahi)$/i.test(text)) {
        state.fields = state.fields || {};
        startCollecting(window.SHAPATH_getTemplate(state.pendingType));
        state.pendingType = null;
        return;
      } else if (/^(nahi|no|nope|galat)$/i.test(text)) {
        addChat('bot', t('selectDoc'));
        state.stage = 'idle';
        renderDocPicker();
        return;
      }
    }

    // Detect doc type
    let tmpl = detectDocType(text);
    // AI refine (optional)
    if (state.useAI && state.apiKey) {
      // try AI to detect? keep rule; AI only for fields
    }
    if (!tmpl) {
      addChat('bot', t('notUnderstood') + ' ' + t('selectDoc'));
      renderDocPicker();
      setStage('idle');
      return;
    }
    // extract fields
    state.pendingType = tmpl.id;
    state.fields = {};
    if (state.useAI && state.apiKey) {
      addChat('bot', t('thinking'));
      const ai = await extractFieldsAI(text, tmpl);
      if (ai) state.fields = { ...state.fields, ...ai };
    }
    const rule = extractFieldsRule(text, tmpl);
    for (const k in rule) if (rule[k] && !state.fields[k]) state.fields[k] = rule[k];
    // default date if missing
    if (!state.fields.date) state.fields.date = todayStr();

    // confirm
    const confirmMsg = `${t('confirmType')} "${(state.uiLang === 'hi') ? tmpl.nameHi : tmpl.nameEn}"?`;
    addChat('bot', confirmMsg);
    speak(confirmMsg);
    renderConfirmButtons(tmpl.id);
    state.stage = 'confirming';
  }

  function renderDocPicker() {
    const area = $('docPicker');
    area.innerHTML = '';
    area.classList.remove('hidden');
    const title = document.createElement('div');
    title.className = 'picker-title';
    title.textContent = t('selectDoc');
    area.appendChild(title);
    const grid = document.createElement('div');
    grid.className = 'picker-grid';
    for (const tmpl of window.SHAPATH_TEMPLATES) {
      const btn = document.createElement('button');
      btn.className = 'picker-btn';
      btn.textContent = (state.uiLang === 'hi') ? tmpl.nameHi : tmpl.nameEn;
      btn.onclick = () => {
        area.classList.add('hidden');
        state.pendingType = tmpl.id;
        state.fields = { date: todayStr() };
        const confirmMsg = `${t('confirmType')} "${(state.uiLang === 'hi') ? tmpl.nameHi : tmpl.nameEn}"?`;
        addChat('bot', confirmMsg);
        speak(confirmMsg);
        renderConfirmButtons(tmpl.id);
        state.stage = 'confirming';
      };
      grid.appendChild(btn);
    }
    area.appendChild(grid);
  }

  function renderConfirmButtons(tmplId) {
    const area = $('confirmArea');
    area.innerHTML = '';
    area.classList.remove('hidden');
    const yesBtn = document.createElement('button');
    yesBtn.className = 'btn primary';
    yesBtn.textContent = t('yes');
    yesBtn.onclick = () => {
      area.classList.add('hidden');
      $('docPicker').classList.add('hidden');
      startCollecting(window.SHAPATH_getTemplate(tmplId));
      state.pendingType = null;
    };
    const noBtn = document.createElement('button');
    noBtn.className = 'btn ghost';
    noBtn.textContent = t('no');
    noBtn.onclick = () => {
      area.classList.add('hidden');
      state.stage = 'idle';
      state.pendingType = null;
      renderDocPicker();
    };
    area.appendChild(yesBtn);
    area.appendChild(noBtn);
  }

  function renderReview() {
    const section = $('reviewSection');
    section.classList.remove('hidden');
    const tmpl = window.SHAPATH_getTemplate(state.docType);
    $('reviewTitle').textContent = t('reviewTitle') + ' — ' + ((state.uiLang === 'hi') ? tmpl.nameHi : tmpl.nameEn) + ' [' + tmpl.fields.length + ' fields]';
    const form = $('reviewForm');
    form.innerHTML = '';
    for (const f of tmpl.fields) {
      try {
        const row = document.createElement('div');
        row.className = 'field-row';
        const label = document.createElement('label');
        label.textContent = (state.uiLang === 'hi') ? f.labelHi : f.labelEn;
        if (f.required) label.innerHTML += ' <span class="req">*</span>';
        const input = document.createElement(f.key === 'statement' || f.key === 'info_sought' || f.key === 'circumstances' || f.key === 'reason' ? 'textarea' : 'input');
        if (input.tagName === 'INPUT') input.type = 'text';
        input.value = state.fields[f.key] || '';
        input.dataset.key = f.key;
        input.placeholder = f.required ? t('required') : t('optional');
        if (input.tagName === 'TEXTAREA') input.rows = 3;
        row.appendChild(label);
        row.appendChild(input);
        form.appendChild(row);
      } catch (e) { console.error('field err', f && f.key, e); }
    }
    $('reviewTitle').textContent = t('reviewTitle') + ' — ' + ((state.uiLang === 'hi') ? tmpl.nameHi : tmpl.nameEn);
    // next steps
    const ns = $('nextSteps');
    ns.innerHTML = '';
    const h = document.createElement('h3');
    h.textContent = t('nextSteps');
    ns.appendChild(h);
    const ul = document.createElement('ul');
    for (const s of tmpl.nextSteps) {
      const li = document.createElement('li');
      li.textContent = s;
      ul.appendChild(li);
    }
    ns.appendChild(ul);
    // disclaimer
    $('disclaimer').textContent = t('disclaimer');
    // render doc preview (empty until generate)
    $('docPreview').classList.add('hidden');
  }

  function collectReviewFields() {
    const form = $('reviewForm');
    const inputs = form.querySelectorAll('input, textarea');
    for (const inp of inputs) {
      state.fields[inp.dataset.key] = inp.value.trim();
    }
  }

  function generateDocument() {
    collectReviewFields();
    const tmpl = window.SHAPATH_getTemplate(state.docType);
    const lines = tmpl.render(state.fields);
    const out = $('docOutput');
    out.innerHTML = '';
    const docDiv = document.createElement('div');
    docDiv.className = 'doc-paper';
    for (const line of lines) {
      const el = document.createElement('div');
      el.className = 'doc-line ' + (line.type || 'para');
      el.textContent = line.text;
      docDiv.appendChild(el);
    }
    out.appendChild(docDiv);
    $('docPreview').classList.remove('hidden');
    addChat('bot', t('done'));
  }

  function printDocument() {
    collectReviewFields();
    generateDocument();
    window.print();
  }

  function copyText() {
    collectReviewFields();
    const tmpl = window.SHAPATH_getTemplate(state.docType);
    const lines = tmpl.render(state.fields);
    const text = lines.map(l => l.text).join('\n');
    navigator.clipboard.writeText(text).then(() => addChat('bot', 'Copied!')).catch(() => {});
  }

  function downloadTxt() {
    collectReviewFields();
    const tmpl = window.SHAPATH_getTemplate(state.docType);
    const lines = tmpl.render(state.fields);
    const text = lines.map(l => l.text).join('\n');
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${tmpl.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  // ---------- speech recognition ----------
  function initRecognition() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      $('micBtn').disabled = true;
      addChat('bot', t('micUnsupported'));
      return;
    }
    const rec = new SR();
    rec.continuous = false;
    rec.interimResults = true;
    rec.lang = state.voiceLang;
    rec.onresult = (e) => {
      let final = '', interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) final += t; else interim += t;
      }
      if (interim) $('interimText').textContent = interim;
      if (final) {
        $('interimText').textContent = '';
        handleTranscript(final);
      }
    };
    rec.onerror = (e) => {
      console.warn('SR error', e.error);
      state.listening = false;
      renderStatus();
      if (e.error === 'no-speech') addChat('bot', t('noSpeech'));
    };
    rec.onend = () => {
      state.listening = false;
      renderStatus();
      $('interimText').textContent = '';
    };
    state.recognition = rec;
  }

  function toggleMic() {
    if (!state.recognition) { initRecognition(); if (!state.recognition) return; }
    if (state.listening) {
      state.recognition.stop();
      state.listening = false;
      renderStatus();
    } else {
      state.recognition.lang = state.voiceLang;
      try {
        state.recognition.start();
        state.listening = true;
        renderStatus();
      } catch (e) { console.warn(e); }
    }
  }

  // ---------- wiring ----------
  function applyLang() {
    state.uiLang = $('uiLang').value;
    // voice lang mapping
    const map = { hi: 'hi-IN', en: 'en-IN', bn: 'bn-IN', ta: 'ta-IN', te: 'te-IN', mr: 'mr-IN', gu: 'gu-IN', kn: 'kn-IN', ml: 'ml-IN', pa: 'pa-IN', or: 'or-IN', ur: 'ur-IN' };
    state.voiceLang = map[$('voiceLang').value] || 'hi-IN';
    // update labels
    $('tagline').textContent = t('tagline');
    $('subtitle').textContent = t('subtitle');
    $('micLabel').textContent = state.listening ? t('stopMic') : t('startMic');
    $('statusDot').textContent = state.listening ? t('listening') : t('notListening');
    $('textInput').placeholder = t('typePlaceholder');
    $('sendBtn').textContent = t('send');
    $('resetBtn').textContent = t('reset');
  }

  function init() {
    // populate language selects
    const voiceLangs = [
      ['hi', 'Hindi'], ['en', 'English'], ['bn', 'Bengali'], ['ta', 'Tamil'], ['te', 'Telugu'],
      ['mr', 'Marathi'], ['gu', 'Gujarati'], ['kn', 'Kannada'], ['ml', 'Malayalam'],
      ['pa', 'Punjabi'], ['or', 'Odia'], ['ur', 'Urdu'],
    ];
    const vs = $('voiceLang');
    for (const [v, l] of voiceLangs) {
      const o = document.createElement('option');
      o.value = v; o.textContent = l; vs.appendChild(o);
    }
    vs.value = 'hi';

    const uiSel = $('uiLang');
    uiSel.value = 'hi';

    $('micBtn').addEventListener('click', toggleMic);
    $('sendBtn').addEventListener('click', () => {
      const v = $('textInput').value.trim();
      if (v) { $('textInput').value = ''; handleTranscript(v); }
    });
    $('textInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); $('sendBtn').click(); }
    });
    $('resetBtn').addEventListener('click', resetAll);
    document.querySelectorAll('.chip').forEach(c => {
      c.addEventListener('click', () => {
        $('textInput').value = c.dataset.text || '';
        $('textInput').focus();
      });
    });
    $('changeTypeBtn').addEventListener('click', () => {
      state.stage = 'idle';
      renderDocPicker();
    });
    $('genBtn').addEventListener('click', generateDocument);
    $('printBtn').addEventListener('click', printDocument);
    $('copyBtn').addEventListener('click', copyText);
    $('downloadBtn').addEventListener('click', downloadTxt);
    $('uiLang').addEventListener('change', applyLang);
    $('voiceLang').addEventListener('change', applyLang);

    // AI settings
    $('apiKeyInput').value = state.apiKey;
    $('saveKeyBtn').addEventListener('click', () => {
      state.apiKey = $('apiKeyInput').value.trim();
      localStorage.setItem('shapath_apikey', state.apiKey);
      state.useAI = !!state.apiKey;
      $('aiToggle').checked = state.useAI;
      addChat('bot', state.apiKey ? t('aiMode') : t('ruleMode'));
    });
    $('clearKeyBtn').addEventListener('click', () => {
      state.apiKey = '';
      localStorage.removeItem('shapath_apikey');
      $('apiKeyInput').value = '';
      state.useAI = false;
      $('aiToggle').checked = false;
      addChat('bot', t('ruleMode'));
    });
    $('aiToggle').addEventListener('change', (e) => {
      state.useAI = e.target.checked && !!state.apiKey;
      if (e.target.checked && !state.apiKey) { e.target.checked = false; addChat('bot', t('apiKeyLabel')); }
    });
    state.useAI = !!state.apiKey;
    $('aiToggle').checked = state.useAI;

    // voice reply toggle
    $('voiceToggle').addEventListener('change', (e) => { state.speaking = e.target.checked; });

    initRecognition();
    applyLang();
    resetAll();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
