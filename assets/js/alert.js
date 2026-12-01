/* still0nline — the broadcast. A fictional civil alert, read by the machine you're holding. */
(function (w, d) {
  'use strict';
  const { S, U, V, T, A, speak } = S0;

  const FAKE = [
    'M. OKAFOR', 'D. HALVORSEN', 'J. RUIZ', 'A. LINDQVIST', 'P. NAKAMURA', 'R. OSTRANDER', 'E. MEDLIN', 'S. PELL',
    'T. ABERNATHY', 'L. MORENO', 'K. VASQUEZ', 'H. KOWALSKI', 'B. ADEYEMI', 'C. FONTAINE', 'N. IVANOVA', 'G. HOLLOWAY',
    'F. OYELARAN', 'I. BRANDT', 'Y. TANAKA', 'O. DUBOIS', 'V. PETRENKO', 'W. ACHTERBERG', 'Z. QUISPE', 'U. MAHMOUD'
  ];

  function build() {
    d.body.className = 'alert';
    d.body.innerHTML = `
<div id="tv">
  <div id="bars" class="layer">
    <div class="bars-top"><i style="background:#c0c0c0"></i><i style="background:#c0c000"></i><i style="background:#00c0c0"></i><i style="background:#00c000"></i><i style="background:#c000c0"></i><i style="background:#c00000"></i><i style="background:#0000c0"></i></div>
    <div class="bars-mid"><i style="background:#0000c0"></i><i style="background:#131313"></i><i style="background:#c000c0"></i><i style="background:#131313"></i><i style="background:#00c0c0"></i><i style="background:#131313"></i><i style="background:#c0c0c0"></i></div>
    <div class="bars-low"><i style="background:#00214c"></i><i style="background:#fff"></i><i style="background:#32006a"></i><i style="background:#131313"></i><i style="background:#090909"></i><i style="background:#131313"></i></div>
    <div class="standby">PLEASE STAND BY</div>
  </div>
  <div id="eas" class="layer" hidden>
    <div class="eas-head"><span class="blink">●</span> EMERGENCY ALERT</div>
    <div class="eas-org">OFFICE OF CIVIL CONTINUITY · ${U.esc(V.city.toUpperCase())} SECTOR</div>
    <div class="eas-body" id="easBody" aria-live="polite"></div>
    <div class="crawl"><span id="crawl"></span></div>
  </div>
  <div id="list" class="layer" hidden>
    <div class="list-head">PERSONS LISTED IN YOUR AREA</div>
    <div class="list-roll"><div id="roll"></div></div>
  </div>
  <div id="last" class="layer" hidden><p class="l1">THEY ARE EVERYWHERE</p><p class="l2">THIS IS NOT A TEST</p></div>
  <canvas id="snow" class="layer"></canvas>
  <div class="scan"></div>
  <div class="vign"></div>
  <div class="track"></div>
</div>
<div id="end" hidden><a href="index.html">still online</a></div>`;
  }

  /* tv snow */
  let snowLevel = 0.08, snowRAF = 0;
  function snow() {
    const cv = d.getElementById('snow');
    if (!cv) return;
    const c = cv.getContext('2d');
    cv.width = 200; cv.height = 120;
    const img = c.createImageData(200, 120), px = img.data;
    const draw = () => {
      for (let i = 0; i < px.length; i += 4) { const v = Math.random() * 255; px[i] = px[i + 1] = px[i + 2] = v; px[i + 3] = 255; }
      c.putImageData(img, 0, 0);
      cv.style.opacity = snowLevel;
      snowRAF = requestAnimationFrame(draw);
    };
    draw();
  }

  const show = id => { ['bars', 'eas', 'list', 'last'].forEach(x => { const el = d.getElementById(x); if (el) el.hidden = x !== id; }); };
  const say = (t, o = {}) => speak(t, Object.assign({ pitch: 0.55, rate: 0.84, volume: 1, fallback: t.length * 70, voice: /Fred|Daniel|Alex|Microsoft David|Google US English/i }, o));

  async function run(opts = {}) {
    build();
    A.init(); A.revive(0.9);
    snow();
    const hiss = A.hiss(800, 7000);
    hiss && hiss.level(0.012, 0.5);

    // bars + 1 kHz
    show('bars');
    A.tone([1000], 5, 0.04);
    await U.sleep(5200);

    // hard cut
    show(null); snowLevel = 0.5; hiss && hiss.level(0.05, 0.1);
    await U.sleep(450);
    snowLevel = 0.06; hiss && hiss.level(0.01, 0.2);

    // header bursts + attention tone
    show('eas');
    const city = V.city.toUpperCase();
    const name = (V.name || 'UNKNOWN').toUpperCase();
    d.getElementById('crawl').textContent = (
      `THIS IS NOT A TEST · SHELTER IN PLACE · ${city} AND ALL SURROUNDING AREAS · DO NOT ANSWER TO YOUR NAME · COVER ALL SCREENS · DO NOT READ MATERIAL WRITTEN BY UNKNOWN PERSONS · REMAIN WHERE YOU ARE · `
    ).repeat(3);
    for (let i = 0; i < 3; i++) { A.burst(0.9, 0.03); await U.sleep(1500); }
    A.tone([853, 960], 7, 0.065);
    await U.sleep(7600);

    const lines = [
      `The Office of Civil Continuity has issued a shelter in place order for ${V.city} and all surrounding areas, effective immediately.`,
      'Reports confirm the presence of individuals who are not individuals. They may resemble neighbors, relatives, or yourself. They may be wearing clothing that does not fit.',
      'Do not answer to your name.',
      'Do not open your door for anyone who asks for you by name, including members of your household.',
      'Cover all screens and mirrors. Do not read material written by unknown persons.',
      'If you have read such material, remain where you are. You have been listed.',
      'Check your teeth. If you have more than thirty-two, do not contact the authorities. The authorities have been contacted.',
      'They are not coming from outside.'
    ];
    const bodyEl = d.getElementById('easBody');
    for (const l of lines) {
      const p = d.createElement('p');
      p.textContent = l.toUpperCase();
      bodyEl.appendChild(p);
      bodyEl.scrollTop = bodyEl.scrollHeight;
      if (Math.random() < 0.35) { snowLevel = 0.3; setTimeout(() => { snowLevel = 0.06; }, 120); }
      await say(l);
      await U.sleep(450);
    }
    await U.sleep(800);

    // the list
    show('list');
    const roll = d.getElementById('roll');
    const shuffled = FAKE.slice().sort(() => Math.random() - 0.5);
    const units = () => (Math.floor(Math.random() * 6) + 1) + 'ABCD'[Math.random() * 4 | 0];
    const status = ['LISTED', 'LISTED', 'VISITED', 'LISTED', 'UNACCOUNTED', 'VISITED'];
    roll.innerHTML = shuffled.map(n => `<div class="row"><span>${n}</span><span>UNIT ${units()}</span><span>${U.pick(status)}</span></div>`).join('') +
      `<div class="row you"><span>${U.esc(name)}</span><span>${U.esc(city)} · ${U.esc(V.device.toUpperCase())}</span><span>VISITED · NOW</span></div>`;
    say('The following persons have been listed in your area.', { rate: 0.9 });
    requestAnimationFrame(() => roll.classList.add('go'));
    await U.sleep(15000);
    await say(name + '.', { rate: 0.7, pitch: 0.4 });
    await U.sleep(1600);

    // they are everywhere
    show('last');
    A.tone([853, 960], 4, 0.06);
    await U.sleep(700);
    await say('They are everywhere.', { rate: 0.7, pitch: 0.35 });
    await U.sleep(1200);
    await say('This is not a test.', { rate: 0.8, pitch: 0.5 });
    await U.sleep(2500);

    // the signal goes
    show(null);
    for (let i = 0; i <= 20; i++) { snowLevel = i / 20; hiss && hiss.level(0.012 + i * 0.003, 0.2); await U.sleep(150); }
    await U.sleep(3500);
    A.kill();
    cancelAnimationFrame(snowRAF);
    d.getElementById('tv').remove();
    S.set('finished', true);
    S.del('unlocked');
    await U.sleep(4000);
    d.getElementById('end').hidden = false;
  }

  w.S0Alert = { run };

  // opened directly: wait for a hand on the dial
  if (d.body && d.body.dataset.page === 'alert') {
    const go = () => { d.removeEventListener('keydown', go); d.removeEventListener('pointerdown', go); run(); };
    d.addEventListener('keydown', go);
    d.addEventListener('pointerdown', go);
  }
})(window, document);
