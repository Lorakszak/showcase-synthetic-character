// Page behaviour. Theme toggle, the raw/final slider drag and nav scroll-spy come from theme.js.
'use strict';
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- lightbox: images with [data-lb], grouped by the nearest [data-lb-group] ---------- */
  const box = $('#lbx'), boxImg = $('#lbxImg');
  let list = [], idx = 0;
  const fullOf = (im) => im.dataset.full || im.currentSrc || im.src;
  const open = (group, i) => { list = group; idx = i; boxImg.src = fullOf(list[idx]); boxImg.alt = list[idx].alt || ''; box.classList.add('on'); $('#lbxX').focus(); };
  const close = () => { box.classList.remove('on'); boxImg.removeAttribute('src'); };
  const step = (d) => { idx = (idx + d + list.length) % list.length; boxImg.src = fullOf(list[idx]); boxImg.alt = list[idx].alt || ''; };
  $$('[data-lb]').forEach((im) => {
    im.addEventListener('click', () => {
      const g = im.closest('[data-lb-group]');
      const group = g ? $$('[data-lb]', g) : [im];
      open(group, group.indexOf(im));
    });
  });
  $('#lbxX').addEventListener('click', close);
  $('#lbxPrev').addEventListener('click', (e) => { e.stopPropagation(); step(-1); });
  $('#lbxNext').addEventListener('click', (e) => { e.stopPropagation(); step(1); });
  box.addEventListener('click', (e) => { if (e.target === box) close(); });
  document.addEventListener('keydown', (e) => {
    if (!box.classList.contains('on')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  });

  /* ---------- raw vs final: scene picker loads a pair into the slider ---------- */
  const cmp = $('#scene-compare');
  if (cmp) {
    const after = $(':scope > img', cmp), before = $('.compare__top img', cmp), cap = $('#sceneCap');
    const picks = $$('.picker button');
    const choose = (b) => {
      after.src = b.dataset.after; after.width = +b.dataset.w; after.height = +b.dataset.h;
      before.src = b.dataset.before;
      after.alt = `Scene ${b.dataset.scene}, final`; before.alt = `Scene ${b.dataset.scene}, raw generation`;
      cmp.style.setProperty('--pos', '50%');
      cmp.setAttribute('aria-valuenow', '50');
      if (cap) cap.textContent = `Scene ${b.dataset.scene}`;
      picks.forEach((x) => { const on = x === b; x.classList.toggle('is-active', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    };
    picks.forEach((b) => b.addEventListener('click', () => choose(b)));
    // keyboard: arrow keys move the divider
    cmp.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      const cur = parseFloat(getComputedStyle(cmp).getPropertyValue('--pos')) || 50;
      const next = Math.max(0, Math.min(100, cur + (e.key === 'ArrowRight' ? 5 : -5)));
      cmp.style.setProperty('--pos', next + '%');
      cmp.setAttribute('aria-valuenow', String(Math.round(next)));
    });
  }

  /* ---------- photo sessions: one Graded / Generated toggle switches the whole session ---------- */
  $$('[data-session]').forEach((s) => {
    const btns = $$('.seg button', s);
    const set = (state) => {
      btns.forEach((b) => b.setAttribute('aria-pressed', b.dataset.state === state ? 'true' : 'false'));
      $$('img[data-graded]', s).forEach((im) => {
        im.src = im.dataset[state];
        im.alt = im.alt.replace(/(graded|generated)$/, state);
      });
      $$('.shot__state', s).forEach((t) => { t.textContent = state; });
    };
    btns.forEach((b) => b.addEventListener('click', () => set(b.dataset.state)));
  });

})();
