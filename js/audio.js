/* ==========================================================================
   AUDIO.JS — trilha sonora chiptune (WebAudio, sem arquivos) + efeitos sonoros
   Todas as músicas são originais, escritas em notação simples:
   cada "passo" = 1/8 de tempo; "." = pausa; "_" = segura a nota anterior.
   ========================================================================== */
(function () {
  const G = window.G;
  const A = (G.Audio = { ctx: null, master: null, muted: false, cur: null, step: 0, nextT: 0, timer: null, noiseBuf: null });
  try { A.muted = localStorage.getItem('aventura-nos-mute') === '1'; } catch (e) {}

  const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function freq(n) {
    const m = /^([A-G])([#b]?)(\d)$/.exec(n);
    if (!m) return 0;
    const s = SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
    const midi = 12 * (parseInt(m[3], 10) + 1) + s;
    return 440 * Math.pow(2, (midi - 69) / 12);
  }
  const P = (s) => s.trim().split(/\s+/);

  /* ---------------- MÚSICAS ---------------- */
  const SONGS = {
    title: { bpm: 80, tracks: [
      { w: 'triangle', v: 0.10, p: 'E5 . G5 . C6 . G5 . | D5 . F5 . A5 . F5 . | C5 . E5 . G5 . E5 . | D5 . G5 . B5 _ _ .' },
      { w: 'sine', v: 0.16, p: 'C3 . . . G3 . . . | D3 . . . A3 . . . | A2 . . . E3 . . . | G2 . . . D3 . . .' }
    ] },
    house: { bpm: 96, tracks: [
      { w: 'square', v: 0.045, p: 'E5 . G5 . E5 . D5 . | C5 . E5 . A5 . G5 . | A5 . G5 . F5 . E5 . | D5 . F5 . E5 _ D5 .' },
      { w: 'triangle', v: 0.13, p: 'C3 . . . G3 . . . | A2 . . . E3 . . . | F2 . . . C3 . . . | G2 . . . D3 . . .' },
      { w: 'triangle', v: 0.05, p: 'C4 E4 G4 E4 C4 E4 G4 E4 | A3 C4 E4 C4 A3 C4 E4 C4 | F3 A3 C4 A3 F3 A3 C4 A3 | G3 B3 D4 B3 G3 B3 D4 B3' }
    ] },
    road: { bpm: 132, tracks: [
      { w: 'square', v: 0.05, p: 'G5 . B5 G5 D5 . G5 . | A5 . F#5 A5 D5 . F#5 . | B5 . G5 B5 E5 . G5 . | C6 . G5 E5 G5 . E5 .' },
      { w: 'triangle', v: 0.15, p: 'G2 . G3 . G2 . D3 . | D3 . D3 . A2 . D3 . | E3 . E3 . B2 . E3 . | C3 . C3 . G2 . C3 .' },
      { w: 'noise', v: 0.07, p: 'k . h . s . h . | k . h . s . h h | k . h . s . h . | k . h h s . h h' }
    ] },
    pub: { bpm: 100, tracks: [
      { w: 'triangle', v: 0.09, p: 'F5 . A5 . C6 . A5 . | D5 . F5 . A5 . F5 . | Bb4 . D5 . F5 . D5 . | C5 . E5 . G5 . E5 .' },
      { w: 'square', v: 0.03, p: 'C4 . F4 . A4 . F4 . | D4 . F4 . A4 . F4 . | Bb3 . D4 . F4 . D4 . | C4 . E4 . G4 . E4 .' },
      { w: 'triangle', v: 0.14, p: 'F2 . . C3 . . F2 . | D2 . . A2 . . D2 . | Bb2 . . F2 . . Bb2 . | C3 . . G2 . . C3 .' },
      { w: 'noise', v: 0.04, p: 'k . . h . . s h | k . . h . . s h | k . . h . . s h | k . . h . s s h' }
    ] },
    concert: { bpm: 144, tracks: [
      { w: 'square', v: 0.055, p: 'A5 . C6 A5 E5 . A5 . | F5 . A5 F5 C5 . F5 . | E5 . G5 E5 C5 . E5 . | D5 . G5 D5 B4 . D5 .' },
      { w: 'triangle', v: 0.16, p: 'A2 A2 A3 A2 A2 A2 A3 A2 | F2 F2 F3 F2 F2 F2 F3 F2 | C3 C3 C4 C3 C3 C3 C4 C3 | G2 G2 G3 G2 G2 G2 G3 G2' },
      { w: 'square', v: 0.025, p: 'E4 A4 C5 A4 E4 A4 C5 A4 | C4 F4 A4 F4 C4 F4 A4 F4 | G4 C5 E5 C5 G4 C5 E5 C5 | B3 D4 G4 D4 B3 D4 G4 D4' },
      { w: 'noise', v: 0.08, p: 'k h s h k h s h | k h s h k h s h | k h s h k h s h | k h s h k s s s' }
    ] },
    rhythm: { bpm: 120, tracks: [
      { w: 'square', v: 0.035, p: 'C5 . E5 . G5 . E5 . | F5 . A5 . C6 . A5 . | G5 . B5 . D6 . B5 . | C6 . G5 . E5 . C5 .' },
      { w: 'triangle', v: 0.13, p: 'C3 . C3 . G2 . G2 . | F2 . F2 . C3 . C3 . | G2 . G2 . D3 . D3 . | C3 . C3 . G2 . G2 .' },
      { w: 'noise', v: 0.07, p: 'k . h . s . h . | k . h . s . h . | k . h . s . h . | k . h . s h s s' }
    ] },
    wedding: { bpm: 84, tracks: [
      { w: 'triangle', v: 0.11, p: 'E5 . G5 . C6 . | B5 . G5 . D5 . | C6 . A5 . E5 . | A5 . F5 . C5 _ | F5 . A5 . C6 . | G5 . B5 . D6 . | E6 . C6 . G5 . | C6 _ _ _ _ .' },
      { w: 'sine', v: 0.15, p: 'C3 . . . . . | G2 . . . . . | A2 . . . . . | F2 . . . . . | F2 . . . . . | G2 . . . . . | C3 . . . . . | C3 . . . . .' },
      { w: 'square', v: 0.022, p: '. . E4 G4 E4 G4 | . . D4 G4 D4 G4 | . . C4 E4 C4 E4 | . . C4 F4 C4 F4 | . . C4 F4 C4 F4 | . . D4 G4 D4 G4 | . . E4 G4 E4 G4 | . . E4 G4 C5 .' }
    ] }
  };
  Object.values(SONGS).forEach((s) => {
    s.tracks.forEach((t) => {
      t.tokens = P(t.p.replace(/\|/g, ' '));
      t.len = new Array(t.tokens.length).fill(1);
      for (let i = 0; i < t.tokens.length; i++) {
        if (t.tokens[i] === '.' || t.tokens[i] === '_') continue;
        let l = 1;
        while (t.tokens[i + l] === '_') l++;
        t.len[i] = l;
      }
    });
    s.n = Math.max.apply(null, s.tracks.map((t) => t.tokens.length));
  });

  /* ---------------- MOTOR ---------------- */
  A.unlock = function () {
    if (!A.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      A.ctx = new AC();
      A.master = A.ctx.createGain();
      A.master.gain.value = A.muted ? 0 : 0.55;
      A.master.connect(A.ctx.destination);
      const n = A.ctx.sampleRate;
      A.noiseBuf = A.ctx.createBuffer(1, n, n);
      const d = A.noiseBuf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      A.timer = setInterval(schedule, 40);
    }
    if (A.ctx.state === 'suspended') A.ctx.resume();
  };

  A.setMuted = function (m) {
    A.muted = m;
    try { localStorage.setItem('aventura-nos-mute', m ? '1' : '0'); } catch (e) {}
    if (A.master) A.master.gain.value = m ? 0 : 0.55;
  };

  A.play = function (name) {
    if (A.curName === name) return;
    A.curName = name;
    A.cur = SONGS[name] || null;
    A.step = 0;
    A.nextT = A.ctx ? A.ctx.currentTime + 0.08 : 0;
  };
  A.stop = function () { A.curName = null; A.cur = null; };

  function env(g, t, dur, vol) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.03, dur));
  }
  function osc(type, f, t, dur, vol, f2) {
    const o = A.ctx.createOscillator(), g = A.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    env(g, t, dur, vol);
    o.connect(g); g.connect(A.master);
    o.start(t); o.stop(t + dur + 0.05);
  }
  function noise(t, dur, vol, hp) {
    const s = A.ctx.createBufferSource(), g = A.ctx.createGain(), f = A.ctx.createBiquadFilter();
    s.buffer = A.noiseBuf; f.type = 'highpass'; f.frequency.value = hp || 4000;
    env(g, t, dur, vol);
    s.connect(f); f.connect(g); g.connect(A.master);
    s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
  }

  function schedule() {
    if (!A.ctx || !A.cur || A.ctx.state !== 'running') return;
    const song = A.cur;
    const stepDur = 60 / song.bpm / 2;
    if (A.nextT < A.ctx.currentTime - 0.5) A.nextT = A.ctx.currentTime + 0.05;
    while (A.nextT < A.ctx.currentTime + 0.18) {
      const i = A.step % song.n;
      song.tracks.forEach((t) => {
        const tok = t.tokens[i % t.tokens.length];
        if (tok === '.' || tok === '_') return;
        if (t.w === 'noise') {
          if (tok === 'k') osc('sine', 150, A.nextT, 0.12, t.v * 3.2, 45);
          else if (tok === 's') noise(A.nextT, 0.12, t.v * 1.4, 1500);
          else noise(A.nextT, 0.04, t.v * 0.8, 7000);
        } else {
          const f = freq(tok);
          if (f) osc(t.w, f, A.nextT, stepDur * t.len[i % t.len.length] * 0.95, t.v);
        }
      });
      A.nextT += stepDur;
      A.step++;
    }
  }

  /* ---------------- EFEITOS SONOROS ---------------- */
  function seq(list, type, vol) {
    if (!A.ctx) return;
    let t = A.ctx.currentTime;
    list.forEach(([f, d]) => { if (f) osc(type || 'square', f, t, d, vol || 0.12); t += d * 0.9; });
  }
  A.sfx = {
    blip(pitch) { if (!A.ctx) return; osc('square', pitch || 520, A.ctx.currentTime, 0.04, 0.05); },
    collect() { seq([[660, 0.07], [880, 0.07], [1175, 0.12]], 'square', 0.11); },
    heart() { seq([[784, 0.08], [988, 0.08], [1319, 0.08], [1568, 0.16]], 'triangle', 0.14); },
    key() { seq([[1568, 0.06], [1319, 0.06], [1568, 0.06], [2093, 0.2]], 'triangle', 0.14); },
    ok() { seq([[523, 0.08], [659, 0.08], [784, 0.14]], 'square', 0.1); },
    bad() { seq([[220, 0.12], [175, 0.2]], 'sawtooth', 0.07); },
    win() { seq([[523, 0.1], [659, 0.1], [784, 0.1], [1047, 0.3], [784, 0.1], [1047, 0.4]], 'square', 0.1); },
    bark() { if (!A.ctx) return; const t = A.ctx.currentTime; osc('square', 480, t, 0.1, 0.1, 260); osc('square', 520, t + 0.16, 0.1, 0.1, 280); },
    pop() { if (!A.ctx) return; osc('sine', 500, A.ctx.currentTime, 0.1, 0.12, 900); },
    door() { if (!A.ctx) return; const t = A.ctx.currentTime; osc('sawtooth', 120, t, 0.35, 0.07, 60); noise(t, 0.3, 0.05, 800); },
    engine() { if (!A.ctx) return; const t = A.ctx.currentTime; osc('sawtooth', 60, t, 0.5, 0.08, 140); osc('square', 62, t, 0.5, 0.04, 150); },
    bump() { if (!A.ctx) return; osc('square', 140, A.ctx.currentTime, 0.12, 0.1, 70); },
    splash() { if (!A.ctx) return; noise(A.ctx.currentTime, 0.18, 0.08, 1200); },
    firework() { if (!A.ctx) return; const t = A.ctx.currentTime; osc('sine', 900, t, 0.25, 0.08, 120); noise(t + 0.18, 0.4, 0.09, 600); },
    step() { if (!A.ctx) return; noise(A.ctx.currentTime, 0.03, 0.02, 1500); },
    note(i) { const n = [523, 587, 659, 784]; seq([[n[i % 4] * (i > 3 ? 2 : 1), 0.12]], 'triangle', 0.16); },
    miss() { seq([[130, 0.1]], 'sawtooth', 0.06); }
  };

  document.addEventListener('visibilitychange', () => {
    if (!A.ctx) return;
    if (document.hidden) A.ctx.suspend(); else if (!A.muted || true) A.ctx.resume();
  });
})();
