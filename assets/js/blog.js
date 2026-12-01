/* still0nline — the log. Gets worse the deeper you read and the longer you stay. */
(function () {
  'use strict';
  const { S, U, V, T, Track, A, Art, CURSOR_SVG } = S0;
  const { ENTRIES, AFTER, PINNED, MUTATIONS, GUESTBOOK } = LOG;
  const $ = U.$, $$ = U.$$;
  const root = document.documentElement;
  const BASE_TITLE = 'still0nline';
  const AUTHOR = 'milkteeth_underthedoor';

  /* ---------------------------------------------------------- profile used by post templates */
  const P = {};
  function refreshP() {
    const now = new Date(), name = V.name;
    Object.assign(P, {
      name, nameEsc: U.esc(name),
      nameUrl: U.esc(encodeURIComponent((name || 'GUEST').toUpperCase().replace(/\s+/g, '_'))),
      city: U.esc(V.city), cityKnown: V.cityKnown,
      weekdayA: 'a ' + T.weekday(now), part: T.part(now.getHours()),
      deviceA: (/^[AEIOU]/i.test(V.device) ? 'an ' : 'a ') + V.device, touch: V.touch
    });
  }
  refreshP();

  /* ---------------------------------------------------------- rendering */
  const postsEl = $('#posts');
  const photos = []; // {canvas, cfg, views}
  const isoToday = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  function dateHeader(iso) {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  }
  const stars = n => '★'.repeat(n) + '☆'.repeat(5 - n);
  const countText = (n, fresh) => (n === 0 ? 'no comments' : n === 1 ? '1 comment' : n + ' comments') + (fresh ? ' <span class="new-badge">(1 new)</span>' : '');
  const commentHTML = c => `<li class="${c.me ? 'me' : ''}"><span class="who">${U.esc(c.who)}</span><span class="when">${U.esc(c.when)}</span><br>${U.esc(c.text)}</li>`;

  function lockHTML() {
    return `<div class="lock" id="lock">
  <p class="lock-title">This post is protected.</p>
  <p>The author hid the rest of this post behind a password. Readers have to say who they are.</p>
  <form id="lockForm" autocomplete="off">
    <label>Who's reading?<input id="lkName" required maxlength="32" value="${U.esc(V.name)}"></label>
    <label>Password<input id="lkCode" required spellcheck="false" autocapitalize="characters"></label>
    <button type="submit">Open post</button>
  </form>
  <p class="lock-msg" id="lockMsg" aria-live="polite"></p>
  <p class="lock-hint" id="lockHint"></p>
</div>`;
  }

  function postHTML(e, i, o = {}) {
    const time = e.time === '@now' ? T.clock() : e.time;
    const loc = typeof e.loc === 'function' ? e.loc() : e.loc;
    const metaBits = ['location: ' + U.esc(loc)];
    if (e.mood !== undefined) metaBits.push('current mood: ' + (U.esc(e.mood) || '<i>(blank)</i>'));
    if (e.listen) metaBits.push('listening to: ' + U.esc(e.listen));
    return `<article class="post${e.late ? ' late' : ''}${e.clue ? ' clue' : ''}${o.cls ? ' ' + o.cls : ''}" id="${e.id}" data-i="${i}">
  <h2 class="date-header">${o.dateText || dateHeader(e.date)}</h2>
  <h3 class="post-title"${e.tm ? ` data-m="${e.tm}"` : ''}>${o.tag || ''}${U.esc(e.title)}</h3>
  ${e.rating ? `<div class="rating" aria-label="${e.rating} out of 5 stars">${stars(e.rating)}</div>` : ''}
  ${e.photo ? `<figure class="snap"><canvas data-photo="${e.id}" role="img" aria-label="a blurry photo"></canvas></figure>` : ''}
  <div class="post-body">${e.body(P)}</div>
  ${e.locked ? lockHTML() : ''}
  <div class="post-footer">
    <p>posted by <a class="author" href="#w-about">${U.esc(o.author || AUTHOR)}</a> at <a class="ts" href="#${e.id}">${time}</a>${o.ago ? ' <i>(' + o.ago + ')</i>' : ''}
    ${e.noComments ? '<span class="nocom">· comments disabled</span>' : ` · <a href="#" class="ccount" data-for="${e.id}">${countText(e.comments.length)}</a>`}</p>
    <p class="meta">${metaBits.join(' · ')}</p>
    <p class="meta">labels: ${e.labels.map(l => `<a href="#" class="lbl">${l}</a>`).join(', ')}</p>
  </div>
  ${e.noComments ? '' : `<div class="comments" id="c-${e.id}" hidden><ul>${e.comments.map(commentHTML).join('')}</ul><p class="closed">Comments are closed. The author is not available.</p></div>`}
</article>`;
  }

  /* real photos live in assets/img; the canvas drawing stays as the fallback */
  const IMG = 'assets/img/';
  const photoSrc = (cfg, v) => IMG + cfg.img + (cfg.n ? '-' + Math.min(v, cfg.n - 1) : '') + '.jpg';
  function renderPhoto(rec) {
    const cfg = rec.cfg, tok = rec.tok = (rec.tok || 0) + 1;
    const drawn = () => Art.photo(rec.canvas, cfg.scene, Object.assign({}, cfg, { prox: rec.prox }));
    if (!cfg.img) return drawn();
    Art.image(rec.canvas, photoSrc(cfg, rec.variant), { w: 640, h: 480, stamp: cfg.stamp, osd: cfg.scene === 'vhs' ? 'PLAY ▶' : '' })
      .then(ok => { if (!ok && rec.tok === tok) drawn(); });
    if (cfg.n && rec.variant + 1 < cfg.n) Art.preload(photoSrc(cfg, rec.variant + 1));
  }
  function mountPhotos(scope) {
    $$('canvas[data-photo]', scope).forEach(cv => {
      const e = ENTRIES.find(x => x.id === cv.dataset.photo);
      if (!e || cv._done) return;
      cv._done = true;
      const rec = { canvas: cv, cfg: e.photo, views: 0, variant: 0, base: e.photo.prox || 0, prox: e.photo.prox || 0 };
      photos.push(rec);
      renderPhoto(rec);
      photoIO.observe(cv);
    });
  }

  function render() {
    let html = '';
    if (S.get('finished')) {
      const pinned = { id: 'e0', date: isoToday(), time: '@now', title: PINNED.title, loc: () => V.city, mood: 'hopeful :)', listen: 'the screen', labels: ['4C'], body: PINNED.body, comments: [], noComments: true };
      html += postHTML(pinned, -1, { author: V.name || 'you', tag: '<span class="pinned-tag">PINNED</span>', cls: 'fresh', ago: 'just now' });
    }
    ENTRIES.forEach((e, i) => { html += postHTML(e, i); });
    postsEl.innerHTML = html;
    mountPhotos(postsEl);
    if (S.get('unlocked')) openLockedPost(false);
  }

  /* ---------------------------------------------------------- sidebar */
  function sidebar() {
    // archive
    const groups = {};
    ENTRIES.forEach(e => {
      const [y, m] = e.date.split('-').map(Number);
      const mo = new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'long' });
      (groups[y] = groups[y] || {})[mo] = (groups[y][mo] || []).concat(e);
    });
    $('#archive').innerHTML = Object.keys(groups).sort().reverse().map(y => {
      const months = groups[y];
      const total = Object.values(months).reduce((a, b) => a + b.length, 0);
      return `<li>▼ ${y} (${total})<ul>${Object.keys(months).map(mo => `<li><a href="#${months[mo][0].id}">${mo}</a> (${months[mo].length})</li>`).join('')}</ul></li>`;
    }).join('');
    // labels
    const counts = {};
    ENTRIES.forEach(e => e.labels.forEach(l => { counts[l] = (counts[l] || 0) + 1; }));
    $('#labels').innerHTML = Object.keys(counts).sort().map(l => `<a href="#" class="lbl">${l}</a>(${counts[l]})`).join(' ');
    // followers
    $('#followers').innerHTML = '<span class="fol" title="jen_r"></span><span class="fol" title="Anonymous"></span>';
    // counter
    setCounter(1);
    // guestbook
    renderGB();
    // avatar + header
    Art.image($('#avatar'), IMG + 'avatar-ceiling.jpg', { w: 192, h: 192, grain: 16, vig: 0.3 })
      .then(ok => { if (!ok) Art.photo($('#avatar'), 'ceiling', { w: 96, h: 96, seed: 3, grain: 30 }); });
    drawHeader(0);
  }
  function setCounter(n) {
    $('#counter').innerHTML = String(n).padStart(7, '0').split('').map(d => `<span>${d}</span>`).join('');
  }
  /* the header: he crosses the street as the log rots. focus = where he stands, as a fraction of the photo's height */
  let headerStep = -1;
  const HEAD_FOCUS = [0.58, 0.62, 0.68, 0.755, 0.75];
  for (let i = 0; i < 5; i++) Art.preload(IMG + 'header-street-' + i + '.jpg');
  function drawHeader(step) {
    if (step === headerStep) return;
    headerStep = step;
    const head = $('#head'), cv = $('#headPhoto');
    const W = Math.min(1960, Math.round(head.clientWidth * Math.min(2, window.devicePixelRatio || 1)));
    const H = Math.round(W * head.clientHeight / head.clientWidth);
    const stampTxt = step >= 3 ? T.clock(new Date(), true) : '';
    Art.image(cv, IMG + 'header-street-' + step + '.jpg', { w: W, h: H, focusY: HEAD_FOCUS[step], grain: 18, vig: 0.15, stamp: stampTxt })
      .then(ok => {
        if (!ok && headerStep === step) Art.photo(cv, 'street', { w: 640, h: 210, seed: 31, prox: [0, 0.18, 0.34, 0.52, 0.7][step], grain: 30, stamp: stampTxt });
      });
  }

  function gbEntries() { return GUESTBOOK.concat(S.get('gb', [])); }
  function renderGB() {
    $('#gbList').innerHTML = gbEntries().slice().reverse().map(g =>
      `<li class="${g.who === '4C' ? 'it' : ''}"><b>${U.esc(g.who)}</b>: ${U.esc(g.text)}<span class="when">${U.esc(g.when)}</span></li>`).join('');
  }
  function addGB(entry) {
    const saved = S.get('gb', []);
    saved.push(entry); S.set('gb', saved); renderGB();
  }

  /* ---------------------------------------------------------- toast */
  let toastT = 0;
  function toast(html, ms = 5200) {
    const t = $('#toast');
    t.innerHTML = '<b>LogHouse</b><br>' + html;
    t.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove('on'), ms);
  }

  /* ---------------------------------------------------------- status */
  function setOnline(on) {
    $$('.status, .status-top').forEach(el => el.classList.toggle('online', on));
    $('.status .st').textContent = on ? 'online now' : 'last online 14 years ago';
    $('.status-top .st').textContent = on ? AUTHOR + ' is online now' : AUTHOR + ' was last online 14 years ago';
  }

  /* ---------------------------------------------------------- decay engine */
  let maxN = 0, decayTarget = 0, decay = 0, stage = 0;
  const C0 = { bg: '#7c8576', paper: '#eceee6', ink: '#2b2d29', title: '#7a2f22', link: '#3a5876', meta: '#6f7469', rule: '#c9ccc0' };
  const C1 = { bg: '#1c1714', paper: '#cdbf9e', ink: '#2c140e', title: '#5c0d08', link: '#5a2a22', meta: '#6a5541', rule: '#a8936e' };
  function applyDecay(d) {
    Object.keys(C0).forEach(k => root.style.setProperty('--' + k, U.mix(C0[k], C1[k], d)));
    root.style.setProperty('--decay', d.toFixed(3));
    document.body.classList.toggle('deep', d > 0.6);
    if (mb) mb.decay(d);
    drawHeader(d < 0.2 ? 0 : d < 0.45 ? 1 : d < 0.7 ? 2 : d < 0.9 ? 3 : 4);
  }
  function loop() {
    const timeBonus = maxN >= 6 ? Math.min(0.1, Track.elapsed / 900000) : 0;
    const target = U.clamp(decayTarget + timeBonus);
    if (Math.abs(target - decay) > 0.002) { decay += (target - decay) * 0.015; applyDecay(decay); }
    ghostTick();
    requestAnimationFrame(loop);
  }

  /* reaching post number n (1-based) */
  const done = {};
  function once(k, fn) { if (!done[k]) { done[k] = true; fn(); } }
  function reach(n) {
    if (n <= maxN) return;
    maxN = n;
    decayTarget = Math.max(decayTarget, U.clamp((n - 5) / 13));
    if (n >= 6) stage = Math.max(stage, 1);
    if (n >= 12) {
      stage = 2;
      once('online', () => { setOnline(true); setCounter(2); $('#counterNote').textContent = 'visitors online now: 2'; });
      once('ghost', () => { if (!V.touch) $('#ghost').classList.add('on'); });
    }
    if (n >= 13) once('you', youAreHere);
    if (n >= 16) once('trackname', () => { $('#trackName').textContent = 'lullaby_for_' + V.alias + '.mid'; });
    tryMutations();
  }

  function youAreHere() {
    refreshP();
    const add = (id, text) => {
      const e = ENTRIES.find(x => x.id === id);
      if (!e) return;
      const li = document.createElement('li');
      li.className = 'me';
      li.innerHTML = commentHTML({ who: V.alias, when: 'just now', text, me: true });
      const box = $('#c-' + id);
      if (!box) return;
      box.querySelector('ul').appendChild(li.firstChild);
      const a = $(`.ccount[data-for="${id}"]`);
      if (a) a.innerHTML = countText(box.querySelectorAll('li').length, true);
      return box;
    };
    add('e3', "i'm reading this right now");
    add('e10', '4C');
    add('e12', 'i read it.');
    const box = add('e13', V.cityKnown ? `how do you know i'm in ${V.city}` : 'how do you know where i am');
    if (box) box.hidden = false;
    const f = document.createElement('span');
    f.className = 'fol you'; f.title = V.alias; f.textContent = (V.name || '?').charAt(0).toUpperCase();
    $('#followers').appendChild(f);
    $('#folCount').textContent = '3';
  }

  /* text that changes when it's off screen */
  function tryMutations() {
    MUTATIONS.forEach(m => {
      if (m.done || maxN < m.after) return;
      const el = $(`[data-m="${m.key}"]`);
      if (!el || U.inView(el, 60)) return;
      refreshP();
      el.innerHTML = m.html(P);
      m.done = true;
    });
  }

  /* ---------------------------------------------------------- observers */
  const postIO = new IntersectionObserver(list => {
    list.forEach(en => { if (en.isIntersecting) reach(+en.target.dataset.i + 1); });
  }, { rootMargin: '-38% 0px -38% 0px' });

  const photoIO = new IntersectionObserver(list => {
    list.forEach(en => {
      const rec = photos.find(p => p.canvas === en.target);
      if (!rec) return;
      if (en.isIntersecting) {
        rec.views++;
        // the figure is a little closer every time you come back to it
        if (rec.cfg.grows && maxN >= 9 && rec.views > 1) {
          rec.prox = U.clamp(rec.base + (rec.views - 1) * 0.2, 0, 0.95);
          const next = rec.cfg.n ? Math.min(rec.views - 1, rec.cfg.n - 1) : 0;
          // a single real photo has nothing to grow into; only redraw when there's a new frame
          if (!rec.cfg.img || next !== rec.variant) { rec.variant = next; renderPhoto(rec); }
        }
      }
    });
  }, { threshold: 0.05 });

  /* ---------------------------------------------------------- ghost cursor (lags ~0.7s behind yours) */
  const trail = [];
  const ghost = $('#ghost');
  ghost.innerHTML = CURSOR_SVG;
  window.addEventListener('mousemove', e => { trail.push([performance.now(), e.clientX, e.clientY]); if (trail.length > 200) trail.shift(); }, { passive: true });
  function ghostTick() {
    if (!ghost.classList.contains('on') || !trail.length) return;
    const t = performance.now() - 700 - decay * 500;
    let p = trail[0];
    for (let i = trail.length - 1; i >= 0; i--) if (trail[i][0] <= t) { p = trail[i]; break; }
    ghost.style.transform = `translate(${p[1] + 2}px, ${p[2] + 1}px)`;
  }

  /* ---------------------------------------------------------- idle whisper */
  const whispers = ['are you still reading?', "it's okay. it waits too.", "don't look up yet.", 'it reads slower than you.'];
  let wi = 0, whisperBusy = false;
  setInterval(() => {
    tryMutations();
    if (stage < 2 || whisperBusy || Track.idle < 22000 || document.hidden) return;
    whisperBusy = true;
    const w = $('#whisper');
    w.textContent = whispers[wi++ % whispers.length];
    w.style.left = Math.min(innerWidth - 230, Track.px + 18) + 'px';
    w.style.top = Math.min(innerHeight - 40, Track.py + 18) + 'px';
    w.classList.add('on');
    setTimeout(() => { w.classList.remove('on'); }, 4200);
    setTimeout(() => { whisperBusy = false; Track.poke(); }, 9000);
  }, 1000);

  /* ---------------------------------------------------------- tab title */
  let titleT = 0;
  document.addEventListener('visibilitychange', () => {
    clearTimeout(titleT);
    if (document.hidden) {
      if (stage >= 2) document.title = V.name ? V.name + '?' : 'are you still there?';
      else if (stage >= 1) document.title = 'come back';
    } else {
      titleT = setTimeout(() => { document.title = BASE_TITLE; }, 1600);
      if (stage >= 2 && Track.awayMs > 2500) toast(`you were gone for ${Math.round(Track.awayMs / 1000)} seconds. it wasn't.`);
    }
  });

  /* ---------------------------------------------------------- music player */
  let mb = null, mbT = 0, mbSec = 0;
  $('#playBtn').addEventListener('click', () => {
    if (!A.init()) return toast('your browser cannot play this file.');
    if (!mb) { mb = A.musicBox(); mb.decay(decay); }
    if (mb.on) {
      mb.stop(); clearInterval(mbT); $('#playBtn').textContent = '▶'; $('#playBtn').setAttribute('aria-label', 'Play');
    } else {
      mb.play(); $('#playBtn').textContent = '❚❚'; $('#playBtn').setAttribute('aria-label', 'Pause');
      mbT = setInterval(() => { mbSec++; $('#trackTime').textContent = Math.floor(mbSec / 60) + ':' + String(mbSec % 60).padStart(2, '0'); }, 1000);
    }
  });

  /* ---------------------------------------------------------- guestbook */
  $('#gbForm').addEventListener('submit', e => {
    e.preventDefault();
    const name = $('#gbName').value.trim();
    if (!name) return;
    V.name = name;
    refreshP();
    addGB({ who: name, text: $('#gbMsg').value.trim() || 'hi', when: 'just now' });
    $('#gbForm').reset();
    const lk = $('#lkName'); if (lk && !lk.value) lk.value = name;
    setTimeout(() => addGB({ who: '4C', text: 'hi ' + name, when: 'just now' }), 9000 + Math.random() * 4000);
  });

  /* ---------------------------------------------------------- misc chrome */
  document.addEventListener('click', e => {
    const a = e.target.closest('a');
    if (!a) return;
    if (a.classList.contains('ccount')) {
      e.preventDefault();
      const box = $('#c-' + a.dataset.for);
      if (box) box.hidden = !box.hidden;
    } else if (a.id === 'nextLog') {
      e.preventDefault();
      toast(stage >= 2 ? "there are no other logs. there's only this one, and you're in it." : 'There are no other logs right now.');
    } else if (a.id === 'report') {
      e.preventDefault();
      toast(stage >= 1 ? 'Thanks. Someone will be sent to 4C.' : 'Thanks. A moderator will review this log.');
    } else if (a.id === 'profileLink') {
      e.preventDefault();
      toast('This profile is private. The author does not put their name on things.');
    } else if (a.classList.contains('lbl') || a.id === 'newer') {
      e.preventDefault();
    }
  });
  $('#lhSearch').addEventListener('submit', e => {
    e.preventDefault();
    const q = e.target.querySelector('input').value.trim().toLowerCase();
    if (!q) return;
    if (V.name && q.indexOf(V.name.toLowerCase()) > -1) return toast('1 result for "' + U.esc(q) + '": <i>it\'s you</i>.');
    const hit = ENTRIES.find(x => (x.title + ' ' + x.body(P)).toLowerCase().indexOf(q) > -1);
    if (hit) { document.getElementById(hit.id).scrollIntoView({ behavior: 'smooth' }); }
    else toast('No posts matched "' + U.esc(q) + '".');
  });

  /* ---------------------------------------------------------- invisible ink (rub it) */
  function armInk() {
    const ink = $('.ink');
    if (!ink) return;
    let rub = 0;
    const set = v => { rub = U.clamp(v); ink.style.setProperty('--rub', rub.toFixed(2)); };
    ink.addEventListener('mousemove', () => set(rub + 0.035));
    ink.addEventListener('focus', () => set(rub + 0.3));
    let hold = 0;
    ink.addEventListener('touchstart', () => { hold = setTimeout(() => set(1), 550); }, { passive: true });
    ink.addEventListener('touchend', () => clearTimeout(hold));
    document.addEventListener('selectionchange', () => {
      const s = document.getSelection();
      if (s && !s.isCollapsed && s.containsNode(ink, true)) set(Math.max(rub, 0.55));
    });
  }

  /* ---------------------------------------------------------- the lock */
  const KEY = [87, 69, 65, 82, 69, 72, 69, 82, 69].map(c => String.fromCharCode(c)).join('');
  const FAILS = ['Incorrect password.', 'Incorrect password.', "That isn't its name.", 'It heard you try.', 'Three parts. In order. One breath.', 'Incorrect password.', 'it is patient. you can be too.'];
  let fails = 0;
  function armLock() {
    const form = $('#lockForm');
    if (!form) return;
    form.addEventListener('submit', e => {
      e.preventDefault();
      const name = $('#lkName').value.trim();
      const code = $('#lkCode').value.toUpperCase().replace(/[^A-Z]/g, '');
      if (name) { V.name = name; refreshP(); }
      A.init();
      if (code === KEY) return openLockedPost(true);
      fails++;
      A.glitch(0.03);
      const lock = $('#lock');
      lock.classList.remove('shake'); void lock.offsetWidth; lock.classList.add('shake');
      $('#lockMsg').textContent = FAILS[Math.min(fails - 1, FAILS.length - 1)];
      if (fails >= 3) $('#lockHint').textContent = 'The author hid the password in three parts across older posts: one it said, one they bought, one written in white.';
      if (fails >= 5) {
        $$('.post.clue').forEach(p => p.classList.add('marked'));
        $('#lockHint').textContent += ' The posts that hold them are marked in red.';
      }
    });
  }

  async function openLockedPost(fresh) {
    S.set('unlocked', true);
    refreshP();
    const e18 = ENTRIES.find(x => x.id === 'e18');
    const post = $('#e18');
    const lock = $('#lock');
    if (fresh && lock) {
      A.thump(A.now, 0.3, 50);
      lock.classList.add('opening');
      await U.sleep(1000);
    }
    if (lock) lock.remove();
    const body = post.querySelector('.post-body');
    const div = document.createElement('div');
    div.className = fresh ? 'revealed' : '';
    div.innerHTML = e18.hidden(P);
    body.appendChild(div);
    // the post from after
    if (!$('#e19')) {
      const after = Object.assign({ date: isoToday(), time: '@now', loc: () => V.city, comments: [], noComments: true }, AFTER);
      post.insertAdjacentHTML('afterend', postHTML(after, ENTRIES.length, { dateText: dateHeader(isoToday()), cls: 'fresh', ago: 'just now' }));
      const link = $('#nightLink');
      if (link) link.addEventListener('click', () => S.set('toNight', Date.now()));
    }
    setOnline(true);
    decayTarget = 1;
    if (fresh) {
      await U.sleep(400);
      $('#e19').scrollIntoView({ behavior: 'smooth', block: 'start' });
      document.title = 'you said it';
      setTimeout(() => { document.title = BASE_TITLE; }, 6000);
    }
  }

  /* ---------------------------------------------------------- go */
  render();
  sidebar();
  armInk();
  armLock();
  $$('.post').forEach(p => postIO.observe(p));
  window.addEventListener('scroll', U.throttle(tryMutations, 300), { passive: true });
  if (S.get('finished')) setOnline(false);
  else if (S.get('unlocked')) setOnline(true);
  if (S.get('unlocked')) { decayTarget = 0.85; maxN = 12; stage = 2; }
  if (location.hash && document.getElementById(location.hash.slice(1))) document.getElementById(location.hash.slice(1)).scrollIntoView();
  applyDecay(0);
  requestAnimationFrame(loop);
})();
