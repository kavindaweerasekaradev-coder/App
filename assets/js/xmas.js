// Seasonal Christmas touches, active from 1 December to 6 January (or with ?xmas=1):
// - gentle snowfall on a canvas that drifts with the pointer and settles on a snow bank at the bottom
// - a twinkling string of lights under the navigation
// - a Santa hat on the hero avatar and a snow cap on the contact card
// - a small toggle so visitors can turn the snow off (remembered on this device)
// Decorative only: aria-hidden, ignores the pointer, and no snowfall for reduced motion.
(function () {
  var now = new Date(), m = now.getMonth(), d = now.getDate();
  var force = /[?&]xmas=1/.test(location.search), off = /[?&]xmas=0/.test(location.search);
  var season = (m === 11) || (m === 0 && d <= 6);
  if (off || (!season && !force)) return;

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGsap = !!window.gsap;
  document.documentElement.classList.add('is-xmas');

  /* ---------- String of lights under the nav ---------- */
  var nav = document.querySelector('.nav');
  if (nav) {
    var lights = document.createElement('div');
    lights.className = 'xm-lights';
    lights.setAttribute('aria-hidden', 'true');
    var n = Math.ceil(window.innerWidth / 46) + 2, html = '<svg class="xm-wire" preserveAspectRatio="none" viewBox="0 0 100 10"><path d="M0,2 Q2.5,8 5,2 T10,2 T15,2 T20,2 T25,2 T30,2 T35,2 T40,2 T45,2 T50,2 T55,2 T60,2 T65,2 T70,2 T75,2 T80,2 T85,2 T90,2 T95,2 T100,2"/></svg>';
    for (var i = 0; i < n; i++) html += '<i class="xm-bulb xm-bulb--' + (i % 4) + '" style="left:' + (i * 46 + 12) + 'px;animation-delay:' + ((i % 7) * 0.31).toFixed(2) + 's"></i>';
    lights.innerHTML = html;
    nav.appendChild(lights);
  }

  /* ---------- Santa hat on the hero avatar ---------- */
  var avatar = document.querySelector('.hero__avatar');
  if (avatar) {
    var hat = document.createElement('span');
    hat.className = 'xm-hat';
    hat.setAttribute('aria-hidden', 'true');
    hat.innerHTML = '<svg viewBox="0 0 64 56"><path d="M5,40 C8,20 20,6 36,6 C50,6 58,16 57,30 L51,31 C50,24 45,21 40,23 C36,26 36,33 37,40Z" fill="#e23b3b"/>' +
      '<path d="M40,23 C45,21 50,24 51,31 L46,30 C45,27 43,25 40,23Z" fill="#b92828"/>' +
      '<rect x="1" y="35" width="42" height="13" rx="6.5" fill="#fff"/><circle cx="55" cy="32" r="6.5" fill="#fff"/></svg>';
    avatar.appendChild(hat);
    if (hasGsap && !reduce) gsap.from(hat, { y: -60, rotation: -40, opacity: 0, duration: 1.1, ease: 'bounce.out', delay: 0.9 });
  }

  /* ---------- Snow cap on the contact card ---------- */
  var card = document.querySelector('.contact');
  if (card && card.parentNode) {
    var cap = document.createElement('div');
    cap.className = 'xm-cap';
    cap.setAttribute('aria-hidden', 'true');
    cap.innerHTML = '<svg viewBox="0 0 1200 60" preserveAspectRatio="none"><path d="M0,30 C40,10 80,40 130,22 S230,8 290,26 S390,44 450,20 S560,6 620,24 S730,42 790,20 S900,8 960,26 S1070,40 1120,20 S1180,14 1200,28 L1200,0 L0,0Z" fill="#fff"/></svg>';
    card.parentNode.style.position = card.parentNode.style.position || 'relative';
    card.parentNode.insertBefore(cap, card);
  }

  /* ---------- Controls: snow and music toggles ---------- */
  var ctrls = document.createElement('div');
  ctrls.className = 'xm-ctrls';
  document.body.appendChild(ctrls);
  function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

  /* ---------- Music: "Carol of the Bells" (traditional, public domain) as a soft music box ---------- */
  var musicBtn = document.createElement('button');
  musicBtn.type = 'button';
  musicBtn.className = 'xm-toggle xm-toggle--music';
  ctrls.appendChild(musicBtn);
  var AC = window.AudioContext || window.webkitAudioContext, actx = null, master = null, playing = false, timer = 0, nextT = 0, step = 0;
  var NOTE = { G2: 98, D2: 73.42, Eb2: 77.78, F2: 87.31, C3: 130.81, Bb2: 116.54, A4: 440, Bb4: 466.16, G4: 392, C5: 523.25, D5: 587.33,
               Eb5: 622.25, F5: 698.46, G5: 783.99, A5: 880, Bb5: 932.33, F4: 349.23, D4: 293.66 };
  // one beat = a quarter note in 3/4; each bar = [note, beats] pairs. Bass changes per bar: G, F, Eb, D (the carol's falling line)
  var MOTIF = function (a, b, c, d) { return [[a, 1], [b, 0.5], [a, 0.5], [c, 1]].concat(d ? [] : []); };
  var BARS = [];
  function rep(bar, n) { for (var i = 0; i < n; i++) BARS.push(bar); }
  rep(MOTIF('Bb4', 'A4', 'Bb4', 'G4'), 8);
  rep([['D5', 1], ['C5', 0.5], ['D5', 0.5], ['Bb4', 1]], 4);
  rep([['G5', 1], ['F5', 0.5], ['G5', 0.5], ['D5', 1]], 4);
  rep([['G5', 0.5], ['G5', 0.5], ['F5', 0.5], ['Eb5', 0.5], ['D5', 1]], 2);
  rep([['D5', 0.5], ['D5', 0.5], ['C5', 0.5], ['Bb4', 0.5], ['A4', 1]], 2);
  rep([['C5', 0.5], ['C5', 0.5], ['Bb4', 0.5], ['A4', 0.5], ['G4', 1]], 2);
  rep([['D4', 1], ['F4', 0.5], ['G4', 0.5], ['A4', 0.5], ['Bb4', 0.5]], 1);
  rep([['C5', 0.5], ['D5', 0.5], ['C5', 1], ['Bb4', 1]], 1);
  rep(MOTIF('Bb4', 'A4', 'Bb4', 'G4'), 4);
  var BASS = ['G2', 'F2', 'Eb2', 'D2'];
  var BEAT = 0.4; // seconds per quarter note

  function bell(freq, t, dur, vol) {
    // a soft FM bell: sine carrier with a decaying inharmonic modulator
    var car = actx.createOscillator(), mod = actx.createOscillator(), modGain = actx.createGain(), amp = actx.createGain();
    car.type = 'sine'; mod.type = 'sine';
    car.frequency.value = freq; mod.frequency.value = freq * 3.5;
    modGain.gain.setValueAtTime(freq * 1.6, t);
    modGain.gain.exponentialRampToValueAtTime(freq * 0.05, t + dur);
    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    mod.connect(modGain); modGain.connect(car.frequency); car.connect(amp); amp.connect(master);
    car.start(t); mod.start(t); car.stop(t + dur + 0.05); mod.stop(t + dur + 0.05);
  }
  function schedule() {
    while (nextT < actx.currentTime + 0.6) {
      var bar = BARS[step % BARS.length], t = nextT;
      bell(NOTE[BASS[step % 4]] * 2, t, BEAT * 3.2, 0.05);
      bell(NOTE[BASS[step % 4]], t, BEAT * 3.2, 0.06);
      for (var i = 0; i < bar.length; i++) {
        bell(NOTE[bar[i][0]], t, Math.max(0.9, bar[i][1] * BEAT * 3), 0.16);
        t += bar[i][1] * BEAT;
      }
      nextT += BEAT * 3; step++;
    }
  }
  function startMusic() {
    if (!AC) return;
    if (!actx) {
      actx = new AC();
      master = actx.createGain(); master.gain.value = 0;
      var lp = actx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200;
      master.connect(lp); lp.connect(actx.destination);
    }
    if (actx.state === 'suspended') actx.resume();
    master.gain.cancelScheduledValues(actx.currentTime);
    master.gain.setTargetAtTime(0.55, actx.currentTime, 0.4);
    nextT = actx.currentTime + 0.1; step = 0;
    clearInterval(timer); timer = setInterval(schedule, 150); schedule();
    playing = true; renderMusic();
  }
  function stopMusic() {
    playing = false; clearInterval(timer);
    if (actx) master.gain.setTargetAtTime(0, actx.currentTime, 0.25);
    renderMusic();
  }
  function renderMusic() {
    musicBtn.setAttribute('aria-pressed', playing ? 'true' : 'false');
    musicBtn.setAttribute('aria-label', playing ? 'Pause Christmas music' : 'Play Christmas music');
    musicBtn.innerHTML = '<span class="xm-eq' + (playing ? ' is-on' : '') + '" aria-hidden="true"><i></i><i></i><i></i></span>' + (playing ? 'Music on' : 'Play music');
  }
  if (!AC) musicBtn.hidden = true;
  musicBtn.addEventListener('click', function () {
    if (playing) { stopMusic(); store('kw-music', 'off'); } else { startMusic(); store('kw-music', 'on'); }
  });
  // browsers only allow sound after a click or key press: if the visitor turned music on before, resume on their first one
  if (read('kw-music') === 'on') {
    var resume = function (e) {
      if (e.target && e.target.closest && e.target.closest('.xm-toggle--music')) return;
      window.removeEventListener('pointerdown', resume, true); window.removeEventListener('keydown', resume, true);
      if (!playing) startMusic();
    };
    window.addEventListener('pointerdown', resume, true); window.addEventListener('keydown', resume, true);
  }
  document.addEventListener('visibilitychange', function () {
    if (!actx || !playing) return;
    if (document.hidden) actx.suspend(); else actx.resume();
  });
  renderMusic();

  /* ---------- Snowfall ---------- */
  if (reduce) return;
  var KEY = 'kw-snow';
  var enabled = read(KEY) !== 'off';

  var toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'xm-toggle';
  ctrls.insertBefore(toggle, musicBtn);

  var canvas = document.createElement('canvas');
  canvas.className = 'xm-snow';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  var ctx = canvas.getContext('2d');
  var W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), flakes = [], bank = [];
  var COUNT = window.innerWidth < 760 ? 55 : 130;
  var wind = 0, windTarget = 0, raf = 0, running = false;

  function size() {
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    bank = new Array(Math.ceil(W / 6) + 1).fill(0);
  }
  function flake(top) {
    var z = Math.random(); // depth: far flakes are small, slow and faint
    return { x: Math.random() * W, y: top ? -10 : Math.random() * H, r: 0.8 + z * 2.8, vy: 0.35 + z * 1.15,
             sway: Math.random() * Math.PI * 2, swaySpeed: 0.008 + Math.random() * 0.02, a: 0.35 + z * 0.6 };
  }
  size();
  for (var k = 0; k < COUNT; k++) flakes.push(flake(false));
  window.addEventListener('resize', size);
  window.addEventListener('pointermove', function (e) { windTarget = ((e.clientX / W) - 0.5) * 1.6; }, { passive: true });

  // snow piles up near the bottom of the page only once you reach it
  function nearBottom() { return window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4; }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    wind += (windTarget - wind) * 0.02;
    var atBottom = nearBottom();
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.sway += f.swaySpeed;
      f.x += Math.sin(f.sway) * 0.4 + wind * (0.4 + f.r * 0.15);
      f.y += f.vy;
      if (f.x < -10) f.x = W + 10; else if (f.x > W + 10) f.x = -10;
      var col = Math.max(0, Math.min(bank.length - 1, Math.floor(f.x / 6)));
      var ground = H - (atBottom ? bank[col] : 0);
      if (f.y > ground) {
        if (atBottom && bank[col] < 26) {
          bank[col] += f.r * 0.35;
          if (col > 0) bank[col - 1] += f.r * 0.12;
          if (col < bank.length - 1) bank[col + 1] += f.r * 0.12;
        }
        flakes[i] = flake(true);
        continue;
      }
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(196,218,244,' + f.a + ')';
      ctx.shadowColor = 'rgba(255,255,255,.9)';
      ctx.shadowBlur = 3;
      ctx.fill();
    }
    ctx.shadowBlur = 0;
    if (atBottom) {
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (var c = 0; c < bank.length; c++) ctx.lineTo(c * 6, H - bank[c]);
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fillStyle = '#eaf3fc';
      ctx.shadowColor = 'rgba(120,150,190,.35)';
      ctx.shadowBlur = 8;
      ctx.fill();
      ctx.shadowBlur = 0;
    } else {
      for (var b = 0; b < bank.length; b++) bank[b] *= 0.96;
    }
    raf = requestAnimationFrame(draw);
  }
  function start() { if (running) return; running = true; canvas.style.opacity = 1; raf = requestAnimationFrame(draw); }
  function stop() { running = false; cancelAnimationFrame(raf); ctx.clearRect(0, 0, W, H); canvas.style.opacity = 0; }

  function render() {
    toggle.setAttribute('aria-pressed', enabled ? 'true' : 'false');
    toggle.setAttribute('aria-label', enabled ? 'Turn snow off' : 'Turn snow on');
    toggle.innerHTML = '<span aria-hidden="true">❄</span>' + (enabled ? 'Snow on' : 'Snow off');
    enabled ? start() : stop();
  }
  toggle.addEventListener('click', function () {
    enabled = !enabled;
    store(KEY, enabled ? 'on' : 'off');
    render();
  });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { if (running) { cancelAnimationFrame(raf); running = false; } }
    else if (enabled) start();
  });
  render();
})();
