/* ==========================================================================
   FASE FINAL — O CASAMENTO NO JARDIM
   Cena roteirizada: aproximação, mãos dadas, votos, flores, fogos e mensagem final.
   ========================================================================== */
(function () {
  const G = window.G, A = G.Audio, $ = G.$;
  const say = (l, cb) => G.say(l, cb);
  G.nightK = 0; let nightTarget = 0;

  /* ---------- mensagem final (DOM) ---------- */
  G.Final = {
    show() {
      const C = G.CONFIG, st = G.state;
      st.ended = true; G.setMission(10); G.save();
      $('final').classList.add('show');
      const msg = $('finalMsg'); msg.textContent = '';
      $('finalSig').style.opacity = 0; $('finalSig').textContent = C.finalSignature + '  ' + C.finalFrom;
      $('finalBtns').style.opacity = 0; $('finalStats').style.opacity = 0;
      const all = st.hearts.length >= G.TOTAL_HEARTS;
      const gift = $('finalGift'), GC = C.gift || {}; gift.innerHTML = ''; gift.classList.remove('show'); gift.style.opacity = 0;
      if (all) {
        if (GC.playlistUrl) { const a = document.createElement('a'); a.href = GC.playlistUrl; a.target = '_blank'; a.rel = 'noopener'; a.innerHTML = GC.playlistTitle + '<small>' + GC.playlistSub + '</small>'; gift.appendChild(a); }
        const v = document.createElement('div'); v.className = 'vale'; v.innerHTML = GC.voucherTitle + '<small>' + GC.voucherSub + '</small>'; gift.appendChild(v);
        gift.classList.add('show');
      }
      $('finalStats').textContent = '💗 Corações colecionados: ' + st.hearts.length + '/' + G.TOTAL_HEARTS + (all ? '\n' + C.finalBonus : '');
      G.mode = 'play'; G.menuOpen = false;
      return new Promise((res) => {
        let i = 0; const text = C.finalMessage;
        const tick = () => {
          i++; msg.textContent = text.slice(0, i);
          if (i < text.length) setTimeout(tick, 55);
          else { setTimeout(() => { $('finalSig').style.opacity = 1; A.sfx.heart(); }, 700); setTimeout(() => { $('finalStats').style.opacity = 1; $('finalGift').style.opacity = 1; $('finalBtns').style.opacity = 1; }, 1700); }
        };
        setTimeout(tick, 900);
        $('finalStay').onclick = () => { $('final').classList.remove('show'); $('btnMsg').style.display = 'flex'; G.cutscene = false; G.setCamTarget(G.player); res(); };
        $('finalAgain').onclick = () => { G.clearSave(); location.reload(); };
      });
    }
  };
  $('btnMsg').addEventListener('click', () => { $('btnMsg').style.display = 'none'; $('final').classList.add('show'); $('finalMsg').textContent = G.CONFIG.finalMessage; $('finalSig').style.opacity = 1; $('finalStats').style.opacity = 1; $('finalGift').style.opacity = 1; $('finalBtns').style.opacity = 1; G.cutscene = true; });

  /* ---------- cenário ---------- */
  G.Scenes.wedding = {
    build() {
      const st = G.state, T = G.TEXT, hash = G.hash;
      const W = 30, H = 20;
      const g = G.Grid(W, H, 'Z');
      g.fill('Y', 14, 5, 2, 15); g.fill('Y', 11, 2, 8, 3);

      const props = [], colliders = [];
      const P = (n, x, y, extra) => { const o = Object.assign({ n, x, y }, extra || {}); props.push(o); return o; };

      for (let i = 0; i < 36; i++) P('petals', Math.floor(hash(i, 1, 5) * 440), 60 + Math.floor(hash(i, 2, 5) * 240));
      /* árvores ao redor */
      for (let x = -6; x < 490; x += 26) { P(hash(x, 1, 1) > 0.5 ? 'tree' : 'pine', x, -20 + Math.floor(hash(x, 2, 1) * 12)); }
      for (let y = 40; y < 300; y += 30) { P(hash(y, 3, 1) > 0.5 ? 'tree' : 'pine', -14, y); P(hash(y, 4, 1) > 0.5 ? 'tree' : 'pine', 462, y); }
      for (let x = -6; x < 490; x += 28) { if (x > 190 && x < 290) continue; P(hash(x, 5, 1) > 0.4 ? 'tree' : 'bush', x, 296 + Math.floor(hash(x, 6, 1) * 8)); }
      P('arch', 208, 28); P('altar', 225, 100);
      P('flowerbed', 172, 92); P('flowerbed', 284, 92); P('flowerbed', 150, 60); P('flowerbed', 306, 60);
      P('bush', 178, 40); P('bush', 292, 40); P('bush', 160, 78); P('bush', 304, 78);
      [[168, 190], [190, 190], [168, 218], [190, 218], [168, 246], [190, 246]].forEach(([x, y]) => P('whitechair', x, y));
      [[278, 190], [300, 190], [278, 218], [300, 218], [278, 246], [300, 246]].forEach(([x, y]) => P('whitechair', x, y));
      [138, 178, 218, 258, 288].forEach((y) => { P('lantern', 214, y - 8); P('lantern', 262, y - 8); });
      P('lantern', 120, 120); P('lantern', 350, 120);
      colliders.push([0, 0, 480, 20]);

      const npcs = [
        { id: 'rafa', kind: 'person', sprite: 'youWed', x: 240, y: 96, dir: 'down', solid: false, flip: 0 },
        { id: 'chloe', kind: 'dog', bow: true, x: 206, y: 168, dir: 'right', state: 'idle', wait: 99, solid: false, onInteract(n) { A.sfx.bark(); n.petted = 2; G.heartBurst(n.x, n.y - 10, 5); say([['chloe', 'AU AU! Eu sou a madrinha oficial!']]); } },
        { id: 'charlotte', kind: 'rabbit', crown: true, x: 272, y: 168, dir: 'left', state: 'idle', wait: 99, solid: false, onInteract(n) { say([['narrator', '*Charlotte, com uma coroa de flores, assente com a maior seriedade do mundo.*']]); } },
        { id: 'g1', kind: 'person', sprite: 'ari', x: 177, y: 188, dir: 'right', dance: true, solid: false },
        { id: 'g2', kind: 'person', sprite: 'tay', x: 309, y: 188, dir: 'left', dance: true, solid: false, sparkle: '#fff6c0' },
        { id: 'g3', kind: 'person', sprite: 'fan0', x: 150, y: 214, dir: 'right', dance: true, solid: false }, { id: 'g4', kind: 'person', sprite: 'fan2', x: 330, y: 214, dir: 'left', dance: true, solid: false },
        { id: 'g5', kind: 'person', sprite: 'fan1', x: 150, y: 244, dir: 'right', dance: true, solid: false }, { id: 'g6', kind: 'person', sprite: 'fan4', x: 330, y: 244, dir: 'left', dance: true, solid: false }
      ];

      const lights = [];
      props.filter((p) => p.n === 'lantern').forEach((p) => lights.push({ x: p.x + 5, y: p.y + 10, r: 40, c: 'rgba(255,214,140,0.20)', a: 0.8, flick: 0.05 }));
      lights.push({ x: 240, y: 70, r: 80, c: 'rgba(255,200,230,0.28)', a: 0.6 });

      let petalT = 0;
      const triggers = [{
        x: 120, y: 150, w: 240, h: 40, ok: () => !st.flags.weddingStarted && !st.ended,
        enter() { ceremony(); }
      }];

      return {
        id: 'wedding', title: 'Jardim do Para Sempre', sub: 'O dia mais bonito 💍', w: W, h: H, theme: 'garden', music: 'wedding', alwaysUpdate: true,
        grid: g.rows(), props, colliders, npcs, triggers, interacts: [], pickups: [], lights,
        playerKey: 'herWed',
        spawns: { default: [240, 292, 'up'] },
        ambient: () => { const k = G.nightK; return 'rgba(' + Math.round(255 - 245 * k) + ',' + Math.round(150 - 120 * k) + ',' + Math.round(110 - 40 * k) + ',' + (0.10 + 0.42 * k).toFixed(3) + ')'; },
        update(dt, w) {
          G.nightK += (nightTarget - G.nightK) * Math.min(1, dt * 0.5);
          petalT -= dt;
          if (petalT <= 0) { petalT = 0.18; G.spawn('petal', Math.random() * 480, -4, { vx: 6, vy: 14, ay: 0, life: 14, cols: ['#f4a9c9', '#fff', '#ffd1e2'], sz: 2 }); }
        },
        onEnter(w, o) {
          nightTarget = 0; G.nightK = 0;
          const rafa = G.findNPC('rafa');
          if (st.ended) {
            G.player.x = 232; G.player.y = 138; G.player.dir = 'right'; rafa.x = 250; rafa.y = 132; rafa.dir = 'left'; G.player.linked = rafa;
            G.nightK = nightTarget = 1; G.fireworks.on = true; G.cutscene = true; G.setCamTarget({ x: 240, y: 130 });
            setTimeout(() => G.Final.show(), 800);
            return;
          }
          setTimeout(() => say(T.weddingArrive).then(() => { G.toast('Caminhe até o altar 💍'); }), 1400);
        }
      };

      /* ---- cerimônia ---- */
      async function ceremony() {
        st.flags.weddingStarted = true; G.cutscene = true;
        const p = G.player, rafa = G.findNPC('rafa'), chloe = G.findNPC('chloe'), char = G.findNPC('charlotte');
        p.moving = false; G.setCamTarget({ x: 240, y: 140 });
        await Promise.all([G.walkTo(p, 232, 144, 42), G.walkTo(rafa, 250, 138, 36)]);
        p.dir = 'right'; rafa.dir = 'left'; p.moving = false;
        await G.wait(500);
        p.linked = rafa; A.sfx.heart(); G.heartBurst(241, 118, 10); G.sparkBurst(241, 120, 18, ['#fff', '#ffd1e2', '#ffe28a']);
        await G.wait(1200);
        await say(T.weddingVows);
        /* beijo / abraço */
        A.sfx.win(); A.sfx.bark();
        for (let i = 0; i < 4; i++) { G.heartBurst(241, 112, 6); G.spawn('petal', 241, 100, { n: 10, speed: 40, up: 30, ay: 22, life: 3, cols: ['#f4a9c9', '#fff', '#ffe28a', '#ffd1e2'], sz: 2 }); await G.wait(350); }
        chloe.petted = 4; char.hop = 0;
        await G.wait(900);
        /* anoitece e começam os fogos */
        nightTarget = 1; G.fireworks.on = true; A.play('wedding');
        G.setCamTarget({ x: 240, y: 126 });
        await G.wait(9000);
        await G.Final.show();
      }
    }
  };
})();
