/* ==========================================================================
   ENGINE.JS — motor do jogo: loop, câmera, colisão, NPCs, partículas, luzes,
   diálogos, transições, HUD, menu e salvamento (LocalStorage).
   ========================================================================== */
(function () {
  'use strict';
  const G = window.G, S = G.Sprites, A = G.Audio, TS = 16;
  const $ = (id) => document.getElementById(id);
  const canvas = $('game'), ctx = canvas.getContext('2d');
  G.TS = TS;
  G.$ = $;
  G.mode = 'boot';               // boot | quiz | title | play | mini
  G.view = { w: 320, h: 180, s: 3 };
  G.input = { up: false, down: false, left: false, right: false };
  G.Scenes = {};
  G.TOTAL_HEARTS = 7;

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rand = (a, b) => a + Math.random() * (b - a);
  const ov = (a, b) => a[0] < b[0] + b[2] && a[0] + a[2] > b[0] && a[1] < b[1] + b[3] && a[1] + a[3] > b[1];
  G.clamp = clamp; G.rand = rand;

  /* ------------------------------ ESTADO ------------------------------ */
  G.defaultState = () => ({
    v: 1, quizDone: false, scene: 'house', x: 0, y: 0, dir: 'down', riding: false, mission: 0,
    hasKey: false, carrot: false, pubIntro: false, ariTalk: false, tayWin: false, tayFails: 0,
    hasTicket: false, ticketGiven: false, coupleDone: false, ended: false,
    beers: [], hearts: [], flags: {}
  });
  G.state = G.defaultState();
  const SAVE_KEY = () => G.CONFIG.saveKey;
  G.save = function () {
    if (G.mode !== 'play' && !G.state.quizDone) return;
    try {
      const st = G.state;
      st.x = Math.round(player.x); st.y = Math.round(player.y); st.dir = player.dir;
      localStorage.setItem(SAVE_KEY(), JSON.stringify(st));
    } catch (e) { /* sem LocalStorage: segue o jogo */ }
  };
  G.loadSave = function () {
    try { const s = JSON.parse(localStorage.getItem(SAVE_KEY())); if (s && s.v === 1) return Object.assign(G.defaultState(), s); } catch (e) {}
    return null;
  };
  G.clearSave = function () { try { localStorage.removeItem(SAVE_KEY()); } catch (e) {} };
  window.addEventListener('beforeunload', () => { if (G.mode === 'play') G.save(); });

  /* ------------------------------ GRID ------------------------------ */
  G.Grid = function (w, h, fill) {
    const g = []; for (let y = 0; y < h; y++) g.push(new Array(w).fill(fill));
    return {
      w, h, g,
      fill(ch, x, y, ww, hh) { for (let j = y; j < y + hh; j++) for (let i = x; i < x + ww; i++) if (g[j] && i >= 0 && i < w) g[j][i] = ch; return this; },
      set(x, y, ch) { if (g[y]) g[y][x] = ch; return this; },
      rows() { return g.map((r) => r.join('')); }
    };
  };

  /* ------------------------------ JOGADOR / CÂMERA ------------------------------ */
  const player = (G.player = { x: 0, y: 0, dir: 'down', moving: false, walk: 0, key: 'her', auto: null, slow: 0 });
  const cam = (G.cam = { x: 0, y: 0, target: null });
  let world = null;
  G.getWorld = () => world;
  const pbox = (x, y) => { const w = G.state.riding ? 14 : 10; return [(x === undefined ? player.x : x) - w / 2, (y === undefined ? player.y : y) - 5, w, 5]; };

  /* ------------------------------ MUNDO ------------------------------ */
  const SOLID = new Set(['#', ' ', 'E', 'W']);
  const shown = (p) => !p.show || p.show();

  function buildWorld(def) {
    const w = {
      def, w: def.w, h: def.h, grid: def.grid, px: def.w * TS, py: def.h * TS, t: 0,
      solids: [], sorted: [], below: [], npcs: [], interacts: def.interacts || [], triggers: def.triggers || [],
      pickups: [], particles: [], water: [], lights: def.lights || [], stat: null, fw: []
    };
    for (const p of def.props || []) {
      const P = S.props[p.n];
      if (!P) { console.warn('prop desconhecido:', p.n); continue; }
      p.P = P;
      if (P.hit) {
        const hs = Array.isArray(P.hit[0]) ? P.hit : [P.hit];
        hs.forEach((h) => w.solids.push({ x: p.x + h[0], y: p.y + h[1], w: h[2], h: h[3], p }));
        w.sorted.push(p);
      } else w.below.push(p);
    }
    (def.colliders || []).forEach((c) => w.solids.push({ x: c[0], y: c[1], w: c[2], h: c[3], p: c[4] || null }));
    (def.npcs || []).forEach((n) => w.npcs.push(makeNPC(n)));
    (def.pickups || []).forEach((p) => { if (!p.gone || !p.gone()) w.pickups.push(Object.assign({ t: Math.random() * 6 }, p)); });
    w.triggers.forEach((t) => { t.inside = false; t.cool = 0; });
    for (let y = 0; y < w.h; y++) for (let x = 0; x < w.w; x++) if (w.grid[y][x] === 'W') w.water.push([x, y]);
    bake(w);
    return w;
  }

  function bake(w) {
    const cv = document.createElement('canvas'); cv.width = w.px; cv.height = w.py;
    const c = cv.getContext('2d'); c.imageSmoothingEnabled = false;
    c.fillStyle = '#0d0a16'; c.fillRect(0, 0, w.px, w.py);
    const th = w.def.theme;
    for (let y = 0; y < w.h; y++) for (let x = 0; x < w.w; x++) {
      const ch = w.grid[y][x];
      if (ch === ' ') continue;
      if (ch === '#') {
        const b = w.grid[y + 1] && w.grid[y + 1][x];
        const face = !!b && b !== '#' && b !== ' ';
        c.drawImage(S.wallTile(th, face, x, y), x * TS, y * TS);
      } else if (ch === 'W') { c.drawImage(S.tile('W', x, y, th, 0), x * TS, y * TS); }
      else c.drawImage(S.tile(ch, x, y, th, 0), x * TS, y * TS);
    }
    w.below.forEach((p) => { if (!p.P.dynamic) S.drawProp(c, p.n, p.x, p.y, 0); });
    w.stat = cv;
  }

  /* colisão */
  function blocked(x, y, wd, ht, self) {
    const x0 = Math.floor(x / TS), x1 = Math.floor((x + wd - 0.01) / TS), y0 = Math.floor(y / TS), y1 = Math.floor((y + ht - 0.01) / TS);
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
      const ch = world.grid[ty] ? world.grid[ty][tx] : ' ';
      if (ch === undefined || SOLID.has(ch)) return true;
    }
    const b = [x, y, wd, ht];
    for (const s of world.solids) { if (s.p && !shown(s.p)) continue; if (s.off && s.off()) continue; if (ov(b, [s.x, s.y, s.w, s.h])) return true; }
    for (const n of world.npcs) { if (n === self || !n.solid) continue; if (ov(b, [n.x - 6, n.y - 4, 12, 4])) return true; }
    if (self !== player && self && self.avoidPlayer && ov(b, pbox())) return true;
    return false;
  }
  G.blocked = blocked;

  /* ------------------------------ NPCs ------------------------------ */
  function makeNPC(d) {
    const n = Object.assign({ dir: 'down', t: Math.random() * 10, state: 'idle', wait: rand(0.5, 2), solid: true, phase: Math.random() * 4, auto: null, dy: 0 }, d);
    n.hx = n.x; n.hy = n.y;
    return n;
  }
  G.findNPC = (id) => world && world.npcs.find((n) => n.id === id);

  function pickTarget(n) {
    for (let i = 0; i < 8; i++) {
      const r = n.region, tx = rand(r[0], r[2]), ty = rand(r[1], r[3]);
      if (!blocked(tx - 6, ty - 4, 12, 4, n)) return [tx, ty];
    }
    return null;
  }
  function stepToward(n, tx, ty, sp, dt) {
    const dx = tx - n.x, dy = ty - n.y, d = Math.hypot(dx, dy);
    if (d < 1.5) return 'arrived';
    const mx = (dx / d) * sp * dt, my = (dy / d) * sp * dt;
    let moved = false;
    if (!blocked(n.x + mx - 6, n.y - 4, 12, 4, n)) { n.x += mx; moved = true; }
    if (!blocked(n.x - 6, n.y + my - 4, 12, 4, n)) { n.y += my; moved = true; }
    return moved ? 'moving' : 'blocked';
  }
  function faceTo(n, tx, ty) {
    const dx = tx - n.x, dy = ty - n.y;
    n.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
  }

  function updateNPC(n, dt) {
    n.t += dt;
    if (n.auto) { autoMove(n, dt); return; }
    if (n.kind === 'dog') {
      if (n.petted > 0) n.petted -= dt;
      if (n.state === 'idle') {
        n.wait -= dt; n.moving = false;
        if (n.wait <= 0 && n.region) { const t = pickTarget(n); if (t) { n.target = t; n.state = 'walk'; n.stuck = 0; } else n.wait = 1; }
      } else {
        const r = stepToward(n, n.target[0], n.target[1], 24, dt);
        n.moving = r === 'moving';
        if (n.target[0] !== n.x) n.dir = n.target[0] > n.x ? 'right' : 'left';
        if (r !== 'moving') { n.stuck = (n.stuck || 0) + 1; }
        if (r === 'arrived' || n.stuck > 8) { n.state = 'idle'; n.wait = rand(1.5, 4.5); n.moving = false; }
      }
    } else if (n.kind === 'rabbit') {
      if (n.eating > 0) { n.eating -= dt; return; }
      if (n.state === 'idle') {
        n.wait -= dt; n.hop = 0;
        if (n.wait <= 0 && n.region) { const t = pickTarget(n); if (t) { n.target = t; n.state = 'hop'; n.hopT = 0; n.hopDir = Math.atan2(t[1] - n.y, t[0] - n.x); } else n.wait = 1; }
      } else {
        n.hopT += dt;
        const k = n.hopT / 0.3;
        n.hop = Math.sin(clamp(k, 0, 1) * Math.PI) * 4;
        const sp = 20;
        const mx = Math.cos(n.hopDir) * sp * dt, my = Math.sin(n.hopDir) * sp * dt;
        if (!blocked(n.x + mx - 6, n.y - 4, 12, 4, n)) n.x += mx;
        if (!blocked(n.x - 6, n.y + my - 4, 12, 4, n)) n.y += my;
        if (Math.cos(n.hopDir) !== 0) n.dir = Math.cos(n.hopDir) > 0 ? 'right' : 'left';
        if (k >= 1) {
          n.hopCount = (n.hopCount || 0) + 1;
          if (n.hopCount >= 2 || Math.hypot(n.target[0] - n.x, n.target[1] - n.y) < 6) { n.state = 'idle'; n.hopCount = 0; n.wait = rand(1.2, 4); n.hop = 0; }
          else n.hopT = 0;
        }
      }
    } else if (n.kind === 'capy') {
      if (n.pause > 0) { n.pause -= dt; n.moving = false; return; }
      const ty = n.goingDown ? n.y2 : n.y1;
      const sp = n.speed || 22;
      n.y += Math.sign(ty - n.y) * sp * dt; n.moving = true;
      n.dir = n.goingDown ? 'down' : 'up';
      if (Math.abs(ty - n.y) < 1) { n.goingDown = !n.goingDown; n.pause = rand(1.5, 4); n.moving = false; }
    } else if (n.kind === 'person') {
      if (n.watch) faceTo(n, player.x, player.y);
      else if (n.flip) { n.flipT = (n.flipT || 0) + dt; if (n.flipT > n.flip) { n.flipT = 0; n.dir = n.dir === 'left' ? 'right' : 'left'; } }
    }
  }

  function autoMove(e, dt) {
    const a = e.auto;
    const dx = a.tx - e.x, dy = a.ty - e.y, d = Math.hypot(dx, dy);
    if (d < 1.2) { e.moving = false; e.auto = null; a.res && a.res(); return; }
    const sp = a.speed * dt;
    e.x += (dx / d) * Math.min(sp, d); e.y += (dy / d) * Math.min(sp, d);
    e.moving = true;
    if (Math.abs(dx) > Math.abs(dy) * 1.2) e.dir = dx > 0 ? 'right' : 'left'; else e.dir = dy > 0 ? 'down' : 'up';
    e.walk = (e.walk || 0) + dt;
  }
  G.walkTo = (e, x, y, speed) => new Promise((res) => { e.auto = { tx: x, ty: y, speed: speed || 40, res }; });
  G.wait = (ms) => new Promise((r) => setTimeout(r, ms));

  const frame4 = (t) => [0, 1, 0, 2][Math.floor(t * 8) % 4];

  function drawNPC(n, t) {
    const x = Math.round(n.x), y = Math.round(n.y);
    if (n.kind === 'dog') {
      S.shadow(ctx, x, y, 14);
      const sit = n.state === 'idle' && !n.auto;
      const spr = S.dog(n.dir === 'right' ? 'right' : 'left', n.moving ? Math.floor(n.t * 8) % 2 : 0, Math.floor(n.t * (n.petted > 0 ? 9 : 4)) % 2, sit, n.petted > 0);
      ctx.drawImage(spr, x - 11, y - 16);
      if (n.bow) S.dogBow(ctx, x, y - 4, n.dir);
    } else if (n.kind === 'rabbit') {
      S.shadow(ctx, x, y, 14 - Math.round((n.hop || 0) / 2));
      const spr = S.rabbit(n.dir === 'right' ? 'right' : 'left', 0);
      const nib = n.eating > 0 ? Math.round(Math.sin(n.t * 24) * 1) : 0;
      ctx.drawImage(spr, x - 11, y - 17 - Math.round(n.hop || 0) + (n.eating > 0 ? 1 : 0), 22, 18 + nib * 0);
      if (n.crown) S.rabbitCrown(ctx, x + (n.dir === 'right' ? 3 : -3), y - 4 - Math.round(n.hop || 0));
    } else if (n.kind === 'capy') {
      S.shadow(ctx, x, y, 16);
      const horiz = n.dir === 'left' || n.dir === 'right';
      const spr = S.capy(n.dir, n.moving ? Math.floor(n.t * 6) % 2 : 0);
      ctx.drawImage(spr, x - Math.floor(spr.width / 2), y - spr.height + 1);
    } else if (n.kind === 'person') {
      S.shadow(ctx, x, y, 10);
      let dy = 0;
      if (n.dance) dy = Math.floor(t * 3.2 + n.phase) % 2 ? -1 : 0;
      if (n.talking) dy = Math.floor(t * 8) % 2 ? -1 : 0;
      const fr = n.auto ? frame4(n.walk || 0) : 0;
      S.drawChar(ctx, n.sprite, n.dir, fr, x, y, dy);
    }
    if (n.sparkle) S.sparkle(ctx, x + Math.sin(n.t * 2) * 8, y - 20 + Math.cos(n.t * 3) * 3, t, n.sparkle);
  }

  /* ------------------------------ PARTÍCULAS ------------------------------ */
  G.spawn = function (type, x, y, o) {
    if (!world) return;
    o = o || {};
    const n = o.n || 1;
    for (let i = 0; i < n; i++) {
      const a = rand(0, Math.PI * 2), sp = o.speed === undefined ? rand(10, 30) : rand(o.speed * 0.5, o.speed);
      world.particles.push({
        type, x: x + rand(-(o.spread || 0), o.spread || 0), y: y + rand(-(o.spread || 0), o.spread || 0),
        vx: o.vx !== undefined ? o.vx + rand(-6, 6) : Math.cos(a) * sp, vy: o.vy !== undefined ? o.vy + rand(-6, 6) : Math.sin(a) * sp - (o.up || 0),
        ay: o.ay === undefined ? 0 : o.ay, life: (o.life || 1) * rand(0.7, 1.2), max: o.life || 1,
        col: o.cols ? o.cols[i % o.cols.length] : (o.col || '#ffd45e'), sz: o.sz || 1
      });
    }
  };
  G.heartBurst = (x, y, n) => G.spawn('heart', x, y, { n: n || 6, speed: 22, up: 18, ay: -6, life: 1.2, cols: ['#e8648f', '#f4a8cb', '#ff7aa8'] });
  G.sparkBurst = (x, y, n, cols) => G.spawn('spark', x, y, { n: n || 12, speed: 40, ay: 30, life: 0.8, cols: cols || ['#ffd45e', '#fff6c0', '#ffb3d1'] });

  function updateParticles(dt) {
    const ps = world.particles;
    for (let i = ps.length - 1; i >= 0; i--) {
      const p = ps[i]; p.life -= dt;
      if (p.life <= 0) { ps.splice(i, 1); continue; }
      p.vy += p.ay * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.type === 'petal') { p.vx += Math.sin(p.life * 6 + i) * 3 * dt; }
    }
  }
  function drawParticles() {
    for (const p of world.particles) {
      const a = clamp(p.life / 0.4, 0, 1);
      ctx.globalAlpha = a;
      if (p.type === 'heart') ctx.drawImage(S.heart(p.col), Math.round(p.x - 3), Math.round(p.y - 3));
      else if (p.type === 'confetti') { ctx.fillStyle = p.col; ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, Math.floor(p.life * 8) % 2 ? 1 : 2); }
      else if (p.type === 'petal') { ctx.fillStyle = p.col; ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 2); ctx.fillRect(Math.round(p.x) + 1, Math.round(p.y) + 1, 1, 1); }
      else { ctx.fillStyle = p.col; const s = p.sz; ctx.fillRect(Math.round(p.x), Math.round(p.y), s, s); }
    }
    ctx.globalAlpha = 1;
  }

  /* ------------------------------ LUZES ------------------------------ */
  const lightCv = document.createElement('canvas'), lctx = lightCv.getContext('2d');
  const glowCache = {};
  function glow(r, col, hole) {
    const k = r + '|' + col + '|' + hole;
    if (glowCache[k]) return glowCache[k];
    const cv = document.createElement('canvas'); cv.width = cv.height = r * 2;
    const c = cv.getContext('2d'); const g = c.createRadialGradient(r, r, 0, r, r, r);
    if (hole) { g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.45, 'rgba(0,0,0,0.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); }
    else { g.addColorStop(0, col); g.addColorStop(0.5, col.replace(/[\d.]+\)$/, '0.12)')); g.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); }
    c.fillStyle = g; c.fillRect(0, 0, r * 2, r * 2);
    return (glowCache[k] = cv);
  }
  function drawLights(t) {
    const amb = world.def.ambient;
    const cx = Math.round(cam.x), cy = Math.round(cam.y);
    const lights = world.lights;
    if (amb) {
      if (lightCv.width !== canvas.width || lightCv.height !== canvas.height) { lightCv.width = canvas.width; lightCv.height = canvas.height; }
      lctx.globalCompositeOperation = 'source-over'; lctx.clearRect(0, 0, lightCv.width, lightCv.height);
      lctx.fillStyle = typeof amb === 'function' ? amb(t) : amb; lctx.fillRect(0, 0, lightCv.width, lightCv.height);
      lctx.globalCompositeOperation = 'destination-out';
      for (const l of lights) {
        const r = Math.round(l.r * (1 + (l.flick || 0) * Math.sin(t * 7 + l.x)));
        lctx.globalAlpha = l.a === undefined ? 0.9 : l.a;
        lctx.drawImage(glow(Math.round(l.r), '', true), Math.round(l.x - cx - r), Math.round(l.y - cy - r), r * 2, r * 2);
      }
      lctx.globalAlpha = 1;
      ctx.drawImage(lightCv, 0, 0);
    }
    ctx.globalCompositeOperation = 'lighter';
    for (const l of lights) {
      if (!l.c) continue;
      const r = Math.round(l.r * (1 + (l.flick || 0) * Math.sin(t * 7 + l.x)));
      ctx.drawImage(glow(Math.round(l.r), l.c, false), Math.round(l.x - cx - r), Math.round(l.y - cy - r), r * 2, r * 2);
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  /* ------------------------------ FOGOS DE ARTIFÍCIO ------------------------------ */
  G.fireworks = { on: false, list: [], timer: 0 };
  function updateFireworks(dt) {
    const F = G.fireworks;
    if (F.on) {
      F.timer -= dt;
      if (F.timer <= 0) {
        F.timer = rand(0.35, 0.9);
        const x = rand(40, G.view.w - 40), ty = rand(20, G.view.h * 0.5);
        F.list.push({ x, y: G.view.h, ty, vy: -rand(110, 150), state: 'up', sp: [], col: ['#ff7aa8', '#ffd45e', '#8ccaf0', '#b79ae0', '#8ae86a', '#ffffff'][Math.floor(Math.random() * 6)] });
        A.sfx.pop && A.sfx.pop();
      }
    }
    for (let i = F.list.length - 1; i >= 0; i--) {
      const f = F.list[i];
      if (f.state === 'up') {
        f.y += f.vy * dt;
        if (f.y <= f.ty) {
          f.state = 'boom'; f.life = 1.3; A.sfx.firework();
          const n = 46;
          for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2, s = rand(30, 62) * (k % 2 ? 0.7 : 1); f.sp.push({ x: f.x, y: f.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s }); }
          f.flash = 0.18;
        }
      } else {
        f.life -= dt; f.flash -= dt;
        f.sp.forEach((s) => { s.vy += 38 * dt; s.vx *= 0.985; s.x += s.vx * dt; s.y += s.vy * dt; });
        if (f.life <= 0) F.list.splice(i, 1);
      }
    }
  }
  function drawFireworks() {
    const F = G.fireworks;
    ctx.globalCompositeOperation = 'lighter';
    for (const f of F.list) {
      if (f.state === 'up') { ctx.fillStyle = f.col; ctx.fillRect(Math.round(f.x), Math.round(f.y), 2, 4); ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(Math.round(f.x), Math.round(f.y) + 4, 1, 6); }
      else {
        if (f.flash > 0) { ctx.fillStyle = 'rgba(255,255,255,' + (f.flash * 0.6) + ')'; ctx.fillRect(0, 0, G.view.w, G.view.h); }
        ctx.globalAlpha = clamp(f.life / 0.8, 0, 1);
        ctx.fillStyle = f.col;
        f.sp.forEach((s) => { ctx.fillRect(Math.round(s.x), Math.round(s.y), 2, 2); });
        ctx.globalAlpha = 1;
      }
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  /* ------------------------------ DIÁLOGO ------------------------------ */
  const D = { q: [], i: 0, active: false, typing: false, text: '', pos: 0, acc: 0, cb: null, who: '' };
  const PITCH = { her: 620, you: 520, chloe: 760, charlotte: 660, ari: 780, tay: 700, narrator: 420, phone: 560 };
  G.say = function (lines, cb) {
    return new Promise((res) => {
      D.q = lines.map((l) => (Array.isArray(l) ? { who: l[0], text: l[1], fn: l[2] } : l));
      D.i = 0; D.active = true;
      D.cb = () => { if (cb) cb(); res(); };
      $('dialog').classList.add('show');
      showLine();
    });
  };
  function showLine() {
    const l = D.q[D.i];
    D.who = l.who;
    const names = G.CONFIG.names;
    $('dname').textContent = names[l.who] || l.who;
    $('dname').className = 'who-' + l.who;
    const pc = $('dportrait'), pctx = pc.getContext('2d');
    pctx.imageSmoothingEnabled = false; pctx.clearRect(0, 0, 16, 16);
    pctx.drawImage(S.portrait(l.who), 0, 0);
    D.text = typeof l.text === 'function' ? l.text() : l.text;
    D.pos = 0; D.acc = 0; D.typing = true;
    $('dtext').textContent = '';
    $('dnext').style.visibility = 'hidden';
    if (l.fn) l.fn();
  }
  function updateDialog(dt) {
    if (!D.active || !D.typing) return;
    D.acc += dt * 48;
    while (D.acc >= 1 && D.pos < D.text.length) {
      D.acc -= 1; D.pos++;
      const ch = D.text[D.pos - 1];
      if (ch !== ' ' && D.pos % 2 === 0) A.sfx.blip(PITCH[D.who] || 500);
    }
    $('dtext').textContent = D.text.slice(0, D.pos);
    if (D.pos >= D.text.length) { D.typing = false; $('dnext').style.visibility = 'visible'; }
  }
  function dialogAdvance() {
    if (!D.active) return;
    if (D.typing) { D.pos = D.text.length; $('dtext').textContent = D.text; D.typing = false; $('dnext').style.visibility = 'visible'; return; }
    D.i++;
    if (D.i >= D.q.length) {
      D.active = false; $('dialog').classList.remove('show');
      const cb = D.cb; D.cb = null; if (cb) cb();
    } else showLine();
  }
  G.dialogActive = () => D.active;

  /* ------------------------------ TOAST / BANNER / HUD ------------------------------ */
  let toastT = 0;
  G.toast = function (msg, ms) {
    const el = $('toast'); el.textContent = msg; el.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), ms || 2200);
  };
  let bannerT = 0;
  G.banner = function (title, sub) {
    const el = $('banner'); el.innerHTML = '<b>' + title + '</b>' + (sub ? '<span>' + sub + '</span>' : '');
    el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
    clearTimeout(bannerT); bannerT = setTimeout(() => el.classList.remove('show'), 3200);
  };

  G.MISSIONS = [
    () => (G.state.flags.chloeHint ? 'Procure a chave da Fazer (a Chloe farejou algo na sala!)' : 'Encontre a chave da Fazer'),
    'Vá até a garagem e pegue a moto',
    'Saia de moto pela porta da garagem',
    () => 'Colete as 4 cervejinhas (' + G.state.beers.length + '/4)',
    'Siga até a cervejaria RT166',
    'Fale com o Rafa',
    'Encontre o ingresso do show do Luan Santana',
    'Entregue o ingresso ao Rafa',
    'Complete o desafio do casal',
    'Caminhe até o altar',
    'Aproveite o final feliz'
  ];
  G.setMission = function (i) {
    G.state.mission = i; G.hud.refresh(true); G.save();
  };
  const iconCache = {};
  function icon(name) {
    if (iconCache[name]) return iconCache[name];
    const cv = name === 'heart' ? S.heart('#e8648f') : S.item(name);
    return (iconCache[name] = cv.toDataURL());
  }
  G.hud = {
    refresh(pulse) {
      const st = G.state;
      const m = G.MISSIONS[st.mission];
      $('missionText').textContent = typeof m === 'function' ? m() : m;
      if (pulse) { const c = $('missionCard'); c.classList.remove('pulse'); void c.offsetWidth; c.classList.add('pulse'); }
      const items = [];
      if (st.hasKey && !st.riding && st.mission < 3) items.push(['key', '']);
      if (st.carrot && !st.flags.charlotteFed) items.push(['carrot', '']);
      if (st.mission >= 3 && st.mission <= 5 || st.beers.length) if (st.mission <= 5) items.push(['beer', st.beers.length + '/4']);
      if (st.hasTicket) items.push(['ticket', st.ticketGiven ? '✓' : '']);
      items.push(['heart', st.hearts.length + '/' + G.TOTAL_HEARTS]);
      $('inv').innerHTML = items.map((it) => '<span class="chip"><img src="' + icon(it[0]) + '" alt="">' + (it[1] ? '<b>' + it[1] + '</b>' : '') + '</span>').join('');
    },
    bump(sel) { const el = document.querySelector(sel); if (el) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); } }
  };

  G.giveHeart = function (id) {
    const st = G.state;
    if (st.hearts.includes(id)) return false;
    st.hearts.push(id);
    A.sfx.heart();
    G.heartBurst(player.x, player.y - 14, 8);
    G.toast('💗 Coração colecionável! (' + st.hearts.length + '/' + G.TOTAL_HEARTS + ')');
    G.hud.refresh(); G.hud.bump('#inv'); G.save();
    return true;
  };

  /* ------------------------------ TRANSIÇÃO ------------------------------ */
  let tr = null;
  G.transition = function (mid, o) {
    o = o || {};
    return new Promise((res) => {
      tr = { t: 0, phase: 'out', dur: o.dur || 0.5, color: o.color || '#0d0a16', mid, res, hold: o.hold === undefined ? 0.15 : o.hold, fade: !!o.fade };
    });
  };
  function updateTransition(dt) {
    if (!tr) return;
    tr.t += dt;
    if (tr.phase === 'out' && tr.t >= tr.dur) { tr.phase = 'hold'; tr.t = 0; try { tr.mid && tr.mid(); } catch (e) { console.error(e); } }
    else if (tr.phase === 'hold' && tr.t >= tr.hold) { tr.phase = 'in'; tr.t = 0; }
    else if (tr.phase === 'in' && tr.t >= tr.dur) { const r = tr.res; tr = null; r && r(); }
  }
  function drawTransition() {
    if (!tr) return;
    const w = canvas.width, h = canvas.height;
    ctx.fillStyle = tr.color;
    if (tr.fade) {
      const a = tr.phase === 'out' ? tr.t / tr.dur : tr.phase === 'hold' ? 1 : 1 - tr.t / tr.dur;
      ctx.globalAlpha = clamp(a, 0, 1); ctx.fillRect(0, 0, w, h); ctx.globalAlpha = 1; return;
    }
    const p = tr.phase === 'out' ? tr.t / tr.dur : tr.phase === 'hold' ? 1 : 1 - tr.t / tr.dur;
    const cx = clamp(player.x - cam.x, 0, w), cy = clamp(player.y - 10 - cam.y, 0, h);
    const maxR = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy)) + 8;
    const r = maxR * (1 - clamp(p, 0, 1));
    const cell = 8;
    for (let y = 0; y < h; y += cell) for (let x = 0; x < w; x += cell) {
      if (Math.hypot(x + cell / 2 - cx, y + cell / 2 - cy) > r) ctx.fillRect(x, y, cell, cell);
    }
  }

  /* ------------------------------ CENAS ------------------------------ */
  G.loadScene = function (name, spawn, opt) {
    const sc = G.Scenes[name];
    const def = sc.build();
    world = buildWorld(def);
    G.world = world;
    G.state.scene = name;
    const sp = (def.spawns && def.spawns[spawn || 'default']) || def.spawns.default;
    player.x = sp[0]; player.y = sp[1]; player.dir = sp[2] || 'down'; player.moving = false; player.auto = null; player.slow = 0;
    player.key = def.playerKey || 'her';
    if (opt && opt.restore) {
      const s = G.state;
      if (s.x && s.y && !blocked(s.x - 5, s.y - 5, 10, 5, player)) { player.x = s.x; player.y = s.y; player.dir = s.dir || 'down'; }
    }
    cam.target = player; snapCamera();
    A.play(def.music);
    G.hud.refresh();
    if (!(opt && opt.noBanner)) G.banner(def.title, def.sub);
    if (def.onEnter) def.onEnter(world, opt || {});
    G.save();
  };
  G.goto = function (name, spawn, o) {
    return G.transition(() => G.loadScene(name, spawn, o), o);
  };

  function snapCamera() {
    const t = cam.target || player;
    const c = camFor(t);
    cam.x = c[0]; cam.y = c[1];
  }
  function camFor(t) {
    const vw = G.view.w, vh = G.view.h;
    let x = t.x - vw / 2, y = t.y - 10 - vh / 2;
    x = world.px <= vw ? -(vw - world.px) / 2 : clamp(x, 0, world.px - vw);
    y = world.py <= vh ? -(vh - world.py) / 2 : clamp(y, 0, world.py - vh);
    return [x, y];
  }
  G.setCamTarget = (t) => { cam.target = t || player; };

  /* ------------------------------ ENTRADA ------------------------------ */
  const KM = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
  const keysDown = {}; const touch = { up: false, down: false, left: false, right: false };
  function syncInput() {
    const i = G.input;
    i.up = !!(keysDown.up || touch.up); i.down = !!(keysDown.down || touch.down); i.left = !!(keysDown.left || touch.left); i.right = !!(keysDown.right || touch.right);
  }
  G.busy = () => D.active || tr || G.cutscene || G.overlayOpen || G.menuOpen || G.mode !== 'play';
  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    A.unlock();
    if (G.mode !== 'play') return;
    const k = KM[e.code];
    if (k) { keysDown[k] = true; syncInput(); e.preventDefault(); return; }
    if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE' || e.code === 'KeyZ') {
      e.preventDefault();
      if (e.repeat) return;
      G.pressAction();
    } else if (e.code === 'Escape' || e.code === 'KeyP' || e.code === 'KeyM') { e.preventDefault(); if (!e.repeat) G.toggleMenu(); }
  });
  window.addEventListener('keyup', (e) => { const k = KM[e.code]; if (k) { keysDown[k] = false; syncInput(); } });
  window.addEventListener('blur', () => { for (const k in keysDown) keysDown[k] = false; for (const k in touch) touch[k] = false; syncInput(); });

  G.pressAction = function () {
    if (G.mode !== 'play') return;
    if (D.active) { dialogAdvance(); return; }
    if (G.busy()) return;
    doInteract();
  };

  /* D-pad na tela */
  (function () {
    const pad = $('dpad'); if (!pad) return;
    const btns = { up: pad.querySelector('.up'), down: pad.querySelector('.down'), left: pad.querySelector('.left'), right: pad.querySelector('.right') };
    let activeId = null;
    function setFrom(e) {
      const r = pad.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const dx = (e.clientX - cx) / (r.width / 2), dy = (e.clientY - cy) / (r.height / 2);
      const dead = 0.22;
      touch.left = dx < -dead && Math.abs(dx) > Math.abs(dy) * 0.5; touch.right = dx > dead && Math.abs(dx) > Math.abs(dy) * 0.5;
      touch.up = dy < -dead && Math.abs(dy) > Math.abs(dx) * 0.5; touch.down = dy > dead && Math.abs(dy) > Math.abs(dx) * 0.5;
      for (const k in btns) btns[k].classList.toggle('on', touch[k]);
      syncInput();
    }
    function clear() { for (const k in touch) { touch[k] = false; btns[k] && btns[k].classList.remove('on'); } activeId = null; syncInput(); }
    pad.addEventListener('pointerdown', (e) => { e.preventDefault(); A.unlock(); activeId = e.pointerId; try { pad.setPointerCapture(e.pointerId); } catch (x) {} setFrom(e); });
    pad.addEventListener('pointermove', (e) => { if (e.pointerId === activeId) { e.preventDefault(); setFrom(e); } });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => pad.addEventListener(ev, clear));
    pad.addEventListener('contextmenu', (e) => e.preventDefault());
    const a = $('btnA');
    a.addEventListener('pointerdown', (e) => { e.preventDefault(); A.unlock(); a.classList.add('on'); G.pressAction(); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => a.addEventListener(ev, () => a.classList.remove('on')));
    a.addEventListener('contextmenu', (e) => e.preventDefault());
    $('dialog').addEventListener('pointerdown', (e) => { e.preventDefault(); dialogAdvance(); });
  })();

  /* ------------------------------ INTERAÇÃO ------------------------------ */
  let nearest = null;
  function findNearest() {
    const px = player.x, py = player.y - 3, reach = G.state.riding ? 18 : 14;
    let best = null, bd = 1e9;
    const test = (r, obj) => {
      const dx = Math.max(r[0] - px, 0, px - (r[0] + r[2])), dy = Math.max(r[1] - py, 0, py - (r[1] + r[3]));
      const d = Math.hypot(dx, dy);
      if (d < reach && d < bd) { bd = d; best = { obj, r }; }
    };
    for (const i of world.interacts) { if (i.ok && !i.ok()) continue; test([i.x, i.y, i.w, i.h], i); }
    for (const n of world.npcs) { if (!n.onInteract) continue; if (n.ok && !n.ok()) continue; test([n.x - 9, n.y - 14, 18, 14], n); }
    return best;
  }
  function doInteract() {
    if (!nearest) return;
    const o = nearest.obj, r = nearest.r;
    const cx = r[0] + r[2] / 2, cy = r[1] + r[3] / 2, dx = cx - player.x, dy = cy - (player.y - 3);
    player.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
    if (o.kind) { faceTo(o, player.x, player.y); o.onInteract(o); } else o.run();
  }

  /* ------------------------------ ATUALIZAÇÃO ------------------------------ */
  let stepT = 0;
  function updatePlayer(dt) {
    const st = G.state, inp = G.input;
    if (player.auto) { autoMove(player, dt); return; }
    if (G.busy()) { player.moving = false; return; }
    let dx = (inp.right ? 1 : 0) - (inp.left ? 1 : 0), dy = (inp.down ? 1 : 0) - (inp.up ? 1 : 0);
    player.moving = !!(dx || dy);
    if (!player.moving) return;
    const l = Math.hypot(dx, dy); dx /= l; dy /= l;
    let sp = st.riding ? 108 : 66;
    if (player.slow > 0) { sp *= 0.55; player.slow -= dt; }
    const bw = st.riding ? 14 : 10;
    const mx = dx * sp * dt, my = dy * sp * dt;
    if (!blocked(player.x + mx - bw / 2, player.y - 5, bw, 5, player)) player.x += mx;
    if (!blocked(player.x - bw / 2, player.y + my - 5, bw, 5, player)) player.y += my;
    if (dx && dy) { if (player.dir === 'left' || player.dir === 'right') player.dir = dx > 0 ? 'right' : 'left'; else player.dir = dy > 0 ? 'down' : 'up'; }
    else if (dx) player.dir = dx > 0 ? 'right' : 'left'; else player.dir = dy > 0 ? 'down' : 'up';
    player.walk += dt;
    stepT -= dt;
    if (stepT <= 0) { stepT = st.riding ? 0.18 : 0.26; if (!st.riding) A.sfx.step(); }
  }

  function updateWorld(dt) {
    world.t += dt;
    updatePlayer(dt);
    world.npcs.forEach((n) => updateNPC(n, dt));
    updateParticles(dt);
    if (world.def.update) world.def.update(dt, world);
    if (G.busy() && !player.auto) { nearest = null; }
    else if (!G.cutscene) {
      nearest = findNearest();
      /* triggers */
      const b = pbox();
      for (const t of world.triggers) {
        if (t.ok && !t.ok()) { t.inside = false; continue; }
        if (t.cool > 0) t.cool -= dt;
        const inside = ov(b, [t.x, t.y, t.w, t.h]);
        if (inside && !t.inside && t.cool <= 0) { t.inside = true; t.enter && t.enter(world); }
        else if (!inside) t.inside = false;
        if (inside && t.stay) t.stay(dt, world);
      }
      /* coletáveis */
      for (let i = world.pickups.length - 1; i >= 0; i--) {
        const p = world.pickups[i]; p.t += dt;
        if (p.ok && !p.ok()) continue;
        if (Math.hypot(player.x - p.x, (player.y - 4) - p.y) < (p.rad || 12)) { world.pickups.splice(i, 1); p.collect(p); }
      }
    }
    if (G.mode === 'play') {
      const c = camFor(cam.target || player);
      const k = 1 - Math.exp(-dt * (cam.target && cam.target !== player ? 3 : 14));
      cam.x += (c[0] - cam.x) * k; cam.y += (c[1] - cam.y) * k;
    }
  }

  /* ------------------------------ DESENHO ------------------------------ */
  function drawPickup(p, t) {
    const bob = Math.sin(p.t * 3) * 1.5;
    const x = Math.round(p.x), y = Math.round(p.y + bob);
    S.shadow(ctx, x, p.y + 7, 8);
    if (p.type === 'beer') { ctx.drawImage(S.item('beer'), x - 5, y - 8); S.sparkle(ctx, x + 6, y - 8, p.t + 1, '#fff6c0'); }
    else if (p.type === 'heart') { ctx.drawImage(S.heart('#e8648f', '#fff'), x - 3, y - 3); S.sparkle(ctx, x + 6, y - 5, p.t, '#ffd1e2'); S.sparkle(ctx, x - 6, y + 2, p.t + 0.5, '#fff'); }
    else if (p.type === 'ticket') { ctx.drawImage(S.item('ticket'), x - 8, y - 5); S.sparkle(ctx, x + 8, y - 6, p.t, '#fff6c0'); }
  }

  function draw() {
    const w = canvas.width, h = canvas.height;
    ctx.fillStyle = '#0d0a16'; ctx.fillRect(0, 0, w, h);
    if (!world) return;
    const cx = Math.round(cam.x), cy = Math.round(cam.y), t = world.t;
    ctx.save(); ctx.translate(-cx, -cy);
    ctx.drawImage(world.stat, 0, 0);
    for (const [x, y] of world.water) { const tx = x * TS, ty = y * TS; if (tx + TS < cx || tx > cx + w || ty + TS < cy || ty > cy + h) continue; ctx.drawImage(S.tile('W', x, y, world.def.theme, Math.floor(t * 1.5) % 2), tx, ty); }
    for (const p of world.below) if (p.P.dynamic && shown(p)) S.drawProp(ctx, p.n, p.x, p.y, t);
    if (world.def.drawBelow) world.def.drawBelow(ctx, t, world);
    const items = [];
    for (const p of world.sorted) if (shown(p)) items.push({ y: p.y + p.P.h + (p.sortOff || 0), d: () => S.drawProp(ctx, p.n, p.x, p.y, t) });
    for (const n of world.npcs) items.push({ y: n.y, d: () => drawNPC(n, t) });
    for (const p of world.pickups) if (!p.ok || p.ok()) items.push({ y: p.y + 4, d: () => drawPickup(p, t) });
    items.push({ y: player.y + 0.1, d: drawPlayer });
    items.sort((a, b) => a.y - b.y);
    for (const it of items) it.d();
    if (world.def.drawAbove) world.def.drawAbove(ctx, t, world);
    drawParticles();
    ctx.restore();
    drawLights(t);
    if (nearest && !G.busy()) {
      const r = nearest.r; ctx.save(); ctx.translate(-cx, -cy);
      const bx = Math.round(r[0] + r[2] / 2 - 6), by = Math.round(Math.min(r[1] - 14, player.y - 40) + Math.sin(t * 6) * 1.5);
      ctx.drawImage(S.bubble(), bx, by); ctx.restore();
    }
    drawFireworks();
    drawTransition();
  }

  function drawPlayer() {
    const st = G.state, x = Math.round(player.x), y = Math.round(player.y);
    if (st.riding) S.drawRider(ctx, player.key, player.dir, 0, x, y);
    else {
      S.shadow(ctx, x, y, 10);
      S.drawChar(ctx, player.key, player.dir, player.moving ? frame4(player.walk) : 0, x, y, 0);
    }
    if (player.linked) {
      const o = player.linked; ctx.fillStyle = '#f0c4a2';
      ctx.fillRect(Math.round((x + o.x) / 2) - 1, Math.round((y + o.y) / 2) - 9, 3, 2);
      ctx.drawImage(S.heart('#e8648f'), Math.round((x + o.x) / 2) - 3, Math.round((y + o.y) / 2) - 18 + Math.round(Math.sin(world.t * 4)));
    }
  }

  /* ------------------------------ LOOP ------------------------------ */
  let last = 0;
  function loop(ts) {
    const dt = Math.min(0.05, (ts - last) / 1000 || 0.016); last = ts;
    if (world && (G.mode === 'play' || G.mode === 'mini' || G.mode === 'title')) {
      updateTransition(dt);
      if (G.mode === 'play' || world.def.alwaysUpdate) { updateWorld(dt); updateDialog(dt); }
      updateFireworks(dt);
      draw();
    } else { updateTransition(dt); }
    requestAnimationFrame(loop);
  }

  /* ------------------------------ TAMANHO ------------------------------ */
  G.resize = function () {
    const st = $('stage'); if (!st) return;
    const cw = st.clientWidth, ch = st.clientHeight, dpr = window.devicePixelRatio || 1;
    let best = null;
    for (let s = 1; s <= 14; s++) {
      const vw = Math.floor((cw * dpr) / s), vh = Math.floor((ch * dpr) / s);
      if (vh < 150 || vw < 220 || vw > 560) continue;
      const score = Math.abs(vw - 330);
      if (!best || score < best.score) best = { s, vw, vh, score };
    }
    if (!best) best = { s: 1, vw: clamp(Math.floor(cw * dpr), 220, 560), vh: clamp(Math.floor(ch * dpr), 150, 600) };
    const vh = Math.min(best.vh, 460);
    G.view.w = best.vw; G.view.h = vh; G.view.s = best.s;
    canvas.width = best.vw; canvas.height = vh;
    canvas.style.width = (best.vw * best.s) / dpr + 'px'; canvas.style.height = (vh * best.s) / dpr + 'px';
    ctx.imageSmoothingEnabled = false;
    if (world) snapCamera();
  };
  window.addEventListener('resize', () => { G.resize(); });
  window.addEventListener('orientationchange', () => setTimeout(G.resize, 200));

  /* ------------------------------ MENU ------------------------------ */
  G.menuOpen = false;
  G.toggleMenu = function (force) {
    if (G.mode !== 'play') return;
    if (D.active || tr || G.cutscene || G.overlayOpen) return;
    const open = force === undefined ? !G.menuOpen : force;
    G.menuOpen = open;
    $('menu').classList.toggle('show', open);
    if (open) renderMenu();
  };
  function renderMenu() {
    const st = G.state;
    const done = st.mission;
    $('mList').innerHTML = G.MISSIONS.slice(0, 10).map((m, i) => {
      const txt = typeof m === 'function' ? m() : m;
      return '<li class="' + (i < done ? 'done' : i === done ? 'cur' : 'todo') + '"><i>' + (i < done ? '✔' : i === done ? '➤' : '·') + '</i>' + (i <= done ? txt : '???') + '</li>';
    }).join('');
    const it = [];
    if (st.hasKey) it.push(['key', 'Chave da Fazer']);
    if (st.carrot && !st.flags.charlotteFed) it.push(['carrot', 'Cenoura']);
    if (st.beers.length) it.push(['beer', 'Cervejinhas ' + st.beers.length + '/4']);
    if (st.hasTicket) it.push(['ticket', 'Ingresso do show']);
    it.push(['heart', 'Corações ' + st.hearts.length + '/' + G.TOTAL_HEARTS]);
    $('mItems').innerHTML = it.map((x) => '<span class="chip big"><img src="' + icon(x[0]) + '" alt="">' + x[1] + '</span>').join('');
    $('mSound').textContent = A.muted ? '🔇 Som: desligado' : '🔊 Som: ligado';
  }
  $('mClose').addEventListener('click', () => G.toggleMenu(false));
  $('btnMenu').addEventListener('click', () => { A.unlock(); G.toggleMenu(); });
  $('mSound').addEventListener('click', () => { A.setMuted(!A.muted); renderMenu(); syncMute(); });
  $('btnMute').addEventListener('click', () => { A.unlock(); A.setMuted(!A.muted); syncMute(); });
  function syncMute() { $('btnMute').textContent = A.muted ? '🔇' : '🔊'; }
  syncMute();
  $('mReset').addEventListener('click', () => {
    if (!$('mReset').dataset.sure) { $('mReset').dataset.sure = '1'; $('mReset').textContent = 'Tem certeza? Toque de novo'; setTimeout(() => { delete $('mReset').dataset.sure; $('mReset').textContent = '↺ Recomeçar aventura'; }, 3000); return; }
    G.clearSave(); location.reload();
  });

  /* ------------------------------ BOOT ------------------------------ */
  G.Sprites.buildSpecs();
  G.resize();
  requestAnimationFrame(loop);
  G.engineReady = true;
})();
