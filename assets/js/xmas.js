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

  /* ---------- Snowfall ---------- */
  if (reduce) return;
  var KEY = 'kw-snow';
  var enabled = true;
  try { enabled = localStorage.getItem(KEY) !== 'off'; } catch (e) {}

  var toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'xm-toggle';
  document.body.appendChild(toggle);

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
    try { localStorage.setItem(KEY, enabled ? 'on' : 'off'); } catch (e) {}
    render();
  });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { if (running) { cancelAnimationFrame(raf); running = false; } }
    else if (enabled) start();
  });
  render();
})();
