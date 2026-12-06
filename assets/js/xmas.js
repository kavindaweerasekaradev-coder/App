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

  /* ---------- Countdown to Christmas, next to the hero intro ---------- */
  var intro = document.querySelector('.hero__intro');
  if (intro) {
    var xmasDay = new Date(now.getFullYear(), 11, 25), days = Math.ceil((xmasDay - new Date(now.getFullYear(), m, d)) / 864e5);
    var label = m === 0 ? '✨ Happy New Year!' : days > 1 ? '🎄 ' + days + ' days to Christmas' : days === 1 ? '🎄 Christmas Eve!' : days === 0 ? '🎅 Merry Christmas!' : '✨ Happy holidays!';
    var chip = document.createElement('span');
    chip.className = 'xm-count';
    chip.textContent = label;
    intro.insertAdjacentElement('afterend', chip);
    if (hasGsap && !reduce) gsap.from(chip, { x: -16, opacity: 0, duration: 0.8, ease: 'back.out(2)', delay: 1.4 });
  }

  /* ---------- Jingle: a tiny bell chord, played only when a visitor clicks something festive ---------- */
  var jctx = null;
  function jingle(base) {
    var AC2 = window.AudioContext || window.webkitAudioContext;
    if (!AC2) return;
    if (!jctx) jctx = new AC2();
    if (jctx.state === 'suspended') jctx.resume();
    var t = jctx.currentTime, out = jctx.createGain();
    out.gain.value = 0.22; out.connect(jctx.destination);
    [1, 1.25, 1.5, 2].forEach(function (k, i) {
      var f = base * k, c = jctx.createOscillator(), md = jctx.createOscillator(), mg = jctx.createGain(), g = jctx.createGain(), s = t + i * 0.06;
      c.frequency.value = f; md.frequency.value = f * 3.5;
      mg.gain.setValueAtTime(f * 1.2, s); mg.gain.exponentialRampToValueAtTime(f * 0.02, s + 0.9);
      g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(0.5, s + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, s + 1.4);
      md.connect(mg); mg.connect(c.frequency); c.connect(g); g.connect(out);
      c.start(s); md.start(s); c.stop(s + 1.5); md.stop(s + 1.5);
    });
  }

  /* ---------- Baubles hanging in the hero: they sway, swing toward the cursor and jingle on click ---------- */
  var hero = document.querySelector('.hero');
  if (hero && window.matchMedia('(min-width: 900px)').matches) {
    var COLORS = [['#e23b3b', '#ff8a8a'], ['#d4f55c', '#f1ffc2'], ['#ffc83d', '#ffe9a8'], ['#2f6bff', '#9cbcff'], ['#e23b3b', '#ff8a8a']];
    var SPOTS = [[6, 110, 26], [13, 160, 32], [20, 80, 22], [27, 115, 28], [33, 64, 22]]; // [right %, string length, radius]
    var wrap = document.createElement('div');
    wrap.className = 'xm-baubles';
    SPOTS.forEach(function (sp, i) {
      var c = COLORS[i % COLORS.length], b = document.createElement('button');
      b.type = 'button';
      b.className = 'xm-bauble';
      b.setAttribute('aria-label', 'Ring the Christmas bauble');
      b.style.right = sp[0] + '%';
      var L = sp[1], r = sp[2], w = r * 2 + 8;
      b.innerHTML = '<svg width="' + w + '" height="' + (L + r * 2 + 8) + '" viewBox="0 0 ' + w + ' ' + (L + r * 2 + 8) + '" aria-hidden="true">' +
        '<defs><radialGradient id="xmb' + i + '" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="' + c[1] + '"/><stop offset=".55" stop-color="' + c[0] + '"/><stop offset="1" stop-color="' + c[0] + '" stop-opacity=".85"/></radialGradient></defs>' +
        '<line x1="' + w / 2 + '" y1="0" x2="' + w / 2 + '" y2="' + L + '" stroke="#b9b9b2" stroke-width="1.2"/>' +
        '<rect x="' + (w / 2 - 5) + '" y="' + (L - 2) + '" width="10" height="8" rx="2" fill="#c9a24a"/>' +
        (i === 2 ? '<path transform="translate(' + (w / 2) + ' ' + (L + 6 + r) + ')" d="M0,-' + r + ' L' + r * 0.29 + ',-' + r * 0.4 + ' L' + r * 0.95 + ',-' + r * 0.31 + ' L' + r * 0.47 + ',' + r * 0.15 + ' L' + r * 0.59 + ',' + r * 0.81 + ' L0,' + r * 0.5 + ' L-' + r * 0.59 + ',' + r * 0.81 + ' L-' + r * 0.47 + ',' + r * 0.15 + ' L-' + r * 0.95 + ',-' + r * 0.31 + ' L-' + r * 0.29 + ',-' + r * 0.4 + 'Z" fill="url(#xmb' + i + ')"/>'
                 : '<circle cx="' + w / 2 + '" cy="' + (L + 6 + r) + '" r="' + r + '" fill="url(#xmb' + i + ')"/>' +
                   '<path d="M' + (w / 2 - r * 0.8) + ',' + (L + 6 + r) + ' Q' + w / 2 + ',' + (L + 6 + r + r * 0.35) + ' ' + (w / 2 + r * 0.8) + ',' + (L + 6 + r) + '" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2" stroke-dasharray="2 4" stroke-linecap="round"/>' +
                   '<ellipse cx="' + (w / 2 - r * 0.35) + '" cy="' + (L + 6 + r * 0.55) + '" rx="' + r * 0.22 + '" ry="' + r * 0.14 + '" fill="#fff" opacity=".7"/>') +
        '</svg>';
      wrap.appendChild(b);
      var notes = [523.25, 659.25, 783.99, 587.33, 698.46];
      b.addEventListener('click', function () {
        jingle(notes[i]);
        if (hasGsap && !reduce) gsap.fromTo(b, { rotation: gsap.utils.random([-28, 28]) }, { rotation: 0, duration: 2.4, ease: 'elastic.out(1, 0.18)', overwrite: true });
      });
      if (hasGsap && !reduce) {
        b.addEventListener('pointerenter', function (e) {
          var dir = e.movementX >= 0 ? 1 : -1;
          gsap.fromTo(b, { rotation: 14 * dir }, { rotation: 0, duration: 2, ease: 'elastic.out(1, 0.2)', overwrite: true });
        });
      }
    });
    hero.appendChild(wrap);
    if (hasGsap && !reduce) {
      gsap.from(wrap.children, { y: -260, duration: 1.4, ease: 'bounce.out', stagger: 0.12, delay: 0.4 });
      wrap.querySelectorAll('.xm-bauble').forEach(function (b, i) {
        gsap.to(b, { rotation: (i % 2 ? 3 : -3), duration: 2.2 + i * 0.3, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.8 });
      });
    }
  }

  /* ---------- Snow caps on project cards and holly on the contact card ---------- */
  document.querySelectorAll('.rw-card').forEach(function (c) { c.classList.add('xm-frost'); });
  var capEl = document.querySelector('.xm-cap');
  if (capEl) {
    var holly = '<svg class="xm-holly" viewBox="0 0 120 70" aria-hidden="true">' +
      '<path d="M60 40 C45 20 25 22 12 30 C20 32 22 38 18 44 C26 42 30 46 30 52 C38 46 46 48 60 40Z" fill="#2f7d4f"/>' +
      '<path d="M60 40 C75 20 95 22 108 30 C100 32 98 38 102 44 C94 42 90 46 90 52 C82 46 74 48 60 40Z" fill="#3a9a5f"/>' +
      '<path d="M60 40 C45 26 30 30 22 38 M60 40 C75 26 90 30 98 38" fill="none" stroke="#1f5e3a" stroke-width="1.4" stroke-linecap="round"/>' +
      '<circle cx="53" cy="44" r="7" fill="#e23b3b"/><circle cx="66" cy="46" r="7" fill="#d12f2f"/><circle cx="60" cy="36" r="7" fill="#ef4545"/>' +
      '<circle cx="51" cy="42" r="2" fill="#fff" opacity=".7"/><circle cx="58" cy="34" r="2" fill="#fff" opacity=".7"/></svg>';
    capEl.insertAdjacentHTML('beforeend', holly);
  }

  /* ---------- Controls: snow and music toggles ---------- */
  var ctrls = document.createElement('div');
  ctrls.className = 'xm-ctrls';
  document.body.appendChild(ctrls);
  function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

  /* ---------- Music: a playlist of classic carols (traditional, public domain), arranged lo-fi and synthesised live ---------- */
  // Warm electric-piano jazz chords, a celesta melody, round bass, sleigh bells and a soft brushed beat, all through a
  // cosy reverb. Generated with the Web Audio API, so there is no audio file to licence or download.
  var musicBtn = document.createElement('button');
  musicBtn.type = 'button';
  musicBtn.className = 'xm-toggle xm-toggle--music';
  ctrls.appendChild(musicBtn);
  var skipBtn = document.createElement('button');
  skipBtn.type = 'button';
  skipBtn.className = 'xm-toggle xm-toggle--skip';
  skipBtn.setAttribute('aria-label', 'Next song');
  skipBtn.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M5 5l9 7-9 7V5zm10 0h3v14h-3z"/></svg>';
  skipBtn.hidden = true;
  ctrls.appendChild(skipBtn);
  var AC = window.AudioContext || window.webkitAudioContext, actx = null, master = null, verb = null, dry = null, noiseBuf = null;
  var playing = false, timer = 0, nextT = 0, bar = 0, songIdx = 0;
  var Q = 0.7, SWING = 0.16; // set per song: quarter-note length and how late off-beat eighths fall

  function hz(n) { return 440 * Math.pow(2, (n - 69) / 12); }
  var N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function note(s) { var m = /^([A-G])(b|#)?(\d)$/.exec(s); return 12 * (+m[3] + 1) + N[m[1]] + (m[2] === 'b' ? -1 : m[2] === '#' ? 1 : 0); }

  // Jazzy voicings and their bass roots
  var VOICE = {
    Cmaj9: ['E3', 'B3', 'D4', 'G4'], Am9: ['C4', 'G3', 'B3', 'E4'], Dm9: ['F3', 'C4', 'E4', 'A4'], G13: ['F3', 'B3', 'E4', 'A4'],
    A7b9: ['G3', 'C#4', 'Bb3', 'E4'], Fmaj9: ['A3', 'E4', 'G4', 'C5'], Em7: ['G3', 'D4', 'E4', 'B4'], 'G7#5': ['F3', 'B3', 'D#4', 'G4'],
    C69: ['E3', 'A3', 'D4', 'G4'], D9: ['F#3', 'C4', 'E4', 'A4'], E7b9: ['G#3', 'D4', 'F4', 'B4'],
    Gm9: ['Bb3', 'D4', 'F4', 'A4'], GmF: ['Bb3', 'D4', 'G4'], Ebmaj7: ['G3', 'Bb3', 'D4'], D7b9: ['F#3', 'C4', 'Eb4']
  };
  var ROOT = { Cmaj9: 'C2', Am9: 'A1', Dm9: 'D2', G13: 'G1', A7b9: 'A1', Fmaj9: 'F2', Em7: 'E2', 'G7#5': 'G1', C69: 'C2',
               D9: 'D2', E7b9: 'E2', Gm9: 'G1', GmF: 'F1', Ebmaj7: 'Eb2', D7b9: 'D2' };

  // A song is a list of bars: { mel: [[note, beats]...] or null, ch: [[chord, beats]...], up: semitones }
  function form(mel, ch, up) { return mel.map(function (m, i) { return { mel: m, ch: ch[i], up: up || 0 }; }); }
  function introBars(ch, n) { var out = []; for (var i = 0; i < n; i++) out.push({ mel: null, ch: ch[i % ch.length], up: 0 }); return out; }

  // 1. Jingle Bells (4/4)
  var JB_A = [
    [['E5', 1], ['E5', 1], ['E5', 2]], [['E5', 1], ['E5', 1], ['E5', 2]], [['E5', 1], ['G5', 1], ['C5', 1.5], ['D5', 0.5]], [['E5', 4]],
    [['F5', 1], ['F5', 1], ['F5', 1.5], ['F5', 0.5]], [['F5', 1], ['E5', 1], ['E5', 1], ['E5', 0.5], ['E5', 0.5]],
    [['E5', 1], ['D5', 1], ['D5', 1], ['E5', 1]], [['D5', 2], ['G5', 2]]];
  var JB_B = JB_A.slice(0, 6).concat([[['G5', 1], ['G5', 1], ['F5', 1], ['D5', 1]], [['C5', 3], ['-', 1]]]);
  var JBC_A = [[['Cmaj9', 4]], [['Am9', 4]], [['Dm9', 2], ['G13', 2]], [['Cmaj9', 2], ['A7b9', 2]],
               [['Fmaj9', 4]], [['Em7', 2], ['A7b9', 2]], [['Dm9', 4]], [['G13', 2], ['G7#5', 2]]];
  var JBC_B = JBC_A.slice(0, 6).concat([[['Dm9', 2], ['G13', 2]], [['C69', 4]]]);

  // 2. We Wish You a Merry Christmas (3/4, pickup in the first bar)
  var WW = [
    [['C5', 1], ['C5', 0.5], ['D5', 0.5], ['C5', 0.5], ['B4', 0.5]], [['A4', 1], ['A4', 1], ['A4', 1]],
    [['D5', 1], ['D5', 0.5], ['E5', 0.5], ['D5', 0.5], ['C5', 0.5]], [['B4', 1], ['G4', 1], ['G4', 1]],
    [['E5', 1], ['E5', 0.5], ['F5', 0.5], ['E5', 0.5], ['D5', 0.5]], [['C5', 1], ['A4', 1], ['G4', 0.5], ['G4', 0.5]],
    [['A4', 1], ['D5', 1], ['B4', 1]], [['C5', 2], ['G4', 1]]];
  var WW_END = WW.slice(0, 7).concat([[['C5', 3]]]);
  var WWC = [[['Cmaj9', 3]], [['Fmaj9', 3]], [['D9', 3]], [['G13', 3]], [['E7b9', 3]], [['Am9', 3]], [['Fmaj9', 1], ['G13', 2]], [['C69', 3]]];

  // 3. Deck the Halls (4/4)
  var DH_L1 = [[['G5', 1.5], ['F5', 0.5], ['E5', 1], ['D5', 1]], [['C5', 1], ['D5', 1], ['E5', 1], ['C5', 1]],
               [['D5', 0.5], ['E5', 0.5], ['F5', 0.5], ['D5', 0.5], ['E5', 1.5], ['D5', 0.5]], [['C5', 1], ['B4', 1], ['C5', 2]]];
  var DH_MID = [[['D5', 1.5], ['E5', 0.5], ['F5', 1], ['D5', 1]], [['E5', 1.5], ['F5', 0.5], ['G5', 1], ['D5', 1]],
                [['E5', 0.5], ['F#5', 0.5], ['G5', 1], ['E5', 0.5], ['F#5', 0.5], ['G5', 1]], [['A5', 0.5], ['B5', 0.5], ['C6', 1], ['B5', 1], ['A5', 1]]];
  var DH_END = [DH_L1[0], DH_L1[1], [['A5', 0.5], ['A5', 0.5], ['A5', 0.5], ['A5', 0.5], ['G5', 1.5], ['F5', 0.5]], [['E5', 1], ['D5', 1], ['C5', 2]]];
  var DHC_L1 = [[['Cmaj9', 4]], [['Cmaj9', 2], ['Fmaj9', 2]], [['G13', 2], ['Cmaj9', 2]], [['Dm9', 2], ['C69', 2]]];
  var DHC_MID = [[['G13', 4]], [['Cmaj9', 2], ['G13', 2]], [['D9', 4]], [['G13', 2], ['G7#5', 2]]];
  var DHC_END = [[['Cmaj9', 4]], [['Cmaj9', 2], ['Fmaj9', 2]], [['Fmaj9', 2], ['Dm9', 2]], [['G13', 2], ['C69', 2]]];

  // 4. Silent Night (3/4, slow and straight)
  var SN = [
    [['G4', 1.5], ['A4', 0.5], ['G4', 1]], [['E4', 3]], [['G4', 1.5], ['A4', 0.5], ['G4', 1]], [['E4', 3]],
    [['D5', 2], ['D5', 1]], [['B4', 3]], [['C5', 2], ['C5', 1]], [['G4', 3]],
    [['A4', 2], ['A4', 1]], [['C5', 1.5], ['B4', 0.5], ['A4', 1]], [['G4', 1.5], ['A4', 0.5], ['G4', 1]], [['E4', 3]],
    [['A4', 2], ['A4', 1]], [['C5', 1.5], ['B4', 0.5], ['A4', 1]], [['G4', 1.5], ['A4', 0.5], ['G4', 1]], [['E4', 3]],
    [['D5', 2], ['D5', 1]], [['F5', 1.5], ['D5', 0.5], ['B4', 1]], [['C5', 3]], [['E5', 3]],
    [['C5', 1], ['G4', 1], ['E4', 1]], [['G4', 1.5], ['F4', 0.5], ['D4', 1]], [['C4', 3]], [['-', 3]]];
  var SNC = ['C69', 'C69', 'C69', 'C69', 'G13', 'G13', 'Cmaj9', 'Cmaj9', 'Fmaj9', 'Fmaj9', 'Cmaj9', 'Cmaj9',
             'Fmaj9', 'Fmaj9', 'Cmaj9', 'Cmaj9', 'G13', 'G13', 'Cmaj9', 'Cmaj9', 'Cmaj9', 'G13', 'C69', 'C69'].map(function (c) { return [[c, 3]]; });

  // 5. Carol of the Bells (3/4, G minor)
  var CB_M = [['Bb4', 1], ['A4', 0.5], ['Bb4', 0.5], ['G4', 1]], CB_U = [['D5', 1], ['C5', 0.5], ['D5', 0.5], ['Bb4', 1]],
      CB_H = [['G5', 1], ['F5', 0.5], ['G5', 0.5], ['D5', 1]];
  var CBC = [[['Gm9', 3]], [['GmF', 3]], [['Ebmaj7', 3]], [['D7b9', 3]]];
  function rep(x, n) { var o = []; for (var i = 0; i < n; i++) o.push(x); return o; }
  function cyc(ch, n) { var o = []; for (var i = 0; i < n; i++) o.push(ch[i % ch.length]); return o; }

  var SONGS = [
    { title: 'Jingle Bells', bpm: 84, swing: 0.16, meter: 4, drums: true,
      bars: introBars(JBC_A, 2).concat(form(JB_A, JBC_A), form(JB_B, JBC_B), form(JB_A, JBC_A, 12), form(JB_B, JBC_B, 12)) },
    { title: 'We Wish You a Merry Christmas', bpm: 116, swing: 0.12, meter: 3, drums: true,
      bars: [{ mel: [['-', 2], ['G4', 1]], ch: [['G13', 3]], up: 0 }].concat(form(WW, WWC), form(WW, WWC, 12), form(WW_END, WWC)) },
    { title: 'Deck the Halls', bpm: 96, swing: 0.16, meter: 4, drums: true,
      bars: introBars(DHC_L1, 2).concat(form(DH_L1, DHC_L1), form(DH_L1, DHC_L1), form(DH_MID, DHC_MID), form(DH_END, DHC_END, 0),
                                    form(DH_L1, DHC_L1, -12), form(DH_END, DHC_END, -12)) },
    { title: 'Silent Night', bpm: 72, swing: 0, meter: 3, drums: false,
      bars: introBars(SNC, 2).concat(form(SN, SNC, 12)) },
    { title: 'Carol of the Bells', bpm: 132, swing: 0, meter: 3, drums: true,
      bars: introBars(CBC, 4).concat(form(rep(CB_M, 8), cyc(CBC, 8)), form(rep(CB_U, 4), cyc(CBC, 4)), form(rep(CB_H, 4), cyc(CBC, 4)),
                                 form(rep(CB_U, 4), cyc(CBC, 4)), form(rep(CB_M, 8), cyc(CBC, 8))) }
  ];
  function useSong(i) { var s = SONGS[i]; Q = 60 / s.bpm; SWING = s.swing; }

  function swingTime(start, beat) {
    var whole = Math.floor(beat + 1e-6), frac = beat - whole;
    return start + (whole + (Math.abs(frac - 0.5) < 1e-6 ? 0.5 + SWING : frac)) * Q;
  }
  function env(g, t, a, peak, d) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  }
  function out(node, wet) { node.connect(dry); var s = actx.createGain(); s.gain.value = wet; node.connect(s); s.connect(verb); }

  function ep(n, t, dur, vol) { // electric piano: sine + soft bell partial with gentle tremolo
    var f = hz(note(n)), g = actx.createGain(), o1 = actx.createOscillator(), o2 = actx.createOscillator(), g2 = actx.createGain();
    o1.type = 'sine'; o1.frequency.value = f; o2.type = 'sine'; o2.frequency.value = f * 4.01;
    g2.gain.setValueAtTime(0.18, t); g2.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
    o1.connect(g); o2.connect(g2); g2.connect(g);
    env(g, t, 0.012, vol, t + dur + 0.9 - t);
    out(g, 0.35);
    o1.start(t); o2.start(t); o1.stop(t + dur + 1); o2.stop(t + dur + 1);
  }
  function celesta(f, t, dur, vol) { // soft FM bell for the melody
    var car = actx.createOscillator(), mod = actx.createOscillator(), mg = actx.createGain(), g = actx.createGain();
    car.frequency.value = f; mod.frequency.value = f * 2;
    mg.gain.setValueAtTime(f * 0.9, t); mg.gain.exponentialRampToValueAtTime(f * 0.02, t + 0.8);
    mod.connect(mg); mg.connect(car.frequency); car.connect(g);
    env(g, t, 0.006, vol, dur + 1.2);
    out(g, 0.45);
    car.start(t); mod.start(t); car.stop(t + dur + 1.3); mod.stop(t + dur + 1.3);
  }
  function bass(n, t, dur) {
    var o = actx.createOscillator(), g = actx.createGain(), lp = actx.createBiquadFilter();
    o.type = 'triangle'; o.frequency.value = hz(note(n)); lp.type = 'lowpass'; lp.frequency.value = 420;
    o.connect(lp); lp.connect(g); env(g, t, 0.02, 0.32, dur * 0.95);
    out(g, 0.08); o.start(t); o.stop(t + dur);
  }
  function noise(t, dur, vol, type, freq, q) {
    var s = actx.createBufferSource(), f = actx.createBiquadFilter(), g = actx.createGain();
    s.buffer = noiseBuf; f.type = type; f.frequency.value = freq; f.Q.value = q || 1;
    s.connect(f); f.connect(g); env(g, t, 0.003, vol, dur);
    out(g, 0.2); s.start(t, Math.random()); s.stop(t + dur + 0.05);
  }
  function kick(t) {
    var o = actx.createOscillator(), g = actx.createGain();
    o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.18);
    o.connect(g); env(g, t, 0.004, 0.5, 0.3); g.connect(dry); o.start(t); o.stop(t + 0.32);
  }

  function scheduleBar(t, b, song) {
    var meter = song.meter, pos = 0;
    // chords + bass
    b.ch.forEach(function (c) {
      var ct = t + pos * Q, len = c[1] * Q;
      VOICE[c[0]].forEach(function (n, i) { ep(n, ct + i * 0.012, len, song.drums ? 0.05 : 0.06); });
      bass(ROOT[c[0]], ct, Math.min(len, Q * 1.8));
      if (c[1] >= 4) bass(ROOT[c[0]].replace(/\d/, function (d) { return +d + 1; }), ct + 2.5 * Q + SWING * Q, Q * 1.2);
      else if (c[1] === 3 && song.drums) bass(ROOT[c[0]].replace(/\d/, function (d) { return +d + 1; }), ct + 2 * Q, Q * 0.9);
      pos += c[1];
    });
    // melody
    if (b.mel) {
      var mp = 0;
      b.mel.forEach(function (m) {
        if (m[0] !== '-') celesta(hz(note(m[0]) + b.up), swingTime(t, mp), m[1] * Q, b.up > 0 ? 0.11 : 0.14);
        mp += m[1];
      });
    }
    if (!song.drums) { // a soft sleigh-bell shimmer only
      for (var s0 = 0; s0 < meter; s0++) noise(t + s0 * Q, 0.12, 0.012, 'highpass', 8000, 0.8);
      return;
    }
    if (meter === 4) { // soft kick on 1 and 3, brushed snare on 2 and 4, swung sleigh bells on eighths
      kick(t); kick(t + 2 * Q + (Math.random() < 0.3 ? 1.5 * Q : 0));
      noise(t + Q, 0.18, 0.05, 'bandpass', 2400, 0.7); noise(t + 3 * Q, 0.18, 0.05, 'bandpass', 2400, 0.7);
    } else { // waltz: kick on 1, light brushes on 2 and 3
      kick(t);
      noise(t + Q, 0.14, 0.035, 'bandpass', 2400, 0.7); noise(t + 2 * Q, 0.14, 0.03, 'bandpass', 2400, 0.7);
    }
    for (var e = 0; e < meter * 2; e++) noise(swingTime(t, e * 0.5), 0.09, e % 2 ? 0.022 : 0.038, 'highpass', 7000, 0.8);
  }
  function schedule() {
    while (nextT < actx.currentTime + 0.5) {
      var song = SONGS[songIdx];
      if (bar >= song.bars.length) { // next song after a short breath
        songIdx = (songIdx + 1) % SONGS.length; bar = 0; useSong(songIdx); renderMusic();
        nextT += Q * 2; continue;
      }
      scheduleBar(nextT, song.bars[bar], song);
      nextT += song.meter * Q; bar++;
    }
  }
  function setup() {
    actx = new AC();
    master = actx.createGain(); master.gain.value = 0;
    var warm = actx.createBiquadFilter(); warm.type = 'lowpass'; warm.frequency.value = 6500;
    var comp = actx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3;
    dry = actx.createGain(); verb = actx.createConvolver();
    // generated room reverb: decaying stereo noise
    var len = actx.sampleRate * 2.6, ir = actx.createBuffer(2, len, actx.sampleRate);
    for (var ch = 0; ch < 2; ch++) { var dta = ir.getChannelData(ch); for (var i = 0; i < len; i++) dta[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
    verb.buffer = ir;
    noiseBuf = actx.createBuffer(1, actx.sampleRate * 2, actx.sampleRate);
    var nd = noiseBuf.getChannelData(0); for (var j = 0; j < nd.length; j++) nd[j] = Math.random() * 2 - 1;
    dry.connect(warm); verb.connect(warm); warm.connect(comp); comp.connect(master); master.connect(actx.destination);
  }
  function startMusic() {
    if (!AC) return;
    if (!actx) setup();
    if (actx.state === 'suspended') actx.resume();
    master.gain.cancelScheduledValues(actx.currentTime);
    master.gain.setTargetAtTime(0.8, actx.currentTime, 0.5);
    nextT = actx.currentTime + 0.15; bar = 0; useSong(songIdx);
    clearInterval(timer); timer = setInterval(schedule, 120); schedule();
    playing = true; renderMusic();
  }
  function stopMusic() {
    playing = false; clearInterval(timer);
    if (actx) master.gain.setTargetAtTime(0, actx.currentTime, 0.3);
    renderMusic();
  }
  function renderMusic() {
    musicBtn.setAttribute('aria-pressed', playing ? 'true' : 'false');
    musicBtn.setAttribute('aria-label', playing ? 'Pause Christmas music, now playing ' + SONGS[songIdx].title : 'Play Christmas music');
    musicBtn.innerHTML = '<span class="xm-eq' + (playing ? ' is-on' : '') + '" aria-hidden="true"><i></i><i></i><i></i></span>' +
      (playing ? '<span class="xm-song">' + SONGS[songIdx].title + '</span>' : 'Play Christmas music');
    skipBtn.hidden = !playing;
  }
  skipBtn.addEventListener('click', function () {
    if (!playing) return;
    songIdx = (songIdx + 1) % SONGS.length; bar = 0; useSong(songIdx);
    master.gain.cancelScheduledValues(actx.currentTime);
    master.gain.setValueAtTime(0.0001, actx.currentTime);
    master.gain.setTargetAtTime(0.8, actx.currentTime + 0.35, 0.3);
    nextT = actx.currentTime + 0.4;
    renderMusic();
  });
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

  /* ---------- Sparkle trail behind the cursor (desktop, while snow is on) ---------- */
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var GLYPHS = ['✦', '❄', '✧', '❅'], last = 0, live = 0;
    window.addEventListener('pointermove', function (e) {
      if (!enabled) return;
      var t = performance.now();
      if (t - last < 45 || live > 22) return;
      last = t; live++;
      var s = document.createElement('span');
      s.className = 'xm-spark';
      s.setAttribute('aria-hidden', 'true');
      s.textContent = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      s.style.left = e.clientX + 'px'; s.style.top = e.clientY + 'px';
      s.style.setProperty('--dx', (Math.random() * 30 - 15).toFixed(1) + 'px');
      s.style.color = ['#9cc5f2', '#ffc83d', '#d4f55c', '#ff8a8a'][Math.floor(Math.random() * 4)];
      s.style.fontSize = (8 + Math.random() * 8).toFixed(1) + 'px';
      document.body.appendChild(s);
      setTimeout(function () { s.remove(); live--; }, 900);
    }, { passive: true });
  }
})();
