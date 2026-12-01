/* still0nline — shared core: storage, visitor profile, tracking, audio, procedural art, utils */
(function (w, d) {
  'use strict';

  /* ------------------------------------------------------------ storage */
  const PFX = 's0n:';
  const S = {
    get(k, def = null) {
      try { const v = localStorage.getItem(PFX + k); return v === null ? def : JSON.parse(v); } catch (e) { return def; }
    },
    set(k, v) { try { localStorage.setItem(PFX + k, JSON.stringify(v)); } catch (e) {} },
    del(k) { try { localStorage.removeItem(PFX + k); } catch (e) {} },
    clear() {
      try { Object.keys(localStorage).filter(k => k.indexOf(PFX) === 0).forEach(k => localStorage.removeItem(k)); } catch (e) {}
    }
  };
  if (/[?&]reset\b/.test(location.search)) { S.clear(); history.replaceState(null, '', location.pathname); }

  /* ------------------------------------------------------------ utils */
  const U = {
    $: (s, r) => (r || d).querySelector(s),
    $$: (s, r) => Array.from((r || d).querySelectorAll(s)),
    sleep: ms => new Promise(r => setTimeout(r, ms)),
    clamp: (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
    lerp: (a, b, t) => a + (b - a) * t,
    rand: (a, b) => a + Math.random() * (b - a),
    pick: a => a[Math.floor(Math.random() * a.length)],
    esc: s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),
    rng(seed) {
      let a = seed >>> 0;
      return () => {
        a |= 0; a = a + 0x6D2B79F5 | 0;
        let t = Math.imul(a ^ a >>> 15, 1 | a);
        t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
      };
    },
    hex(h) { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); },
    mix(a, b, t) {
      const A = U.hex(a), B = U.hex(b);
      return 'rgb(' + A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',') + ')';
    },
    /* morph text from current content to `to`, glyph noise in between */
    scramble(el, to, dur = 1400) {
      return new Promise(res => {
        const token = {}; el._scr = token;
        const from = el._scrTo || el.textContent, glyphs = '▓▒░█#%&@/\\<>_=+*';
        el._scrTo = to;
        const len = Math.max(from.length, to.length), t0 = performance.now();
        const step = now => {
          if (el._scr !== token) return res();
          const p = U.clamp((now - t0) / dur) * 1.25;
          let out = '';
          for (let i = 0; i < len; i++) {
            const r = i / len;
            if (p >= r + 0.25) out += to[i] || '';
            else if (p >= r) out += glyphs[Math.random() * glyphs.length | 0];
            else out += from[i] || '';
          }
          el.textContent = out;
          if (p < 1.25) requestAnimationFrame(step); else { el.textContent = to; res(); }
        };
        requestAnimationFrame(step);
      });
    },
    /* typewriter into element; returns promise */
    type(el, text, speed = 40, jitter = 25, onChar) {
      return new Promise(res => {
        let i = 0;
        const next = () => {
          if (i >= text.length) return res();
          el.textContent += text[i];
          if (onChar) onChar(text[i], i);
          i++;
          const ch = text[i - 1];
          const pause = ch === '\n' ? speed * 6 : (ch === '.' ? speed * 4 : 0);
          setTimeout(next, speed + Math.random() * jitter + pause);
        };
        next();
      });
    },
    inView(el, pad = 0) {
      const r = el.getBoundingClientRect();
      return r.bottom > -pad && r.top < innerHeight + pad;
    },
    throttle(fn, ms) {
      let t = 0;
      return (...a) => { const n = Date.now(); if (n - t >= ms) { t = n; fn(...a); } };
    }
  };

  /* ------------------------------------------------------------ visitor profile (all local, nothing leaves the browser) */
  const ua = navigator.userAgent || '';
  const touch = (w.matchMedia && matchMedia('(pointer:coarse)').matches) || 'ontouchstart' in w;
  function detectDevice() {
    if (/iPhone/.test(ua)) return 'iPhone';
    if (/iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'iPad';
    if (/Android/.test(ua)) return /Mobile/.test(ua) ? 'Android phone' : 'Android tablet';
    if (/CrOS/.test(ua)) return 'Chromebook';
    if (/Mac OS X|Macintosh/.test(ua)) return 'Mac';
    if (/Windows/.test(ua)) return 'Windows PC';
    if (/Linux/.test(ua)) return 'Linux computer';
    return 'screen';
  }
  function detectBrowser() {
    if (/Edg\//.test(ua)) return 'Edge';
    if (/OPR\//.test(ua)) return 'Opera';
    if (/Firefox\//.test(ua)) return 'Firefox';
    if (/Chrome\//.test(ua)) return 'Chrome';
    if (/Safari\//.test(ua)) return 'Safari';
    return 'browser';
  }
  let tz = '';
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
  let city = tz.indexOf('/') > -1 ? tz.split('/').pop().replace(/_/g, ' ') : '';
  if (/^(UTC|GMT|Etc)/i.test(city) || /^Etc/.test(tz)) city = '';

  const visits = (S.get('visits', 0) || 0) + (sessionStorage.getItem('s0n:counted') ? 0 : 1);
  try { if (!sessionStorage.getItem('s0n:counted')) { sessionStorage.setItem('s0n:counted', '1'); S.set('visits', visits); } } catch (e) {}
  if (!S.get('firstSeen')) S.set('firstSeen', Date.now());

  const V = {
    tz, city: city || 'the town you live in', cityKnown: !!city,
    device: detectDevice(), browser: detectBrowser(), touch,
    lang: navigator.language || 'en',
    screen: (screen.width || innerWidth) + '×' + (screen.height || innerHeight),
    cores: navigator.hardwareConcurrency || 0,
    visits,
    battery: null, charging: null,
    get name() { return (S.get('name', '') || '').trim(); },
    set name(v) { S.set('name', String(v || '').trim().slice(0, 32)); },
    get nameOr() { return this.name || 'you'; },
    get alias() { return this.name ? this.name.toLowerCase().replace(/\s+/g, '_') : 'reader_' + (this.cityKnown ? this.city.toLowerCase().replace(/\s+/g, '') : 'unknown'); }
  };
  try {
    if (navigator.getBattery) navigator.getBattery().then(b => { V.battery = Math.round(b.level * 100); V.charging = b.charging; }).catch(() => {});
  } catch (e) {}

  /* ------------------------------------------------------------ time */
  const T = {
    clock(dt = new Date(), secs = false) {
      return dt.toLocaleTimeString('en-US', secs ? { hour: 'numeric', minute: '2-digit', second: '2-digit' } : { hour: 'numeric', minute: '2-digit' });
    },
    date(dt = new Date()) { return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); },
    longDate(dt = new Date()) { return dt.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }); },
    weekday(dt = new Date()) { return dt.toLocaleDateString('en-US', { weekday: 'long' }); },
    part(h = new Date().getHours()) {
      if (h < 5) return 'the middle of the night';
      if (h < 12) return 'the morning';
      if (h < 17) return 'the afternoon';
      if (h < 21) return 'the evening';
      return 'late at night';
    },
    untilMorning() {
      const n = new Date(), m = new Date(n);
      m.setHours(6, 0, 0, 0);
      if (m <= n) m.setDate(m.getDate() + 1);
      return m - n;
    },
    hms(ms) {
      const s = Math.max(0, Math.floor(ms / 1000));
      const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60;
      return (h ? h + ':' : '') + String(m).padStart(h ? 2 : 1, '0') + ':' + String(x).padStart(2, '0');
    },
    words(ms) {
      const s = Math.floor(ms / 1000), m = Math.floor(s / 60);
      if (m < 1) return s + ' seconds';
      return m + (m === 1 ? ' minute' : ' minutes') + ' and ' + (s % 60) + ' seconds';
    }
  };

  /* ------------------------------------------------------------ behaviour tracking */
  const Track = {
    t0: performance.now(), scroll: 0, mouse: 0, clicks: 0, keys: 0, away: 0, awayMs: 0,
    lastActive: performance.now(), lastX: null, lastY: null, px: innerWidth / 2, py: innerHeight / 2,
    _lastScroll: scrollY, _hiddenAt: 0,
    get elapsed() { return performance.now() - this.t0; },
    get idle() { return performance.now() - this.lastActive; },
    get meters() { return this.mouse / 3780; },
    poke() { this.lastActive = performance.now(); },
    init() {
      const me = this;
      w.addEventListener('mousemove', e => {
        if (me.lastX !== null) me.mouse += Math.hypot(e.clientX - me.lastX, e.clientY - me.lastY);
        me.lastX = e.clientX; me.lastY = e.clientY; me.px = e.clientX; me.py = e.clientY; me.poke();
      }, { passive: true });
      w.addEventListener('touchmove', e => {
        const t = e.touches[0]; if (!t) return;
        if (me.lastX !== null) me.mouse += Math.hypot(t.clientX - me.lastX, t.clientY - me.lastY);
        me.lastX = t.clientX; me.lastY = t.clientY; me.px = t.clientX; me.py = t.clientY; me.poke();
      }, { passive: true });
      w.addEventListener('touchstart', e => { const t = e.touches[0]; if (t) { me.px = t.clientX; me.py = t.clientY; me.lastX = t.clientX; me.lastY = t.clientY; } me.poke(); }, { passive: true });
      w.addEventListener('scroll', () => { me.scroll += Math.abs(scrollY - me._lastScroll); me._lastScroll = scrollY; me.poke(); }, { passive: true });
      w.addEventListener('click', () => { me.clicks++; me.poke(); }, true);
      w.addEventListener('keydown', () => { me.keys++; me.poke(); }, true);
      d.addEventListener('visibilitychange', () => {
        if (d.hidden) { me._hiddenAt = performance.now(); me.away++; }
        else if (me._hiddenAt) { me.awayMs = performance.now() - me._hiddenAt; }
      });
    }
  };
  Track.init();

  /* ------------------------------------------------------------ audio (all synthesized) */
  const A = {
    ctx: null, out: null, nb: null,
    init() {
      if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return true; }
      const AC = w.AudioContext || w.webkitAudioContext;
      if (!AC) return false;
      const c = this.ctx = new AC();
      this.out = c.createGain(); this.out.gain.value = 0.9;
      const lim = c.createDynamicsCompressor();
      lim.threshold.value = -16; lim.ratio.value = 14; lim.attack.value = 0.003; lim.release.value = 0.25;
      this.out.connect(lim); lim.connect(c.destination);
      const len = c.sampleRate * 2, b = c.createBuffer(1, len, c.sampleRate), ch = b.getChannelData(0);
      for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
      this.nb = b;
      return true;
    },
    get ok() { return !!this.ctx; },
    get now() { return this.ctx ? this.ctx.currentTime : 0; },
    noise() { const s = this.ctx.createBufferSource(); s.buffer = this.nb; s.loop = true; return s; },
    panner(v) {
      const c = this.ctx;
      if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = v; return p; }
      return c.createGain();
    },
    kill() {
      if (this.ctx) { const t = this.ctx.currentTime; this.out.gain.cancelScheduledValues(t); this.out.gain.setValueAtTime(0, t); }
      try { speechSynthesis.cancel(); } catch (e) {}
    },
    revive(v = 0.9) { if (this.ctx) { const t = this.ctx.currentTime; this.out.gain.cancelScheduledValues(t); this.out.gain.setValueAtTime(v, t); } },

    /* low detuned drone */
    drone(base = 43) {
      if (!this.ok) return null;
      const c = this.ctx, g = c.createGain(), lp = c.createBiquadFilter();
      g.gain.value = 0; lp.type = 'lowpass'; lp.frequency.value = 240; lp.Q.value = 3;
      const spec = [[1, 'sine', 0.5], [1.013, 'sine', 0.45], [2.004, 'sawtooth', 0.1], [1.497, 'triangle', 0.14], [0.5, 'sine', 0.35]];
      const oscs = spec.map(([m, type, v]) => {
        const o = c.createOscillator(), og = c.createGain();
        o.type = type; o.frequency.value = base * m; o._m = m; og.gain.value = v;
        o.connect(og); og.connect(lp); o.start(); return o;
      });
      const lfo = c.createOscillator(), lg = c.createGain();
      lfo.frequency.value = 0.06; lg.gain.value = 90; lfo.connect(lg); lg.connect(lp.frequency); lfo.start();
      lp.connect(g); g.connect(this.out);
      return {
        level(v, s = 2) { g.gain.setTargetAtTime(v, c.currentTime, s / 3); },
        pitch(mult, s = 4) { oscs.forEach(o => o.frequency.setTargetAtTime(base * o._m * mult, c.currentTime, s / 3)); },
        bright(f, s = 3) { lp.frequency.setTargetAtTime(f, c.currentTime, s / 3); }
      };
    },
    /* room tone / tape hiss */
    hiss(hp = 300, lpf = 2400) {
      if (!this.ok) return null;
      const c = this.ctx, n = this.noise(), h = c.createBiquadFilter(), l = c.createBiquadFilter(), g = c.createGain();
      h.type = 'highpass'; h.frequency.value = hp; l.type = 'lowpass'; l.frequency.value = lpf; g.gain.value = 0;
      n.connect(h); h.connect(l); l.connect(g); g.connect(this.out); n.start();
      return { level(v, s = 1) { g.gain.setTargetAtTime(v, c.currentTime, s / 3); } };
    },
    /* breathing, panned (default: just behind the left shoulder) */
    breath(pan = -0.7) {
      if (!this.ok) return null;
      const c = this.ctx, n = this.noise(), bp = c.createBiquadFilter(), g = c.createGain(), p = this.panner(pan);
      bp.type = 'bandpass'; bp.frequency.value = 700; bp.Q.value = 0.9; g.gain.value = 0;
      n.connect(bp); bp.connect(g); g.connect(p); p.connect(this.out); n.start();
      let vol = 0, period = 4.2, on = false;
      const cycle = () => {
        if (!on) return;
        const t = c.currentTime, inh = period * 0.42, exh = period * 0.5;
        g.gain.cancelScheduledValues(t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol * 0.7, t + inh);
        g.gain.linearRampToValueAtTime(0.0001, t + inh + 0.15);
        g.gain.linearRampToValueAtTime(vol, t + inh + 0.35);
        g.gain.linearRampToValueAtTime(0.0001, t + inh + exh);
        bp.frequency.setValueAtTime(1100, t); bp.frequency.linearRampToValueAtTime(1500, t + inh);
        bp.frequency.setValueAtTime(650, t + inh + 0.2); bp.frequency.linearRampToValueAtTime(420, t + inh + exh);
        setTimeout(cycle, period * 1000);
      };
      return {
        set(v, per) { vol = v; if (per) period = per; if (!on && v > 0) { on = true; cycle(); } },
        stop() { on = false; g.gain.setTargetAtTime(0, c.currentTime, 0.3); },
        pan(v) { if (p.pan) p.pan.setTargetAtTime(v, c.currentTime, 0.5); }
      };
    },
    thump(t, v, f = 58) {
      const c = this.ctx, o = c.createOscillator(), g = c.createGain();
      o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.6, t + 0.16);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(v, 0.0002), t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.26);
      o.connect(g); g.connect(this.out); o.start(t); o.stop(t + 0.3);
    },
    heart() {
      if (!this.ok) return null;
      const me = this; let bpm = 54, vol = 0, on = false;
      const beat = () => {
        if (!on) return;
        const t = me.ctx.currentTime + 0.02;
        me.thump(t, vol); me.thump(t + 0.24, vol * 0.65, 52);
        setTimeout(beat, 60000 / bpm);
      };
      return { set(v, b) { vol = v; if (b) bpm = b; if (!on && v > 0) { on = true; beat(); } }, stop() { on = false; } };
    },
    tone(freqs, dur, vol = 0.08, type = 'sine', when = 0) {
      if (!this.ok) return;
      const c = this.ctx, t = c.currentTime + when, g = c.createGain();
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.02);
      g.gain.setValueAtTime(vol, t + dur - 0.04); g.gain.linearRampToValueAtTime(0, t + dur);
      g.connect(this.out);
      [].concat(freqs).forEach(f => { const o = c.createOscillator(); o.type = type; o.frequency.value = f; o.connect(g); o.start(t); o.stop(t + dur + 0.05); });
    },
    /* data-burst chirps (fictional broadcast header) */
    burst(dur = 1, vol = 0.035, when = 0) {
      if (!this.ok) return;
      const c = this.ctx, t = c.currentTime + when, o = c.createOscillator(), g = c.createGain();
      o.type = 'square';
      for (let x = 0; x < dur; x += 0.0039) o.frequency.setValueAtTime(Math.random() < 0.5 ? 2083.3 : 1562.5, t + x);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.setValueAtTime(vol, t + dur - 0.01); g.gain.linearRampToValueAtTime(0, t + dur);
      o.connect(g); g.connect(this.out); o.start(t); o.stop(t + dur + 0.02);
    },
    glitch(vol = 0.04) {
      if (!this.ok) return;
      const c = this.ctx, t = c.currentTime;
      for (let i = 0; i < 4; i++) {
        const o = c.createOscillator(), g = c.createGain(), s = t + i * 0.045;
        o.type = 'square'; o.frequency.value = U.rand(80, 1600);
        g.gain.setValueAtTime(vol, s); g.gain.setValueAtTime(0, s + 0.03);
        o.connect(g); g.connect(this.out); o.start(s); o.stop(s + 0.04);
      }
    },
    sweep(from, to, dur, vol = 0.06, q = 12) {
      if (!this.ok) return;
      const c = this.ctx, t = c.currentTime, n = this.noise(), bp = c.createBiquadFilter(), g = c.createGain();
      bp.type = 'bandpass'; bp.Q.value = q; bp.frequency.setValueAtTime(from, t); bp.frequency.exponentialRampToValueAtTime(to, t + dur);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * 0.2); g.gain.linearRampToValueAtTime(0, t + dur);
      n.connect(bp); bp.connect(g); g.connect(this.out); n.start(t); n.stop(t + dur + 0.05);
    },
    clunk() {
      if (!this.ok) return;
      const t = this.ctx.currentTime;
      this.thump(t, 0.35, 90); this.thump(t + 0.09, 0.25, 140);
      this.sweep(3000, 2500, 0.05, 0.08, 2);
    },
    /* a small music box. decay 0..1 slows, detunes and drops notes */
    musicBox() {
      if (!this.ok) return null;
      const c = this.ctx, me = this, bus = c.createGain(), dl = c.createDelay(1), fb = c.createGain();
      bus.gain.value = 0.11; dl.delayTime.value = 0.31; fb.gain.value = 0.33;
      bus.connect(me.out); bus.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(me.out);
      const mel = [0, 3, 7, 3, 12, 10, 7, null, 5, 3, 2, 3, 0, -2, 0, null, 7, 8, 7, 5, 3, 5, 7, null, 12, 10, 8, 7, 5, 3, 2, 0, null, null];
      let i = 0, on = false, decay = 0, timer = null;
      const note = semi => {
        const t = c.currentTime, f = 523.25 * Math.pow(2, (semi + (Math.random() - 0.5) * decay * 1.4 - decay * 0.6) / 12);
        [[1, 1], [3.01, 0.14], [5.4, 0.05]].forEach(([m, v]) => {
          const o = c.createOscillator(), g = c.createGain();
          o.frequency.value = f * m;
          g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.5);
          o.connect(g); g.connect(bus); o.start(t); o.stop(t + 1.6);
        });
      };
      const step = () => {
        if (!on) return;
        const n = mel[i % mel.length]; i++;
        if (n !== null && !(decay > 0.45 && Math.random() < decay * 0.3)) note(n);
        if (decay > 0.6 && Math.random() < 0.15) i--; // stuck needle
        timer = setTimeout(step, 400 * (1 + decay * 1.6) + Math.random() * decay * 180);
      };
      return {
        play() { if (on) return; on = true; bus.gain.setTargetAtTime(0.11, c.currentTime, 0.1); step(); },
        stop() { on = false; clearTimeout(timer); bus.gain.setTargetAtTime(0, c.currentTime, 0.2); },
        get on() { return on; },
        decay(v) { decay = v; }
      };
    }
  };

  /* speech — the browser's own voice, flattened */
  let voices = [];
  function loadVoices() { try { voices = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)); } catch (e) {} }
  if ('speechSynthesis' in w) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
  function speak(text, o = {}) {
    return new Promise(res => {
      if (!('speechSynthesis' in w) || o.mute) return setTimeout(res, o.fallback || text.length * 60);
      try {
        const u = new SpeechSynthesisUtterance(text);
        const pref = o.voice || /Daniel|Fred|Alex|Google UK English Male|Microsoft David|Microsoft Mark|Google US English/i;
        u.voice = voices.find(v => pref.test(v.name)) || voices[0] || null;
        u.pitch = o.pitch ?? 0.4; u.rate = o.rate ?? 0.8; u.volume = o.volume ?? 0.7;
        let done = false;
        const fin = () => { if (!done) { done = true; res(); } };
        u.onend = fin; u.onerror = fin;
        setTimeout(fin, (o.fallback || text.length * 95) + 2500);
        speechSynthesis.speak(u);
      } catch (e) { setTimeout(res, text.length * 60); }
    });
  }

  /* ------------------------------------------------------------ procedural art: cheap digital camera photos */
  function rr(c, x, y, w2, h, r) {
    c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w2 - r, y); c.quadraticCurveTo(x + w2, y, x + w2, y + r);
    c.lineTo(x + w2, y + h - r); c.quadraticCurveTo(x + w2, y + h, x + w2 - r, y + h); c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  }
  function poly(c, pts, fill) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach(p => c.lineTo(p[0], p[1])); c.closePath(); c.fillStyle = fill; c.fill(); }
  function glow(c, x, y, r, col) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  function flash(c, W, H, x = 0.35, y = 0.3, s = 0.35) { glow(c, W * x, H * y, W * 0.5, 'rgba(255,255,245,' + s + ')'); }

  /* the figure: too tall, narrow shoulders, long neck, arms past the knees */
  function figure(c, x, footY, h, o = {}) {
    const top = footY - h, hr = h * 0.068, neck = h * 0.11, sh = h * 0.12;
    c.save();
    try { c.filter = 'blur(' + (o.blur ?? 0.8) + 'px)'; } catch (e) {}
    const col = o.color || 'rgba(5,5,7,0.95)';
    c.fillStyle = col; c.strokeStyle = col;
    c.beginPath(); c.ellipse(x + h * 0.012, top + hr, hr * 0.82, hr * 1.18, o.tilt ?? 0.16, 0, Math.PI * 2); c.fill();
    c.fillRect(x - hr * 0.22, top + hr * 1.9, hr * 0.44, neck);
    const sy = top + hr * 2 + neck * 0.85;
    c.beginPath();
    c.moveTo(x - sh, sy + h * 0.02); c.quadraticCurveTo(x, sy - h * 0.02, x + sh, sy + h * 0.02);
    c.lineTo(x + sh * 0.85, sy + h * 0.44); c.lineTo(x + sh * 0.5, footY); c.lineTo(x + sh * 0.1, footY);
    c.lineTo(x, sy + h * 0.5); c.lineTo(x - sh * 0.1, footY); c.lineTo(x - sh * 0.5, footY); c.lineTo(x - sh * 0.85, sy + h * 0.44);
    c.closePath(); c.fill();
    c.lineCap = 'round'; c.lineWidth = h * 0.034;
    c.beginPath(); c.moveTo(x - sh * 0.92, sy + h * 0.04); c.lineTo(x - sh * 1.2, sy + h * 0.66);
    c.moveTo(x + sh * 0.92, sy + h * 0.04); c.lineTo(x + sh * 1.12, sy + h * 0.68); c.stroke();
    if (o.face) {
      const fy = top + hr, a = o.face;
      c.fillStyle = 'rgba(190,178,158,' + a + ')';
      c.beginPath(); c.ellipse(x + h * 0.012, fy, hr * 0.66, hr * 0.98, o.tilt ?? 0.16, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgba(0,0,0,' + (a * 1.2) + ')';
      c.beginPath(); c.ellipse(x - hr * 0.28, fy - hr * 0.3, hr * 0.13, hr * 0.08, 0, 0, 7); c.fill();
      c.beginPath(); c.ellipse(x + hr * 0.3, fy - hr * 0.2, hr * 0.12, hr * 0.07, 0, 0, 7); c.fill();
      c.fillStyle = 'rgba(30,0,0,' + a + ')';
      c.beginPath(); c.ellipse(x + hr * 0.02, fy + hr * 0.42, hr * 0.5, hr * 0.17, 0.05, 0, 7); c.fill();
      c.fillStyle = 'rgba(240,232,210,' + a + ')';
      for (let k = 0; k < 11; k++) { c.beginPath(); c.arc(x - hr * 0.42 + k * hr * 0.085, fy + hr * 0.36 + Math.sin(k / 10 * Math.PI) * hr * 0.05, hr * 0.04, 0, 7); c.fill(); }
    }
    c.restore();
  }

  const SCENES = {
    street(c, W, H, r, p, o) {
      let g = c.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#07080c'); g.addColorStop(0.55, '#15161a'); g.addColorStop(1, '#1d1b18');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 7; i++) {
        const bx = i * W / 6 - 12 + r() * 12, bw = W / 7 + r() * 20, bh = H * 0.28 + r() * H * 0.25;
        c.fillStyle = 'rgb(' + (11 + r() * 8 | 0) + ',' + (11 + r() * 8 | 0) + ',' + (14 + r() * 8 | 0) + ')';
        c.fillRect(bx, H * 0.55 - bh, bw, bh);
        for (let wy = H * 0.55 - bh + 8; wy < H * 0.52; wy += 14) for (let wx = bx + 5; wx < bx + bw - 8; wx += 12) {
          c.fillStyle = r() < 0.12 ? 'rgba(214,170,90,.8)' : 'rgba(25,25,28,.9)'; c.fillRect(wx, wy, 5, 7);
        }
      }
      c.fillStyle = '#25231e'; c.fillRect(0, H * 0.55, W, H * 0.07);
      c.fillStyle = '#121109'; c.fillRect(0, H * 0.62, W, H * 0.38);
      c.fillStyle = 'rgba(160,150,110,.25)'; for (let x = 10; x < W; x += 48) c.fillRect(x, H * 0.8, 22, 2);
      const lx = W * 0.74;
      c.fillStyle = '#0b0b0b'; c.fillRect(lx, H * 0.16, 3, H * 0.42);
      glow(c, lx, H * 0.17, W * 0.3, 'rgba(255,165,70,.35)');
      c.save(); c.globalAlpha = 0.25; c.fillStyle = '#ffae5a'; c.beginPath(); c.ellipse(lx, H * 0.6, W * 0.16, H * 0.05, 0, 0, 7); c.fill(); c.restore();
      c.strokeStyle = 'rgba(80,80,74,.8)'; c.lineWidth = 2; c.strokeRect(W * 0.22, H * 0.36, W * 0.17, H * 0.22);
      c.fillStyle = 'rgba(60,70,70,.25)'; c.fillRect(W * 0.22, H * 0.36, W * 0.17, H * 0.22);
      const fh = U.lerp(H * 0.24, H * 0.95, p), fx = U.lerp(W * 0.32, W * 0.46, p), fy = U.lerp(H * 0.585, H * 1.08, p);
      figure(c, fx, fy, fh, { face: p > 0.55 ? (p - 0.55) * 1.4 : 0, blur: 0.6 + p });
    },
    hallway(c, W, H, r, p, o) {
      const vx = W / 2, vy = H * 0.46, dw = W * 0.13, dh = H * 0.32;
      poly(c, [[0, H], [W, H], [vx + dw / 2, vy + dh / 2], [vx - dw / 2, vy + dh / 2]], '#2b2419');
      poly(c, [[0, 0], [W, 0], [vx + dw / 2, vy - dh / 2], [vx - dw / 2, vy - dh / 2]], '#141310');
      poly(c, [[0, 0], [vx - dw / 2, vy - dh / 2], [vx - dw / 2, vy + dh / 2], [0, H]], '#2f2c22');
      poly(c, [[W, 0], [vx + dw / 2, vy - dh / 2], [vx + dw / 2, vy + dh / 2], [W, H]], '#27251d');
      c.fillStyle = '#0a0908'; c.fillRect(vx - dw / 2, vy - dh / 2, dw, dh);
      [[0.12, 0.3], [0.3, 0.4]].forEach(([a, b]) => {
        poly(c, [[W * a, H * (0.18 + a * 0.3)], [W * b, H * (0.27 + b * 0.25)], [W * b, H * (0.7 - b * 0.15)], [W * a, H * (0.86 - a * 0.4)]], 'rgba(20,16,12,.85)');
        poly(c, [[W * (1 - a), H * (0.18 + a * 0.3)], [W * (1 - b), H * (0.27 + b * 0.25)], [W * (1 - b), H * (0.7 - b * 0.15)], [W * (1 - a), H * (0.86 - a * 0.4)]], 'rgba(18,14,10,.85)');
      });
      glow(c, vx, H * 0.08, W * 0.32, 'rgba(230,210,150,.28)');
      const fh = U.lerp(dh * 0.95, H * 1.25, p), fy = U.lerp(vy + dh / 2, H * 1.15, p);
      figure(c, vx + (r() - 0.5) * 6, fy, fh, { face: p > 0.4 ? Math.min(0.9, (p - 0.4) * 2.4) : 0, blur: 0.5 + p * 0.6 });
      if (o.peephole) {
        c.save(); c.beginPath(); c.rect(0, 0, W, H); c.arc(W / 2, H / 2, H * 0.47, 0, Math.PI * 2, true); c.fillStyle = '#000'; c.fill('evenodd');
        const g = c.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.48); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.9)');
        c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
      }
    },
    pillow(c, W, H, r, p) {
      let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#c9c2b2'); g.addColorStop(1, '#8f877a');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      g = c.createLinearGradient(0, H * 0.3, 0, H * 0.75); g.addColorStop(0, '#f4f1e8'); g.addColorStop(1, '#c9c3b5');
      rr(c, W * 0.16, H * 0.28, W * 0.68, H * 0.44, 34); c.fillStyle = g; c.fill();
      c.save(); try { c.filter = 'blur(6px)'; } catch (e) {}
      c.fillStyle = 'rgba(110,100,86,' + (0.3 + p * 0.3) + ')'; c.beginPath(); c.ellipse(W * 0.5, H * 0.48, W * 0.16, H * 0.1, 0, 0, 7); c.fill();
      if (p > 0.3) { c.beginPath(); c.ellipse(W * 0.66, H * 0.5, W * 0.12, H * 0.09, 0.2, 0, 7); c.fill(); }
      c.restore();
      flash(c, W, H, 0.4, 0.35, 0.45);
    },
    tin(c, W, H, r, p) {
      c.fillStyle = '#b9b2a3'; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 300; i++) { c.fillStyle = 'rgba(0,0,0,' + r() * 0.08 + ')'; c.fillRect(r() * W, r() * H, 2, 2); }
      c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(W * 0.53, H * 0.54, 78, 74, 0, 0, 7); c.fill();
      c.fillStyle = '#c88486'; c.beginPath(); c.arc(W * 0.5, H * 0.5, 74, 0, 7); c.fill();
      c.fillStyle = '#e8b0b2'; c.beginPath(); c.arc(W * 0.5, H * 0.5, 66, 0, 7); c.fill();
      c.fillStyle = '#6e1f25'; c.textAlign = 'center';
      c.font = 'italic bold 17px Georgia, serif'; c.fillText("Aunt Pell's", W * 0.5, H * 0.47);
      c.font = '10px Georgia, serif'; c.fillText('OVERNIGHT GUM CREAM', W * 0.5, H * 0.53);
      c.font = '8px Georgia, serif'; c.fillText('for a fuller smile by morning', W * 0.5, H * 0.59);
      flash(c, W, H, 0.42, 0.36, 0.5);
    },
    jar(c, W, H, r, p) {
      c.fillStyle = '#2b2721'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#4e3f2e'; c.fillRect(0, H * 0.68, W, H * 0.32);
      let g = c.createLinearGradient(W * 0.33, 0, W * 0.67, 0);
      g.addColorStop(0, '#9b8669'); g.addColorStop(0.45, '#dcc7a6'); g.addColorStop(1, '#8a7559');
      rr(c, W * 0.34, H * 0.3, W * 0.32, H * 0.42, 14); c.fillStyle = g; c.fill();
      c.fillStyle = '#6f6150'; rr(c, W * 0.33, H * (0.22 - p * 0.03), W * 0.34, H * 0.08, 5); c.fill();
      c.fillStyle = 'rgba(60,30,20,.9)'; c.fillRect(W * 0.35, H * 0.295, W * 0.3, 2 + p * 6);
      c.fillStyle = '#efe9dc'; c.fillRect(W * 0.38, H * 0.43, W * 0.24, H * 0.14);
      c.fillStyle = '#251c14'; c.textAlign = 'center'; c.font = 'bold 22px Georgia, serif'; c.fillText('HOME', W * 0.5, H * 0.535);
      flash(c, W, H, 0.5, 0.42, 0.55);
    },
    teeth(c, W, H, r, p, o) {
      c.fillStyle = o.sink ? '#cfcfc8' : '#4a3424'; c.fillRect(0, 0, W, H);
      if (!o.sink) {
        for (let y = 0; y < H; y += 21) { c.fillStyle = 'rgba(20,10,4,.6)'; c.fillRect(0, y, W, 2); }
        c.fillStyle = '#140d07'; c.fillRect(0, 0, W, H * 0.2);
        c.fillStyle = 'rgba(240,210,150,.85)'; c.fillRect(0, H * 0.2, W, 2);
        glow(c, W * 0.5, H * 0.21, W * 0.45, 'rgba(240,200,130,.15)');
      } else {
        glow(c, W * 0.5, H * 0.5, W * 0.4, 'rgba(255,255,255,.4)');
        c.fillStyle = '#2a2a28'; c.beginPath(); c.arc(W * 0.5, H * 0.62, 14, 0, 7); c.fill();
      }
      const n = 6 + Math.round(p * 12);
      for (let i = 0; i < n; i++) {
        const row = Math.floor(i / 9), k = i % 9;
        const x = W * 0.26 + k * 20 + (r() - 0.5) * 3, y = (o.sink ? H * 0.4 : H * 0.46) + row * 26 + (r() - 0.5) * 3;
        c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(x + 2, y + 4, 7, 8, 0, 0, 7); c.fill();
        const g = c.createRadialGradient(x - 2, y - 3, 1, x, y, 9); g.addColorStop(0, '#fffdf2'); g.addColorStop(1, '#cfc2a0');
        c.fillStyle = g; c.beginPath(); c.ellipse(x, y, 6.5, 8, 0, 0, 7); c.fill();
        if (o.sink && i % 3 === 0) { c.fillStyle = 'rgba(140,20,20,.6)'; c.beginPath(); c.arc(x, y + 7, 2.5, 0, 7); c.fill(); }
      }
      flash(c, W, H, 0.5, 0.5, 0.3);
    },
    elevator(c, W, H, r) {
      const g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, '#5d6060'); g.addColorStop(0.5, '#8f9291'); g.addColorStop(1, '#575a5a');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.fillStyle = 'rgba(0,0,0,.25)'; rr(c, W * 0.38, H * 0.06, W * 0.24, H * 0.88, 6); c.fill();
      const labels = ['4', '3', '2', '1', 'L'];
      labels.forEach((l, i) => {
        const y = H * 0.32 + i * H * 0.13;
        c.fillStyle = '#2b2b2b'; c.beginPath(); c.arc(W * 0.5, y, 12, 0, 7); c.fill();
        c.fillStyle = '#c9c9c4'; c.beginPath(); c.arc(W * 0.5, y, 9, 0, 7); c.fill();
        c.fillStyle = '#222'; c.font = 'bold 10px Arial'; c.textAlign = 'center'; c.fillText(l, W * 0.5, y + 4);
      });
      c.fillStyle = '#2b2b2b'; c.beginPath(); c.arc(W * 0.5, H * 0.17, 12, 0, 7); c.fill();
      c.save(); c.translate(W * 0.5, H * 0.17); c.rotate(-0.08);
      c.fillStyle = '#d9cd9c'; c.fillRect(-34, -11, 68, 22);
      c.fillStyle = '#2a2a6a'; c.font = 'italic 12px "Comic Sans MS", "Bradley Hand", cursive'; c.fillText('NOT YET', 0, 4);
      c.restore();
      flash(c, W, H, 0.55, 0.2, 0.4);
    },
    vhs(c, W, H, r, p) {
      c.fillStyle = '#1b2633'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#243241'; c.fillRect(0, H * 0.6, W, H * 0.4);
      c.fillStyle = '#d8d8cf'; c.fillRect(W * 0.72, H * 0.14, W * 0.12, H * 0.2);
      c.fillStyle = '#8a2b2b'; c.fillRect(W * 0.72, H * 0.14, W * 0.12, H * 0.04);
      figure(c, W * (0.45 + p * 0.03), H * 0.86, H * (0.62 + p * 0.3), { color: 'rgba(6,8,12,.92)', blur: 1.2, face: 0.35 + p * 0.4 });
      c.fillStyle = '#3a2c20'; c.fillRect(W * 0.18, H * 0.64, W * 0.64, H * 0.06); c.fillRect(W * 0.22, H * 0.7, 6, H * 0.3); c.fillRect(W * 0.76, H * 0.7, 6, H * 0.3);
      for (let i = 0; i < 4; i++) { const y = r() * H; c.fillStyle = 'rgba(220,230,255,' + (0.05 + r() * 0.12) + ')'; c.fillRect(0, y, W, 2 + r() * 5); }
      const ty = H * (0.82 + r() * 0.1); const im = c.getImageData(0, ty, W, 10); c.putImageData(im, 14, ty);
      c.fillStyle = '#eef'; c.font = 'bold 14px "Courier New", monospace'; c.textAlign = 'left'; c.fillText('PLAY ▶', 14, 24);
    },
    bed(c, W, H, r, p, o) {
      c.fillStyle = '#2a2620'; c.fillRect(0, 0, W, H);
      c.save(); c.translate(W * 0.55, H * 0.55); c.rotate(-0.35);
      c.fillStyle = '#5a5249'; c.fillRect(-90, -60, 180, 140);
      c.fillStyle = '#6f675c'; c.fillRect(-90, -10, 180, 90);
      c.fillStyle = '#d2cbbb'; rr(c, -70, -55, 60, 36, 10); c.fill();
      c.fillStyle = '#3b2a20'; c.beginPath(); c.arc(-42, -38, 16, 0, 7); c.fill();
      c.fillStyle = '#b39a82'; c.beginPath(); c.ellipse(-40, -34, 11, 13, 0, 0, 7); c.fill();
      if (o.awake) {
        c.fillStyle = '#000'; c.beginPath(); c.arc(-44, -37, 2, 0, 7); c.arc(-36, -37, 2, 0, 7); c.fill();
        c.fillStyle = '#fff'; c.fillRect(-44.5, -38, 1, 1); c.fillRect(-36.5, -38, 1, 1);
      }
      c.restore();
      if (p > 0.05) {
        c.save(); try { c.filter = 'blur(1.4px)'; } catch (e) {}
        c.fillStyle = 'rgba(4,4,6,.95)';
        const s = 0.6 + p * 0.9, fx = W * 0.2, fy = H * 0.45;
        c.beginPath(); c.ellipse(fx, fy, 36 * s, 20 * s, 0.4, 0, 7); c.fill();
        c.beginPath(); c.arc(fx + 6 * s, fy - 6 * s, 13 * s, 0, 7); c.fill();
        c.restore();
      }
      glow(c, W * 0.1, H * 0.1, W * 0.5, 'rgba(120,140,170,.12)');
    },
    ceiling(c, W, H) {
      poly(c, [[0, 0], [W, 0], [W * 0.55, H * 0.45], [0, H * 0.3]], '#6b6a66');
      poly(c, [[0, H * 0.3], [W * 0.55, H * 0.45], [W * 0.5, H], [0, H]], '#52514c');
      poly(c, [[W, 0], [W, H], [W * 0.5, H], [W * 0.55, H * 0.45]], '#45443f');
      glow(c, W * 0.55, H * 0.45, W * 0.3, 'rgba(0,0,0,.4)');
    }
  };

  function post(c, W, H, o) {
    let id;
    try { id = c.getImageData(0, 0, W, H); } catch (e) { return; } // canvas is tainted when opened from file://
    const px = id.data, cx = W / 2, cy = H / 2, md = Math.hypot(cx, cy);
    const g = o.grain ?? 24, t = o.tint || [1.05, 1.0, 0.9], vig = o.vig ?? 0.7;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4, n = (Math.random() - 0.5) * g;
      const v = 1 - Math.pow(Math.hypot(x - cx, y - cy) / md, 2) * vig;
      px[i] = (px[i] * t[0] + n) * v;
      px[i + 1] = (px[i + 1] * t[1] + n) * v;
      px[i + 2] = (px[i + 2] * t[2] + n + (Math.random() - 0.5) * 10) * v;
    }
    c.putImageData(id, 0, 0);
  }
  function stamp(c, W, H, text) {
    c.font = 'bold ' + Math.round(H / 19) + 'px "Courier New", monospace'; c.textAlign = 'right';
    c.fillStyle = 'rgba(255,145,35,.92)'; c.shadowColor = 'rgba(255,80,0,.7)'; c.shadowBlur = 3;
    c.fillText(text, W - Math.round(W / 32), H - Math.round(H / 24)); c.shadowBlur = 0;
  }
  const imgCache = {};
  function loadImg(src) {
    if (!imgCache[src]) {
      imgCache[src] = new Promise((res, rej) => {
        const i = new Image();
        i.decoding = 'async';
        i.onload = () => res(i); i.onerror = rej;
        i.src = src;
      });
    }
    return imgCache[src];
  }

  const Art = {
    photo(cv, scene, o = {}) {
      const W = cv.width = o.w || 320, H = cv.height = o.h || 240, c = cv.getContext('2d');
      const r = U.rng(o.seed || 11);
      c.save(); (SCENES[scene] || SCENES.hallway)(c, W, H, r, U.clamp(o.prox || 0), o); c.restore();
      post(c, W, H, o);
      if (o.stamp) stamp(c, W, H, o.stamp);
    },
    /* a real photo, roughed up the same way. resolves false if it can't load, so callers can fall back */
    image(cv, src, o = {}) {
      return loadImg(src).then(img => {
        const iw = img.naturalWidth, ih = img.naturalHeight;
        const W = cv.width = o.w || iw, H = cv.height = o.h || Math.round(W * ih / iw), c = cv.getContext('2d');
        const dr = W / H, sr = iw / ih;
        let sx = 0, sy = 0, sw = iw, sh = ih;
        if (sr > dr) { sw = ih * dr; sx = U.clamp((o.focusX ?? 0.5) * iw - sw / 2, 0, iw - sw); }
        else { sh = iw / dr; sy = U.clamp((o.focusY ?? 0.5) * ih - sh * 0.55, 0, ih - sh); }
        c.drawImage(img, sx, sy, sw, sh, 0, 0, W, H);
        if (o.osd) {
          c.font = 'bold ' + Math.round(H / 17) + 'px "Courier New", monospace'; c.textAlign = 'left';
          c.fillStyle = 'rgba(235,240,255,.9)'; c.fillText(o.osd, Math.round(W / 22), Math.round(H / 10));
        }
        post(c, W, H, { grain: o.grain ?? 14, tint: [1, 1, 1], vig: o.vig ?? 0.2 });
        if (o.stamp) stamp(c, W, H, o.stamp);
        return true;
      }).catch(() => false);
    },
    preload(src) { return loadImg(src).catch(() => null); },
    /* the face: a photocopy of a photocopy of a face */
    face(cv, o = {}) {
      const W = cv.width = o.w || 360, H = cv.height = o.h || 460, c = cv.getContext('2d');
      c.fillStyle = '#6d6b67'; c.fillRect(0, 0, W, H);
      let g = c.createRadialGradient(W / 2, H * 0.4, 10, W / 2, H * 0.46, W * 0.55);
      g.addColorStop(0, '#ebe6dc'); g.addColorStop(0.6, '#a8a398'); g.addColorStop(1, '#2f2e2b');
      c.fillStyle = g; c.beginPath(); c.ellipse(W / 2, H * 0.47, W * 0.35, H * 0.45, 0.03, 0, 7); c.fill();
      c.save(); try { c.filter = 'blur(3px)'; } catch (e) {}
      c.fillStyle = '#0d0d0d';
      c.beginPath(); c.ellipse(W * 0.36, H * 0.355, W * 0.08, H * 0.032, -0.22, 0, 7); c.fill();
      c.beginPath(); c.ellipse(W * 0.655, H * 0.39, W * 0.07, H * 0.026, 0.18, 0, 7); c.fill();
      c.beginPath(); c.ellipse(W * 0.47, H * 0.5, 5, 4, 0, 0, 7); c.ellipse(W * 0.53, H * 0.505, 5, 4, 0, 0, 7); c.fill();
      c.restore();
      c.fillStyle = '#fff'; c.fillRect(W * 0.365, H * 0.352, 2, 2); c.fillRect(W * 0.652, H * 0.388, 2, 2);
      c.fillStyle = '#140505'; c.beginPath(); c.ellipse(W / 2, H * 0.655, W * 0.31, H * 0.085, 0, 0, 7); c.fill();
      const rows = [[0.92, 0.72, 5.5, '#f1ebdc', -1], [0.92, 0.72, 5.5, '#e9e1cc', 1], [0.7, 0.4, 4, '#a59c88', -1], [0.7, 0.4, 4, '#958c78', 1]];
      rows.forEach(([kx, ky, rad, col, side]) => {
        const n = Math.round(30 * kx);
        for (let i = 0; i <= n; i++) {
          const a = side < 0 ? Math.PI + 0.18 + (Math.PI - 0.36) * i / n : 0.18 + (Math.PI - 0.36) * i / n;
          if (Math.random() < 0.06) continue;
          const x = W / 2 + Math.cos(a) * W * 0.31 * kx + (Math.random() - 0.5) * 4;
          const y = H * 0.655 + Math.sin(a) * H * 0.085 * ky + (Math.random() - 0.5) * 5;
          const rr2 = rad * (0.7 + Math.random() * 0.6);
          c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rr2, rr2 * (1 + Math.random() * 0.4), (Math.random() - 0.5) * 0.6, 0, 7); c.fill();
        }
      });
      const id = c.getImageData(0, 0, W, H), px = id.data;
      for (let i = 0; i < px.length; i += 4) {
        let l = (px[i] + px[i + 1] + px[i + 2]) / 3 + (Math.random() - 0.5) * 70;
        l = l > 120 ? 255 - (255 - l) * 0.35 : l * 0.3;
        px[i] = l; px[i + 1] = l * 0.97; px[i + 2] = l * 0.92;
      }
      c.putImageData(id, 0, 0);
      c.fillStyle = 'rgba(0,0,0,.25)';
      for (let i = 0; i < 6; i++) c.fillRect(Math.random() * W, 0, 1 + Math.random() * 2, H);
    }
  };

  /* ghost cursor svg */
  const CURSOR_SVG = '<svg width="18" height="26" viewBox="0 0 18 26" aria-hidden="true"><path d="M1 1 L1 20 L6 15.2 L9.5 23.5 L12.6 22.2 L9.1 14.2 L15.8 14.2 Z" fill="#fff" stroke="#000" stroke-width="1.3" stroke-linejoin="round"/></svg>';

  w.S0 = { S, U, V, T, Track, A, speak, Art, CURSOR_SVG };
})(window, document);
