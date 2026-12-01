// Optional, opt-in sharing of classified images plus metadata to help retrain the model.
// Nothing is sent unless the visitor ticks the consent box and presses Share.
(function () {
  const cfg = window.OVARY_CONTRIBUTE || {};
  const section = document.getElementById('contribute');
  if (!section || !cfg.SUPABASE_URL || !cfg.SUPABASE_ANON_KEY || !window.__ovaryRows) return;
  document.querySelectorAll('[data-share-link]').forEach(el => el.hidden = false);

  const css = document.createElement('style');
  css.textContent = `
  #contribute { border: 1px solid var(--border); border-radius: 12px; padding: 18px 16px; margin-top: 28px; background: var(--surface); }
  #contribute h2 { font-size: 1.1rem; margin: 0 0 4px; }
  #contribute .lead { color: var(--muted); margin: 0 0 14px; font-size: .92rem; }
  #contribute .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px 16px; }
  #contribute label.f { display: flex; flex-direction: column; gap: 4px; font-size: .88rem; font-weight: 600; }
  #contribute label.f small { font-weight: 400; color: var(--muted); }
  #contribute input[type=text], #contribute input[type=number], #contribute input[type=email], #contribute select, #contribute textarea {
    font: inherit; font-weight: 400; padding: 7px 9px; border: 1px solid var(--border); border-radius: 6px; background: var(--bg); color: var(--text); width: 100%; }
  #contribute .pair { display: flex; gap: 6px; } #contribute .pair > :first-child { flex: 1; } #contribute .pair select { width: auto; }
  #contribute fieldset { border: 0; padding: 0; margin: 0; } #contribute legend { font-size: .88rem; font-weight: 600; margin-bottom: 4px; padding: 0; }
  #contribute .radios { display: flex; gap: 14px; flex-wrap: wrap; font-size: .9rem; }
  #contribute .full { grid-column: 1 / -1; }
  #contribute .consent { display: flex; gap: 10px; align-items: flex-start; font-size: .88rem; margin: 16px 0 12px; }
  #contribute .consent input { margin-top: 4px; }
  #contribute .cempty { background: #fff6f8; border: 1px dashed var(--vbm-maroon, #790033); border-radius: 7px; padding: 10px 12px; font-size: .9rem; margin: 0 0 12px; }
  #contribute { scroll-margin-top: 16px; }
  #contribute .msg { font-size: .9rem; margin-top: 10px; min-height: 1.3em; }
  #contribute .msg.ok { color: var(--fertile); } #contribute .msg.bad { color: var(--infertile); }
  #contribute details { margin: 10px 0 0; font-size: .85rem; color: var(--muted); }
  #contribute table.lbl { width: 100%; font-size: .88rem; } #contribute table.lbl select { width: auto; }
  `;
  document.head.appendChild(css);

  section.innerHTML = `
  <h2>Help improve the model (optional)</h2>
  <p class="lead">The model was trained on a few hundred images from a small number of labs. If you share your photos and a few details about the mosquitoes, they can be used to retrain and test future versions. Sharing is entirely optional. The classifier works the same either way.</p>
  <form id="cform" novalidate>
    <div class="grid">
      <label class="f">Species *<input type="text" name="species" list="species-list" required placeholder="e.g. Anopheles gambiae s.s."></label>
      <label class="f">Strain or colony<input type="text" name="strain" placeholder="e.g. Kisumu, Tiassalé, wild population"></label>
      <label class="f">Age at exposure<span class="pair"><input type="number" name="age_value" min="0" step="any" placeholder="e.g. 3"><select name="age_unit"><option>days</option><option>hours</option></select></span><small>Leave blank if unknown</small></label>
      <label class="f">Origin (country / place)<input type="text" name="origin" placeholder="e.g. Mwanza, Tanzania"></label>
      <label class="f">Generation<input type="text" name="generation" placeholder="e.g. F0, F1, colony"></label>
      <fieldset class="f"><legend>Lab or field *</legend><div class="radios">
        <label><input type="radio" name="setting" value="lab" required> Lab colony</label>
        <label><input type="radio" name="setting" value="field"> Field-collected</label>
        <label><input type="radio" name="setting" value="mixed"> Other / mixed</label></div></fieldset>
      <label class="f">Compound exposed to<input type="text" name="compound" placeholder="e.g. pyriproxyfen, none (control)"></label>
      <label class="f">Dose<span class="pair"><input type="text" name="dose_value" placeholder="e.g. 100"><select name="dose_unit"><option>µg/mL</option><option>mg/m²</option><option>%</option><option>ppm</option><option>other</option></select></span></label>
      <label class="f">Length of exposure<span class="pair"><input type="number" name="exposure_value" min="0" step="any" placeholder="e.g. 60"><select name="exposure_unit"><option>minutes</option><option>hours</option><option>days</option></select></span></label>
      <label class="f">Days from exposure to dissection<input type="number" name="days_to_dissection" min="0" step="any" placeholder="e.g. 3"></label>
      <label class="f full">Notes<textarea name="notes" rows="2" placeholder="Microscope, magnification, bioassay type (e.g. CDC bottle, WHO cone, tunnel), anything else useful"></textarea></label>
    </div>
    <details open><summary>Your own assessment of each image (very helpful if you know it)</summary>
      <div class="table-wrap"><table class="lbl"><thead><tr><th>File</th><th>Model said</th><th>Expert assessment</th></tr></thead><tbody id="clabels"></tbody></table></div>
    </details>
    <div class="grid" style="margin-top:14px">
      <label class="f">Your name<small>Optional, for acknowledgement</small><input type="text" name="contributor_name"></label>
      <label class="f">Institution<small>Optional</small><input type="text" name="institution"></label>
      <label class="f">Email<small>Optional, only used if we have questions about these images</small><input type="email" name="email"></label>
    </div>
    <label class="consent"><input type="checkbox" name="consent" required>
      <span>I took these photos or have permission to share them. I agree they can be stored and used by the Vector Biology Methods team to train, test and publish improved versions of this classifier, and that images and the details above (but not my email) may be shared openly with other researchers under a CC BY 4.0 licence.</span></label>
    <p class="cempty" id="cempty">To share, first add your photos using the box above. They are classified in your browser and then listed here, ready to share.</p>
    <button class="primary" type="submit" id="csubmit">Share <span id="ccount">0</span> image(s)</button>
    <div class="msg" id="cmsg" role="status"></div>
  </form>
  <datalist id="species-list"><option value="Anopheles gambiae s.s."><option value="Anopheles coluzzii"><option value="Anopheles arabiensis"><option value="Anopheles funestus s.s."><option value="Anopheles gambiae s.l."><option value="Anopheles funestus s.l."><option value="Anopheles stephensi"><option value="Aedes aegypti"><option value="Aedes albopictus"><option value="Culex quinquefasciatus"></datalist>`;

  const form = section.querySelector('#cform'), msg = section.querySelector('#cmsg'), btn = section.querySelector('#csubmit');
  const say = (t, cls) => { msg.textContent = t; msg.className = 'msg' + (cls ? ' ' + cls : ''); };
  const usable = () => window.__ovaryRows().filter(r => r.blob && !/^example-(fertile|infertile)\.jpg$/.test(r.file));

  function refresh() {
    const rows = usable();
    section.hidden = false;
    section.querySelector('#cempty').hidden = rows.length > 0;
    btn.disabled = rows.length === 0;
    section.querySelector('details').hidden = rows.length === 0;
    section.querySelector('#ccount').textContent = rows.length;
    const tb = section.querySelector('#clabels'), prev = {};
    tb.querySelectorAll('select').forEach(s => prev[s.dataset.i] = s.value);
    tb.innerHTML = '';
    rows.forEach((r, i) => {
      const tr = document.createElement('tr');
      tr.innerHTML = '<td class="name"></td><td></td><td><select data-i="' + i + '"><option value="">Not assessed</option><option value="fertile">Fertile (stage V)</option><option value="infertile">Infertile (stages I–IV)</option><option value="unclear">Unclear</option></select></td>';
      tr.cells[0].textContent = r.file; tr.cells[1].textContent = r.result + ' (' + (parseFloat(r.p) * 100).toFixed(0) + '% fertile)';
      if (prev[i]) tr.querySelector('select').value = prev[i];
      tb.appendChild(tr);
    });
  }
  document.addEventListener('ovary:results', refresh);
  refresh();

  const headers = { apikey: cfg.SUPABASE_ANON_KEY, Authorization: 'Bearer ' + cfg.SUPABASE_ANON_KEY };
  const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
  const num = (v) => v === '' || v == null ? null : Number(v);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(form), rows = usable();
    if (!rows.length) return say('Classify at least one image first.', 'bad');
    if (!fd.get('species') || !fd.get('setting')) return say('Please fill in the species and whether the mosquitoes are from the lab or the field.', 'bad');
    if (!fd.get('consent')) return say('Please tick the consent box to share.', 'bad');
    if (rows.length > cfg.MAX_IMAGES) return say('Please share at most ' + cfg.MAX_IMAGES + ' images at a time.', 'bad');
    const big = rows.find(r => r.blob.size > cfg.MAX_MB_PER_IMAGE * 1048576);
    if (big) return say(big.file + ' is larger than ' + cfg.MAX_MB_PER_IMAGE + ' MB.', 'bad');

    btn.disabled = true;
    const batch = uuid(), labels = {};
    section.querySelectorAll('#clabels select').forEach(s => labels[s.dataset.i] = s.value || null);
    const meta = {
      species: fd.get('species'), strain: fd.get('strain') || null,
      age_value: num(fd.get('age_value')), age_unit: fd.get('age_value') ? fd.get('age_unit') : null,
      origin: fd.get('origin') || null, generation: fd.get('generation') || null, setting: fd.get('setting'),
      compound: fd.get('compound') || null, dose_value: fd.get('dose_value') || null, dose_unit: fd.get('dose_value') ? fd.get('dose_unit') : null,
      exposure_value: num(fd.get('exposure_value')), exposure_unit: fd.get('exposure_value') ? fd.get('exposure_unit') : null,
      days_to_dissection: num(fd.get('days_to_dissection')), notes: fd.get('notes') || null,
      contributor_name: fd.get('contributor_name') || null, institution: fd.get('institution') || null, email: fd.get('email') || null,
      consent: true, consent_text_version: '2026-12-01', model_version: 'Res50_model_32 (tfjs f16)'
    };
    try {
      const records = [];
      for (let i = 0; i < rows.length; i++) {
        say('Uploading ' + (i + 1) + ' of ' + rows.length + '…');
        const r = rows[i], ext = (r.file.match(/\.[a-z0-9]{2,5}$/i) || ['.jpg'])[0].toLowerCase();
        const path = batch + '/' + String(i + 1).padStart(3, '0') + ext;
        const up = await fetch(cfg.SUPABASE_URL + '/storage/v1/object/' + cfg.BUCKET + '/' + path, {
          method: 'POST', headers: Object.assign({ 'Content-Type': r.blob.type || 'application/octet-stream', 'x-upsert': 'false' }, headers), body: r.blob });
        if (!up.ok) throw new Error('Image upload failed (' + up.status + ')');
        records.push(Object.assign({ batch_id: batch, image_path: path, original_filename: r.file,
          model_result: r.result.toLowerCase(), model_fertile_probability: Number(r.p), expert_label: labels[i] }, meta));
      }
      say('Saving details…');
      const ins = await fetch(cfg.SUPABASE_URL + '/rest/v1/' + cfg.TABLE, {
        method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json', Prefer: 'return=minimal' }, headers), body: JSON.stringify(records) });
      if (!ins.ok) throw new Error('Saving details failed (' + ins.status + ')');
      say('Thank you! ' + rows.length + ' image(s) shared. Reference: ' + batch.slice(0, 8), 'ok');
      form.querySelector('[name=consent]').checked = false;
    } catch (err) {
      console.error(err);
      say('Sorry, sharing failed: ' + err.message + '. Please try again later.', 'bad');
    } finally { btn.disabled = usable().length === 0; }
  });
})();
