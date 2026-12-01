/* still0nline — rules for the night. The rules hold, then bend, then stop being yours. */
(function () {
  'use strict';
  const { S, U, V, T, Track, A, speak, Art, CURSOR_SVG } = S0;
  const $ = U.$, $$ = U.$$;
  const html = document.documentElement, body = document.body;

  const N = {
    started: false, breaches: 0, looked: 0, outs: 0, answered: false, teeth: 0,
    candle: 1, maxY: 0, door: 'locked', lost: false, ending: false, clock: 'real',
    armed: {}, reached: {}, invert: false, drift: 0, follow: null, faceOp: 0, faceScale: 1,
    lx: innerWidth / 2, ly: innerHeight * 0.45, outActive: false, outAt: 0, dlgOpen: false
  };
  let drone = null, hiss = null, breath = null, heart = null;

  /* ---------------------------------------------------------- helpers */
  function humanDur(ms) {
    const m = Math.round(ms / 60000), h = Math.floor(m / 60), r = m % 60;
    if (!h) return r + (r === 1 ? ' minute' : ' minutes');
    return h + (h === 1 ? ' hour' : ' hours') + (r ? ' and ' + r + (r === 1 ? ' minute' : ' minutes') : '');
  }
  function val(k) {
    switch (k) {
      case 'name': return V.nameOr;
      case 'city': return V.city;
      case 'time': return T.clock();
      case 'untilMorning': return humanDur(T.untilMorning());
      case 'device': return V.device;
      case 'browser': return V.browser;
      case 'battery': return V.battery != null ? 'Your battery, which is at ' + V.battery + '%.' : 'Your battery.';
      case 'elapsed': return T.words(Track.elapsed);
      case 'ago': return 'just now, by ' + V.nameOr;
      default: return '';
    }
  }
  function fillVars(only) { $$('[data-v]').forEach(el => { if (!only || only.includes(el.dataset.v)) el.textContent = val(el.dataset.v); }); }

  let noteT = 0;
  function note(text, ms = 3600) {
    const n = $('#note');
    n.textContent = text; n.classList.add('on');
    clearTimeout(noteT);
    noteT = setTimeout(() => n.classList.remove('on'), ms);
  }
  function setDoor(state) {
    N.door = state;
    const d = $('#door');
    d.className = state; d.querySelector('b').textContent = state;
  }
  function breach(weight = 1) {
    N.breaches += weight;
    if (drone) drone.level(Math.min(0.4, 0.18 + N.breaches * 0.03), 3);
  }

  /* ---------------------------------------------------------- gate */
  const prior = S.get('nightVisits', 0);
  S.set('nightVisits', prior + 1);
  if (!V.name) $('#gateNameWrap').hidden = false;
  if (prior > 0) $('#gateNote').textContent = 'You closed it last time. It noticed. The candle is shorter now.';
  drawCandle($('#gateCandle'), 0, true);
  Art.preload('assets/img/night-face.jpg');

  $('#gateForm').addEventListener('submit', e => {
    e.preventDefault();
    if (!$('#gateNameWrap').hidden) {
      const v = $('#gateName').value.trim();
      if (!v) { $('#gateName').focus(); $('#gateNote').textContent = 'It needs to know whose candle it is.'; return; }
      V.name = v;
    }
    start();
  });

  function start() {
    if (N.started) return;
    N.started = true;
    A.init();
    drone = A.drone(41); hiss = A.hiss(180, 1600); breath = A.breath(-0.75); heart = A.heart();
    if (drone) { drone.level(0.16, 6); hiss.level(0.025, 3); }
    try { const fs = html.requestFullscreen && html.requestFullscreen(); if (fs && fs.catch) fs.catch(() => {}); } catch (e) {}
    if (prior > 0) { N.candle = 0.7; N.breaches = 1; }
    fillVars();
    body.classList.remove('pre');
    $('#gate').classList.add('leaving');
    setTimeout(() => $('#gate').remove(), 2600);
    scrollTo(0, 0);
    Track.poke();
    buildMouth();
    Art.image($('#face'), 'assets/img/night-face.jpg', { w: 720, h: 960, grain: 22, vig: 0 })
      .then(ok => { if (!ok) Art.face($('#face')); });
    requestAnimationFrame(frame);
    setInterval(tick, 1000);
    tick();
  }

  /* ---------------------------------------------------------- candle drawing */
  function drawCandle(cv, level, unlit) {
    const c = cv.getContext('2d'), W = cv.width, H = cv.height;
    c.clearRect(0, 0, W, H);
    const wax = H * 0.42 + (1 - Math.min(1, N.breaches * 0.08)) * H * 0.12;
    const top = H - wax;
    const g = c.createLinearGradient(W * 0.3, 0, W * 0.7, 0);
    g.addColorStop(0, '#8d8574'); g.addColorStop(0.5, '#d9d0bc'); g.addColorStop(1, '#7a7262');
    c.fillStyle = g; c.fillRect(W * 0.3, top, W * 0.4, wax);
    c.fillStyle = '#2a2520'; c.fillRect(W / 2 - 1, top - H * 0.06, 2, H * 0.06);
    if (unlit || level <= 0.01) return;
    const t = performance.now() / 1000, fl = 1 + Math.sin(t * 13) * 0.06 + Math.sin(t * 29) * 0.04 + (Math.random() - 0.5) * 0.08;
    const fh = H * 0.28 * level * fl, cx = W / 2 + Math.sin(t * 5) * level * 1.5, cy = top - H * 0.05;
    const gl = c.createRadialGradient(cx, cy - fh * 0.4, 0, cx, cy - fh * 0.4, W * 0.9 * level);
    gl.addColorStop(0, 'rgba(255,190,110,.35)'); gl.addColorStop(1, 'rgba(255,150,60,0)');
    c.fillStyle = gl; c.fillRect(0, 0, W, H);
    c.beginPath();
    c.moveTo(cx, cy - fh);
    c.quadraticCurveTo(cx + W * 0.14 * level, cy - fh * 0.35, cx, cy);
    c.quadraticCurveTo(cx - W * 0.14 * level, cy - fh * 0.35, cx, cy - fh);
    const fg = c.createLinearGradient(0, cy - fh, 0, cy);
    fg.addColorStop(0, 'rgba(255,240,200,.95)'); fg.addColorStop(0.6, 'rgba(255,170,70,.95)'); fg.addColorStop(1, 'rgba(90,120,255,.7)');
    c.fillStyle = fg; c.fill();
  }

  /* ---------------------------------------------------------- main frame: light, candle, face, follow-scroll */
  const fcur = $('#fcursor');
  fcur.innerHTML = CURSOR_SVG;
  let fx = innerWidth / 2, fy = innerHeight / 2, autopilot = null;

  function frame(now) {
    if (N.dead) return;
    const idle = Track.idle;
    const capMax = Math.max(0.55, 1 - N.breaches * 0.05);
    if (!N.ending && !N.lost) {
      if (idle < 1200) N.candle = Math.min(capMax, N.candle + 0.03);
      else if (idle > (V.touch ? 8500 : 5500)) N.candle = Math.max(0, N.candle - 0.0028 * (1 + N.breaches * 0.25));
    }
    if (N.started && !N.lost && N.candle <= 0 && !N.outActive) candleOut();
    if (N.outActive && !N.lost && idle < 150 && performance.now() - N.outAt > 2600) relight();

    // where the light sits
    const centred = V.touch || N.lost;
    const tx = centred ? innerWidth / 2 : Track.px, ty = centred ? innerHeight * (N.lost ? 0.55 : 0.45) : Track.py;
    N.lx += (tx - N.lx) * (N.lost ? 0.03 : 0.18); N.ly += (ty - N.ly) * (N.lost ? 0.03 : 0.18);
    const base = N.lost ? Math.min(innerWidth * 0.7, 420) : V.touch ? Math.min(innerHeight * 0.42, 360) : 270;
    const jitter = (Math.random() - 0.5) * (6 + N.breaches * 3) + Math.sin(now / 140) * 4;
    const r = 70 + N.candle * base + jitter;
    html.style.setProperty('--r', r.toFixed(0) + 'px');
    html.style.setProperty('--lx', N.lx.toFixed(0) + 'px');
    html.style.setProperty('--ly', N.ly.toFixed(0) + 'px');
    drawCandle($('#candle'), N.candle);

    // face behind the page
    html.style.setProperty('--fo', N.faceOp.toFixed(3));
    html.style.setProperty('--fs', (N.faceScale + Math.sin(now / 1900) * 0.012).toFixed(3));

    // fake cursor: first it drifts, then it drives
    if (fcur.classList.contains('on')) {
      if (autopilot) {
        const p = U.clamp((now - autopilot.t0) / autopilot.dur);
        const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        fx = U.lerp(autopilot.x0, autopilot.x1, e) + Math.sin(p * 9) * 6 * (1 - p);
        fy = U.lerp(autopilot.y0, autopilot.y1, e) + Math.cos(p * 7) * 5 * (1 - p);
        if (p >= 1) { const done = autopilot.done; autopilot = null; done && done(); }
      } else if (!N.lost) {
        N.drift = Math.min(70, N.drift + 0.04);
        fx += (Track.px + Math.sin(now / 900) * N.drift - fx) * 0.12;
        fy += (Track.py + Math.cos(now / 1300) * N.drift * 0.6 - fy) * 0.12;
      } else {
        fx += Math.sin(now / 600) * 0.4; fy += Math.cos(now / 800) * 0.3;
      }
      fcur.style.transform = `translate(${fx.toFixed(1)}px, ${fy.toFixed(1)}px)`;
    }

    // the page reads itself: keep the newest line in view
    if (N.lost && N.follow) {
      const rr = N.follow.getBoundingClientRect();
      const diff = rr.bottom - innerHeight * 0.6;
      if (Math.abs(diff) > 2) scrollTo(0, scrollY + diff * 0.05);
    }
    requestAnimationFrame(frame);
  }

  function moveCursorTo(el, dur = 2200) {
    return new Promise(res => {
      const r = el.getBoundingClientRect();
      autopilot = { t0: performance.now(), dur, x0: fx, y0: fy, x1: r.left + r.width * 0.55, y1: r.top + r.height * 0.6, done: res };
      if (!fcur.classList.contains('on')) res();
    });
  }

  /* ---------------------------------------------------------- once a second */
  function tick() {
    if (N.dead) return;
    const now = new Date();
    const c = $('#clock');
    if (N.clock === 'real') c.textContent = T.clock(now, true);
    else if (N.clock === 'frozen') c.textContent = '3:33:00 AM';
    else if (N.clock === 'back') { N.back = (N.back || 0) + 1; c.textContent = '3:33:' + String(Math.max(0, 59 - N.back % 60)).padStart(2, '0') + ' AM'; }
    const um = T.untilMorning();
    $('#morning b').textContent = N.lost ? '∞' : T.hms(N.clock === 'real' ? um : um + (N.back || 0) * 60000);
    fillVars(['elapsed', 'time']);
  }

  /* ---------------------------------------------------------- rule I: the candle */
  function candleOut() {
    N.outActive = true; N.outAt = performance.now(); N.outs++;
    breach();
    $('#dark').classList.add('out');
    note(N.outs === 1 ? "It doesn't need the light." : (N.outs === 2 ? 'It was closer when the light came back.' : 'It likes it like this.'), 4000);
    if (breath) { breath.set(0.09, 3.8); setTimeout(() => !N.lost && breath.set(N.reached.expect ? 0.03 : 0, 4.4), 9000); }
    if (A.ok) A.sweep(900, 300, 2.5, 0.03, 4);
  }
  function relight() {
    N.outActive = false; N.candle = 0.35;
    $('#dark').classList.remove('out');
    setTimeout(() => note('Keep it lit.', 2200), 600);
  }

  /* ---------------------------------------------------------- rule II: don't look behind you */
  let lastLook = 0, lastY = 0, lastYT = performance.now(), lastSkip = 0;
  window.addEventListener('scroll', () => {
    if (!N.started || N.lost) return;
    const y = scrollY, t = performance.now();
    const speed = Math.abs(y - lastY) / Math.max(16, t - lastYT) * 1000;
    lastY = y; lastYT = t;
    if (speed > 7000 && t - lastSkip > 9000 && y > 400) { lastSkip = t; breach(); note('It knows when you skip.'); N.candle *= 0.7; }
    if (N.armed.behind && y < N.maxY - 240 && t - lastLook > 4500) { lastLook = t; lookedBehind(); }
    if (y > N.maxY) N.maxY = y;
  }, { passive: true });

  function lookedBehind() {
    N.looked++;
    breach();
    N.maxY = scrollY + 120;
    if (A.ok) { A.sweep(400, 1400, 1.2, 0.05, 6); }
    if (breath) { breath.pan(-0.95); breath.set(0.12, 3); setTimeout(() => !N.lost && breath.set(N.reached.expect ? 0.04 : 0, 4.4), 7000); }
    const msgs = N.invert
      ? ["That wasn't you. It still counts."]
      : ['You looked.', "It's closer every time you check.", 'It saw you check.', 'Stop turning around.'];
    note(msgs[Math.min(N.looked - 1, msgs.length - 1)]);
    // everything above you is briefly something else
    const top = scrollY;
    $$('#page p, #page li').forEach(p => {
      const r = p.getBoundingClientRect();
      if (r.bottom + scrollY < top - 40 && !p.dataset.orig && !p.closest('.mouth')) {
        p.dataset.orig = p.innerHTML;
        const n = Math.max(2, Math.round(p.textContent.length / 11));
        p.textContent = Array(n).fill('behind you').join(' ');
        setTimeout(() => {
          const restore = () => { if (U.inView(p)) return setTimeout(restore, 800); p.innerHTML = p.dataset.orig; delete p.dataset.orig; fillVars(); };
          restore();
        }, 5000);
      }
    });
    if (N.looked === 1) U.scramble($('[data-s="r2"] .rt'), "You looked. It's fine. It was already there.", 1600);
  }

  /* ---------------------------------------------------------- rule IV: the name */
  function callName(second) {
    return new Promise(res => {
      if (N.dlgOpen) return res();
      N.dlgOpen = true;
      const nm = V.nameOr;
      const dlg = $('#dlg'), a = $('#dlgA'), b = $('#dlgB');
      $('#dlgText').textContent = second ? nm + ", it's me. Open the door." : nm + '?';
      a.textContent = second ? 'Open' : 'Yes?';
      b.textContent = second ? 'Open' : "Who's there?";
      dlg.hidden = false;
      if (second) speak(nm + ". It's me. Open the door.", { pitch: 1.15, rate: 0.82, volume: 0.6, voice: /Samantha|Karen|Victoria|Google UK English Female|Microsoft Zira|Female/i });
      else speak(nm + '?', { pitch: 0.1, rate: 0.5, volume: 0.55 });
      let timer = 0;
      const close = answered => {
        clearTimeout(timer);
        a.onclick = b.onclick = null;
        if (answered) {
          N.answered = true;
          $('#dlgText').textContent = 'thank you.';
          A.clunk();
          setTimeout(() => { dlg.hidden = true; N.dlgOpen = false; res(true); }, 1500);
        } else { dlg.hidden = true; N.dlgOpen = false; res(false); }
      };
      a.onclick = b.onclick = () => close(true);
      if (!second) timer = setTimeout(() => close(false), 14000);
    });
  }
  async function ruleFour() {
    await U.sleep(3500);
    if (N.lost) return;
    const answered = await callName(false);
    if (answered) {
      breach(2); setDoor('unlocked');
      note("You answered. The door is unlocked now. That's alright. It still has to open it.", 5200);
    } else {
      note("Good. It'll try again later.");
    }
  }

  /* ---------------------------------------------------------- rule V: the teeth */
  function makeTooth() {
    const t = document.createElement('button');
    t.type = 'button'; t.className = 'tooth';
    t.setAttribute('aria-label', 'tooth');
    t.style.transform = `rotate(${(Math.random() - 0.5) * 10}deg)`;
    if (!V.touch) t.style.width = (17 + Math.random() * 7) + 'px';
    t.addEventListener('click', () => countTooth(t));
    return t;
  }
  function buildMouth() {
    const up = $('#upper'), lo = $('#lower');
    for (let i = 0; i < 10; i++) { up.appendChild(makeTooth()); lo.appendChild(makeTooth()); }
  }
  function countTooth(t) {
    if (t.classList.contains('counted')) return;
    N.teeth++;
    t.classList.add('counted'); t.textContent = N.teeth;
    A.ok && A.thump(A.now, 0.05, 220 + Math.random() * 40);
    const tally = $('#tally');
    tally.textContent = 'counted: ' + N.teeth;
    if (N.teeth >= 12) {
      // every tooth you count makes room for another
      const g = Math.random() < 0.5 ? $('#upper') : $('#lower');
      const kids = g.children;
      g.insertBefore(makeTooth(), kids[Math.floor(Math.random() * kids.length)] || null);
      if (N.teeth > 22) g.appendChild(makeTooth());
    }
    if (N.teeth === 20) tally.textContent = 'counted: 20. there are more.';
    if (N.teeth === 21) { $('#mouth').classList.add('bleed'); U.scramble($('[data-s="r5"] .rt'), 'Stop counting.', 900); }
    if (N.teeth === 32) {
      breach(2);
      U.scramble($('[data-s="r5"] .rt'), 'Those are yours now.', 1200);
      note('Run your tongue along them. Count again.', 4600);
      heart && heart.set(0.16, 70);
    }
    if (N.teeth > 32) tally.textContent = 'counted: ' + N.teeth + '. you can stop now. you can\'t stop now.';
  }

  /* ---------------------------------------------------------- rule VI: typing */
  const LET = 'LET ME IN ';
  let li = 0;
  window.addEventListener('keydown', e => {
    if (!N.started || N.lost || !N.armed.type) return;
    if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1 || e.key === ' ') return;
    if (e.target && (e.target.id === 'nameIn' || e.target.tagName === 'INPUT')) return;
    e.preventDefault();
    const out = $('#typed');
    if (!N.armed.typedOnce) {
      N.armed.typedOnce = true; breach();
      note('You typed "' + e.key + '". It heard.');
      out.textContent = e.key.toUpperCase();
    } else if (N.reached.what) {
      out.textContent = (out.textContent + LET[li++ % LET.length]).slice(-30);
    } else {
      out.textContent = (out.textContent + e.key.toUpperCase()).slice(-30);
    }
    clearTimeout(out._t);
    out._t = setTimeout(() => { out.textContent = ''; }, 4000);
  }, true);

  /* inverted wheel: down is up now */
  window.addEventListener('wheel', e => {
    if (!N.invert || N.lost) return;
    e.preventDefault();
    scrollBy(0, -e.deltaY * 0.7);
  }, { passive: false });

  /* ---------------------------------------------------------- the rules above you change while you aren't looking */
  setInterval(() => {
    if (!N.reached.expect || N.lost) return;
    $$('.rule .rt').forEach(el => {
      if (el.dataset.flipped || U.inView(el, 80)) return;
      el.dataset.flipped = '1';
      el.textContent = el.dataset.later;
    });
  }, 1200);

  /* ---------------------------------------------------------- leaving the tab */
  document.addEventListener('visibilitychange', () => {
    if (!N.started || N.ending) return;
    if (document.hidden) document.title = V.nameOr + ', come back';
    else {
      setTimeout(() => { document.title = 'r u l e s_for_the_night.htm'; }, 1500);
      if (Track.awayMs > 2000 && !N.lost) { breach(); note("You left. It didn't."); N.candle *= 0.6; }
    }
  });

  /* ---------------------------------------------------------- section triggers */
  const io = new IntersectionObserver(list => {
    list.forEach(en => { if (en.isIntersecting) reach(en.target.dataset.s); });
  }, { rootMargin: '-25% 0px -45% 0px' });
  $$('.s').forEach(s => io.observe(s));

  function reach(id) {
    if (!N.started || N.reached[id]) return;
    N.reached[id] = true;
    switch (id) {
      case 'r2':
        setTimeout(() => { N.armed.behind = true; N.maxY = scrollY; }, 1500);
        break;
      case 'r3':
        setTimeout(() => { if (N.clock === 'real') freezeClock(); }, 22000);
        break;
      case 'r4':
        if (N.clock === 'real') freezeClock();
        ruleFour();
        break;
      case 'r6':
        N.armed.type = true;
        break;
      case 'expect':
        fillVars(['battery', 'device', 'browser']);
        heart && heart.set(0.1, 56);
        breath && breath.set(0.03, 4.4);
        drone && drone.pitch(0.97, 8);
        break;
      case 'what':
        body.classList.add('flesh');
        $('#what').classList.add('wet');
        animateWet();
        N.faceOp = 0.05;
        drone && (drone.level(0.26, 6), drone.pitch(0.92, 10));
        heart && heart.set(0.18, 64);
        breath && breath.set(0.05, 4);
        if (!V.touch) { N.invert = true; setTimeout(() => { N.invert = false; }, 6500); }
        break;
      case 'updated':
        updatedRules();
        break;
    }
  }

  function freezeClock() {
    N.clock = 'frozen';
    $('#clock').classList.add('wrong');
    A.glitch(0.03);
    setTimeout(() => { if (!N.lost) N.clock = 'back'; }, 40000);
  }

  function animateWet() {
    const map = $('#wetmap');
    let s = 0;
    const id = setInterval(() => {
      s = Math.min(16, s + 0.35);
      map.setAttribute('scale', s.toFixed(1));
      if (s >= 16) clearInterval(id);
    }, 200);
  }

  /* ---------------------------------------------------------- updated rules + your name */
  async function updatedRules() {
    fillVars(['ago']);
    if (!V.touch) { fcur.classList.add('on'); html.classList.add('lost'); fx = Track.px; fy = Track.py; }
    const items = $$('.rt2');
    for (const el of items) {
      await U.sleep(700);
      A.glitch(0.025);
      await U.scramble(el, el.dataset.to, 900);
    }
    armName();
  }

  function armName() {
    const inp = $('#nameIn');
    const target = V.nameOr;
    let i = 0, auto = 0, finished = false;
    inp.value = ''; inp.readOnly = false;
    const push = () => {
      if (finished) return;
      if (i < target.length) { inp.value += target[i++]; A.ok && A.thump(A.now, 0.03, 300); }
      if (i >= target.length) { finished = true; clearInterval(auto); setTimeout(loss, 1200); }
    };
    inp.addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey || e.key === 'Tab') return;
      e.preventDefault(); push();
    });
    inp.addEventListener('beforeinput', e => { e.preventDefault(); push(); });
    inp.addEventListener('paste', e => e.preventDefault());
    if (!V.touch) inp.focus({ preventScroll: true });
    // if you won't type it, it will
    setTimeout(async () => {
      if (finished) return;
      note(i > 0 ? 'Too slow. It will finish it for you.' : 'It will type it for you.', 2600);
      await moveCursorTo(inp, 1800);
      fcur.classList.add('press'); setTimeout(() => fcur.classList.remove('press'), 160);
      auto = setInterval(push, 260);
    }, 13000);
  }

  /* ---------------------------------------------------------- loss of control */
  const stop = e => { e.preventDefault(); e.stopPropagation(); };
  const NAV = ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ', 'Spacebar'];
  function lockInput() {
    window.addEventListener('wheel', stop, { passive: false, capture: true });
    window.addEventListener('touchmove', stop, { passive: false, capture: true });
    window.addEventListener('keydown', e => { if (N.lost && NAV.includes(e.key)) stop(e); }, true);
    $('#blocker').hidden = false;
    for (let i = 0; i < 3; i++) history.pushState({ n: i }, '', location.href);
    window.addEventListener('popstate', () => {
      if (N.ending) return;
      history.pushState({ n: 9 }, '', location.href);
      note("There's no back. There's no behind. Rule II.", 3000);
    });
  }

  function newP(cls) { const p = document.createElement('p'); if (cls) p.className = cls; $('#after').appendChild(p); N.follow = p; return p; }

  async function loss() {
    if (N.lost) return;
    N.lost = true;
    $('#nameIn').blur();
    html.classList.add('lost');
    if (!V.touch) { fcur.classList.add('on'); }
    lockInput();
    N.outActive = false; $('#dark').classList.remove('out');
    N.candle = 0.75;
    if (drone) { drone.level(0.32, 4); drone.bright(520, 6); }
    heart && heart.set(0.24, 76);
    breath && (breath.set(0.09, 3.4), breath.pan(-0.35));
    $('#typed').textContent = '';
    await U.sleep(700);

    // the visitor file
    const pre = $('#file');
    N.follow = pre;
    const pad = s => (s + ' ').padEnd(18, '.') + ' ';
    const lines = [
      'VISITOR FILE   4C/' + V.alias.toUpperCase(),
      '----------------------------------------',
      pad('name') + V.nameOr,
      pad('location') + V.city + (V.tz ? ' (' + V.tz + ')' : ''),
      pad('device') + V.device + ', ' + V.browser,
      pad('screen') + V.screen,
      pad('language') + V.lang,
      pad('battery') + (V.battery != null ? V.battery + '%' + (V.charging ? ', charging' : ', not charging') : 'it would not say'),
      pad('local time') + T.clock(new Date(), true),
      pad('time on page') + T.hms(Track.elapsed),
      pad('hand moved') + Track.meters.toFixed(1) + ' m',
      pad('clicks') + Track.clicks,
      pad('keys pressed') + Track.keys,
      pad('looked behind') + N.looked + (N.looked === 1 ? ' time' : ' times'),
      pad('answered name') + (N.answered ? 'yes' : 'not yet'),
      pad('teeth counted') + N.teeth,
      pad('candle') + (N.outs ? 'went out ' + N.outs + (N.outs === 1 ? ' time' : ' times') : 'lit'),
      pad('door') + N.door,
      pad('status') + 'VISITED',
      ''
    ].join('\n');
    await U.type(pre, lines, 14, 10, () => { if (Math.random() < 0.08 && A.ok) A.thump(A.now, 0.02, 900); });
    await U.sleep(900);

    const said = [
      ["it's not in your room.", 60],
      ["don't turn around. it was never behind you.", 55],
      ['it is in the screen. it has been in the screen the whole time. you have been looking at it for ' + T.words(Track.elapsed) + '. it has been looking back for longer.', 42],
      ["that's what the light was for. you weren't lighting the page.", 50],
      ['you were lighting your face.', 85]
    ];
    for (const [s, sp] of said) { await U.type(newP(), s, sp, 30); await U.sleep(700); }
    $('#dark').classList.add('gone');
    N.faceOp = 0.12;
    await U.sleep(1400);

    // it asks one more time, nicely
    setDoor(N.door === 'locked' ? 'unlocked' : N.door);
    const asking = callName(true);
    await U.sleep(2600);
    if (N.dlgOpen) {
      const btn = Math.random() < 0.5 ? $('#dlgA') : $('#dlgB');
      await moveCursorTo(btn, 2400);
      fcur.classList.add('press'); btn.classList.add('press');
      await U.sleep(180);
      fcur.classList.remove('press'); btn.classList.remove('press');
      btn.click();
    }
    await asking;
    setDoor('open');
    A.sweep(240, 900, 2.2, 0.08, 14);
    breath && (breath.set(0.14, 2.8), breath.pan(0));
    heart && heart.set(0.3, 92);
    await U.sleep(1200);

    await U.type(newP('big'), 'look closer.', 120, 40);
    const t0 = performance.now();
    await new Promise(res => {
      const grow = () => {
        const p = U.clamp((performance.now() - t0) / 9000);
        N.faceOp = U.lerp(0.12, 0.55, p);
        N.faceScale = U.lerp(1, 1.22, p);
        if (p < 1) requestAnimationFrame(grow); else res();
      };
      grow();
    });
    await finale();
  }

  async function finale() {
    N.ending = true;
    const fin = $('#final');
    const nm = V.nameOr;
    const lines = [
      ["it's on the stairs.", 1700, 1.5],
      ["it's at your door.", 1400, 1.6],
      ["it's in the hall.", 1150, 1.7],
      ["it's reading this with you.", 950, 1.8],
      ['it moves its lips when it reads.', 800, 1.9],
      [nm + '.', 650, 2.3],
      [nm.toUpperCase() + '.', 500, 2.8],
      ['found you.', 1100, 3.4]
    ];
    $('#page').style.transition = 'opacity 2s'; $('#page').style.opacity = '0.15';
    for (const [s, ms, fz] of lines) {
      fin.innerHTML = '';
      const p = document.createElement('p');
      p.textContent = s; p.style.setProperty('--fz', fz + 'em');
      fin.appendChild(p);
      if (s === nm + '.') speak(nm, { pitch: 0.1, rate: 0.6, volume: 0.5 });
      await U.sleep(ms);
    }
    cut();
  }

  /* abrupt. no sound, no warning. then the broadcast. */
  function cut() {
    N.dead = true;
    A.kill();
    try { speechSynthesis.cancel(); } catch (e) {}
    body.innerHTML = '';
    body.className = 'cut';
    body.style.background = '#000';
    html.style.background = '#000';
    S.set('nightDone', true);
    setTimeout(() => {
      try { history.replaceState(null, '', 'alert.html'); } catch (e) {}
      document.title = 'EMERGENCY ALERT';
      window.S0Alert.run({ inline: true });
    }, 2300);
  }

  // dev shortcut: night.html#loss jumps near the end (for testing)
  if (location.hash === '#loss') {
    $('#gateNameWrap').hidden = true;
    if (!V.name) V.name = 'tester';
    start();
    setTimeout(() => { document.querySelector('[data-s="updated"]').scrollIntoView(); }, 300);
  }
})();
