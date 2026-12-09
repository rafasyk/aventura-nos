/* ==========================================================================
   QUIZ.JS — questionário de Fisioterapia (a "desculpa"), desafio do casal e minigame de ritmo
   ========================================================================== */
(function () {
  const G = window.G, A = G.Audio, $ = G.$;
  const Q = (G.Quiz = {});
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
  const LET = ['A', 'B', 'C', 'D', 'E'];

  /* ---------- renderizador genérico de pergunta ---------- */
  function renderQuestion(q, els, hooks) {
    const opts = shuffle(q.a.map((t, i) => ({ t, ok: i === q.ok })));
    els.q.textContent = q.q; els.opts.innerHTML = ''; els.fb.textContent = ''; els.fb.className = 'fb';
    let locked = false;
    opts.forEach((o, i) => {
      const b = document.createElement('button');
      b.className = 'opt'; b.innerHTML = '<i>' + LET[i] + '</i><span></span>'; b.lastChild.textContent = o.t;
      b.onclick = () => {
        if (locked || b.disabled) return;
        A.unlock();
        if (o.ok) {
          locked = true; b.classList.add('right'); [...els.opts.children].forEach((x) => { if (x !== b) x.disabled = true; });
          els.fb.textContent = hooks.okMsg(); els.fb.className = 'fb good'; A.sfx.ok();
          setTimeout(hooks.next, hooks.delay || 1300);
        } else {
          b.classList.add('wrong'); b.disabled = true; A.sfx.bad();
          els.fb.textContent = hooks.badMsg(); els.fb.className = 'fb bad';
          els.card.classList.remove('shake'); void els.card.offsetWidth; els.card.classList.add('shake');
        }
      };
      els.opts.appendChild(b);
    });
  }

  /* ---------- 1) QUESTIONÁRIO DE FISIOTERAPIA ---------- */
  Q.physio = function (onOpen) {
    const C = G.CONFIG.physioQuiz, qs = C.questions;
    let i = 0;
    const els = { q: $('pq'), opts: $('popts'), fb: $('pfb'), card: $('pcard') };
    const show = (id) => { ['pIntro', 'pQuiz', 'pWin'].forEach((x) => $(x).classList.toggle('hide', x !== id)); };
    show('pIntro');
    $('pStart').onclick = () => { A.unlock(); show('pQuiz'); next(true); };
    function next(first) {
      if (!first) i++;
      if (i >= qs.length) { win(); return; }
      $('pCount').textContent = 'Questão ' + (i + 1) + ' de ' + qs.length;
      $('pBar').style.width = (i / qs.length) * 100 + '%';
      renderQuestion(qs[i], els, { okMsg: () => pick(C.okMsgs), badMsg: () => pick(C.badMsgs), next });
    }
    function win() {
      $('pBar').style.width = '100%';
      show('pWin'); A.sfx.win(); confetti();
      $('pOpen').onclick = () => { A.unlock(); stopConfetti(); onOpen(); };
    }
  };

  /* confete em canvas */
  let cfRaf = 0;
  function confetti() {
    const cv = $('confetti'), c = cv.getContext('2d');
    cv.width = innerWidth; cv.height = innerHeight; cv.style.display = 'block';
    const cols = ['#f7a8c8', '#ffd45e', '#b79ae0', '#8ccaf0', '#8ae86a', '#ffffff', '#e8648f'];
    const ps = [];
    for (let k = 0; k < 140; k++) ps.push({ x: Math.random() * cv.width, y: -Math.random() * cv.height, vy: 60 + Math.random() * 120, vx: (Math.random() - 0.5) * 60, s: 4 + Math.random() * 5, col: cols[k % cols.length], r: Math.random() * 6, heart: k % 7 === 0 });
    let last = performance.now();
    cancelAnimationFrame(cfRaf);
    (function loop(now) {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      c.clearRect(0, 0, cv.width, cv.height);
      ps.forEach((p) => {
        p.y += p.vy * dt; p.x += p.vx * dt + Math.sin(p.r += dt * 4) * 0.6;
        if (p.y > cv.height + 10) { p.y = -10; p.x = Math.random() * cv.width; }
        c.fillStyle = p.col;
        if (p.heart) { c.font = p.s * 3 + 'px serif'; c.fillText('♥', p.x, p.y); } else c.fillRect(p.x, p.y, p.s, p.s * (0.5 + Math.abs(Math.sin(p.r))));
      });
      cfRaf = requestAnimationFrame(loop);
    })(last);
  }
  function stopConfetti() { cancelAnimationFrame(cfRaf); $('confetti').style.display = 'none'; }
  Q.stopConfetti = stopConfetti;

  /* ---------- 5) DESAFIO DO CASAL ---------- */
  Q.couple = function (onDone) {
    const qs = G.CONFIG.coupleQuiz; let i = 0;
    const els = { q: $('cq'), opts: $('copts'), fb: $('cfb'), card: $('ccard') };
    G.overlayOpen = true; $('couple').classList.add('show');
    const prev = A.curName; A.play('rhythm');
    const hearts = $('cHearts'); hearts.innerHTML = qs.map(() => '<span>♡</span>').join('');
    function next(first) {
      if (!first) { hearts.children[i].textContent = '♥'; hearts.children[i].classList.add('full'); i++; }
      if (i >= qs.length) { finish(); return; }
      $('cCount').textContent = 'Pergunta ' + (i + 1) + ' de ' + qs.length;
      renderQuestion(qs[i], els, { okMsg: () => pick(G.CONFIG.coupleOk), badMsg: () => pick(G.CONFIG.coupleBad), next, delay: 1200 });
    }
    function finish() {
      A.sfx.win();
      $('cCard2').classList.add('hide'); $('cDone').classList.remove('hide');
      $('cOk').onclick = () => { $('couple').classList.remove('show'); G.overlayOpen = false; $('cCard2').classList.remove('hide'); $('cDone').classList.add('hide'); if (prev) A.play(prev); onDone(); };
    }
    $('cCard2').classList.remove('hide'); $('cDone').classList.add('hide');
    next(true);
  };

  /* ---------- 4) MINIGAME DE RITMO (Cantora Loira) ---------- */
  const PATTERN = [[0, 0], [1, 1], [2, 2], [3, 3], [4, 2], [5, 1], [6, 0], [7, 1], [8, 2], [8.5, 3], [9.5, 2], [10, 1], [11, 0], [11.5, 1], [12, 2], [13, 3], [14, 1], [14.5, 2], [15, 0], [16, 3]];
  const LANES = [{ k: ['ArrowLeft', 'KeyA'], ch: '◀', col: '#ff7aa8' }, { k: ['ArrowDown', 'KeyS'], ch: '▼', col: '#8ccaf0' }, { k: ['ArrowUp', 'KeyW'], ch: '▲', col: '#ffd45e' }, { k: ['ArrowRight', 'KeyD'], ch: '▶', col: '#8ae86a' }];
  Q.rhythm = function (opts, onEnd) {
    const cv = $('rcv'), c = cv.getContext('2d');
    const W = 240, H = 300, LW = W / 4, HIT = 248, TRAVEL = 1.6, BEAT = 0.5;
    cv.width = W; cv.height = H; c.imageSmoothingEnabled = false;
    G.overlayOpen = true; G.mode = 'mini'; $('rhythm').classList.add('show');
    const prevSong = A.curName;
    let notes, t0, state = 'intro', hits = 0, perfect = 0, combo = 0, fb = '', fbT = 0, raf = 0, endT = 0, flash = [0, 0, 0, 0];
    $('rResult').classList.add('hide'); $('rIntro').classList.remove('hide');
    $('rStart').onclick = () => { A.unlock(); start(); };

    function start() {
      $('rIntro').classList.add('hide');
      notes = PATTERN.map(([b, l]) => ({ b, l, t: b * BEAT, hit: false, miss: false }));
      state = 'count'; t0 = performance.now() / 1000 + 3.2; // 3 tempos de contagem
      hits = 0; perfect = 0; combo = 0;
      setTimeout(() => { if (state === 'count') { A.play('rhythm'); A.stop(); A.curName = null; A.play('rhythm'); } }, 3200 - 120 - 0);
      cancelAnimationFrame(raf); loop();
    }
    function press(l) {
      if (state !== 'play') return;
      flash[l] = 0.15; A.sfx.blip(300);
      const now = performance.now() / 1000 - t0;
      let best = null, bd = 1;
      notes.forEach((n) => { if (n.l === l && !n.hit && !n.miss) { const d = Math.abs(now - n.t); if (d < bd) { bd = d; best = n; } } });
      if (best && bd <= 0.17) {
        best.hit = true; hits++; combo++;
        if (bd <= 0.075) { perfect++; fb = 'PERFEITO!'; } else fb = 'BOA!';
        fbT = 0.5; A.sfx.note(l + (combo > 6 ? 4 : 0));
      } else { combo = 0; fb = ''; A.sfx.miss(); }
    }
    function loop() {
      raf = requestAnimationFrame(loop);
      const now = performance.now() / 1000 - t0;
      if (state === 'count' && now >= 0) { state = 'play'; }
      c.fillStyle = '#171027'; c.fillRect(0, 0, W, H);
      for (let l = 0; l < 4; l++) {
        c.fillStyle = l % 2 ? '#1f1634' : '#241a3b'; c.fillRect(l * LW, 0, LW, H);
        c.fillStyle = LANES[l].col; c.globalAlpha = 0.15 + flash[l] * 4; c.fillRect(l * LW, HIT - 14, LW, 28); c.globalAlpha = 1;
        c.fillStyle = 'rgba(255,255,255,0.06)'; c.fillRect(l * LW, 0, 1, H);
        if (flash[l] > 0) flash[l] -= 0.016;
      }
      c.fillStyle = '#fff'; c.globalAlpha = 0.7; c.fillRect(0, HIT, W, 2); c.globalAlpha = 1;
      c.font = 'bold 22px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      LANES.forEach((L, l) => { c.fillStyle = L.col; c.globalAlpha = 0.5; c.fillText(L.ch, l * LW + LW / 2, HIT + 1); c.globalAlpha = 1; });
      if (state === 'count') {
        const n = Math.ceil(-now);
        c.fillStyle = '#fff'; c.font = 'bold 54px sans-serif'; c.fillText(n > 3 ? '3' : String(Math.max(1, n)), W / 2, H / 2 - 20);
        c.font = 'bold 13px sans-serif'; c.fillText('Prepare os dedinhos! 🎶', W / 2, H / 2 + 20);
      }
      if (state === 'play') {
        notes.forEach((n) => {
          if (n.hit) return;
          const dt = n.t - now;
          if (dt < -0.2 && !n.miss) { n.miss = true; combo = 0; fb = 'ops...'; fbT = 0.4; }
          const y = HIT - (dt / TRAVEL) * HIT;
          if (y < -20 || y > H + 20 || n.miss) return;
          const L = LANES[n.l], x = n.l * LW + LW / 2;
          c.fillStyle = '#1b1224'; c.fillRect(x - 17, y - 15, 34, 30);
          c.fillStyle = L.col; c.fillRect(x - 15, y - 13, 30, 26); c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(x - 15, y - 13, 30, 6);
          c.fillStyle = '#1b1224'; c.font = 'bold 17px sans-serif'; c.fillText(L.ch, x, y + 1);
        });
        if (fbT > 0) { fbT -= 0.016; c.fillStyle = '#fff'; c.font = 'bold 18px sans-serif'; c.fillText(fb, W / 2, 60); }
        if (combo > 2) { c.fillStyle = '#ffd45e'; c.font = 'bold 14px sans-serif'; c.fillText('x' + combo + ' 🔥', W / 2, 84); }
        if (now > PATTERN[PATTERN.length - 1][0] * BEAT + 1.2) finish();
      }
      $('rScore').textContent = hits + ' / ' + PATTERN.length;
    }
    function finish() {
      state = 'done'; cancelAnimationFrame(raf);
      const need = Math.ceil(PATTERN.length * 0.6), ok = hits >= need;
      $('rResult').classList.remove('hide');
      $('rTitle').textContent = ok ? 'ARRASOU! 🎉' : 'Quase lá! 💜';
      $('rText').textContent = hits + ' de ' + PATTERN.length + ' notas (' + perfect + ' perfeitas). Precisa de ' + need + ' para passar.';
      const canSkip = !ok && ((opts && opts.fails >= 1) || true);
      $('rRetry').style.display = ok ? 'none' : ''; $('rSkip').style.display = !ok && (opts.fails >= 1) ? '' : 'none'; $('rOk').style.display = ok ? '' : 'none';
      if (ok) A.sfx.win(); else A.sfx.bad();
      $('rRetry').onclick = () => { $('rResult').classList.add('hide'); opts.fails++; start(); };
      $('rSkip').onclick = () => close(true);
      $('rOk').onclick = () => close(true);
      $('rGiveUp').onclick = () => { close(false); };
      if (!ok) { $('rGiveUp').style.display = ''; } else $('rGiveUp').style.display = 'none';
    }
    function close(ok) {
      cancelAnimationFrame(raf); state = 'done';
      window.removeEventListener('keydown', onKey);
      $('rhythm').classList.remove('show'); G.overlayOpen = false; G.mode = 'play';
      A.curName = null; if (prevSong) A.play(prevSong);
      onEnd(ok);
    }
    function onKey(e) {
      const l = LANES.findIndex((L) => L.k.includes(e.code));
      if (l >= 0) { e.preventDefault(); if (!e.repeat) press(l); }
    }
    window.addEventListener('keydown', onKey);
    document.querySelectorAll('#rPad button').forEach((b) => { b.onpointerdown = (e) => { e.preventDefault(); A.unlock(); press(+b.dataset.l); }; });
  };
})();
