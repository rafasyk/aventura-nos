/* ==========================================================================
   FASE 2 — O CAMINHO ATÉ A CERVEJARIA  (de moto, 4 cervejinhas, obstáculos, capivaras)
   ========================================================================== */
(function () {
  const G = window.G, A = G.Audio;
  const say = (l, cb) => G.say(l, cb);
  const ov = (a, b) => a[0] < b[0] + b[2] && a[0] + a[2] > b[0] && a[1] < b[1] + b[3] && a[1] + a[3] > b[1];

  G.Scenes.road = {
    build() {
      const st = G.state, T = G.TEXT, hash = G.hash;
      const W = 80, H = 22;
      const g = G.Grid(W, H, 'G');
      g.fill('S', 0, 5, W, 1); g.fill('S', 0, 13, W, 1);
      g.fill('R', 0, 6, W, 7); g.fill('L', 0, 9, W, 1);
      g.fill('W', 34, 16, 10, 4);
      g.fill('D', 58, 14, 2, 4);

      const props = [], colliders = [];
      const P = (n, x, y, extra) => { const o = Object.assign({ n, x, y }, extra || {}); props.push(o); return o; };

      /* áreas reservadas (sem árvores) */
      const ex = [
        [0, 0, 175, 96], [364, 20, 70, 62], [425, 28, 70, 50], [660, 10, 90, 56], [1080, 0, 200, 100], [1090, 224, 40, 130],
        [520, 232, 215, 100], [180, 244, 90, 50], [940, 228, 130, 90], [1000, 262, 80, 56], [1140, 290, 140, 62], [770, 280, 70, 60], [890, 224, 110, 70]
      ];
      const free = (x, y, w, h) => !ex.some((r) => ov([x, y, w, h], r));

      /* decoração inicial: casa e garagem */
      P('house_ext', 14, 18); P('garage_ext', 98, 32);
      P('flowerbed', 20, 80); P('flowerbed', 60, 82);
      P('sign', 184, 64); P('lamp', 158, 48);

      /* florestinha: topo e fundo da estrada */
      for (let x = 6; x < 1100; x += 34) {
        const h1 = hash(x, 1, 3), y = 2 + Math.floor(h1 * 26);
        if (free(x - 6, y, 46, 50)) P(h1 > 0.72 ? 'pine' : 'tree', x, y);
      }
      for (let x = 10; x < 1090; x += 40) {
        const h1 = hash(x, 2, 5), y = 236 + Math.floor(h1 * 62);
        if (free(x - 6, y, 46, 50)) P(h1 > 0.7 ? 'pine' : 'tree', x, y);
        const h2 = hash(x, 3, 9);
        if (h2 > 0.55 && free(x + 10, 228 + Math.floor(h2 * 100), 26, 20)) P('bush', x + 10, 228 + Math.floor(h2 * 100));
      }
      for (let x = 1135; x < 1280; x += 40) { const y = 236 + Math.floor(hash(x, 4, 5) * 40); if (x < 1140 || x > 1170) P('tree', x, y); }
      for (let x = 20; x < 1090; x += 56) { const y = 62 + Math.floor(hash(x, 8, 2) * 8); if (free(x, y - 20, 20, 30) && hash(x, 9, 1) > 0.55) P('bush', x, y - 4); }

      /* pontos de interesse */
      P('busstop', 378, 42); P('fence', 420, 62); P('fence', 436, 62); P('fence', 452, 62);
      P('haybale', 790, 292); P('haybale', 810, 298); P('haybale', 800, 280);
      P('brokencar', 962, 256);
      P('lamp', 330, 196); P('lamp', 640, 54); P('lamp', 880, 196); P('lamp', 1060, 54);
      P('flowerbed', 722, 70); P('flowerbed', 748, 72);
      P('pond_lily', 560, 270); P('pond_lily', 620, 292); P('pond_lily', 660, 268);
      P('sign', 520, 64); P('sign', 780, 218); P('sign', 1044, 64);
      P('rock', 420, 214); P('rock', 586, 84); P('rock', 984, 84); P('rock', 698, 224); P('rock', 730, 54); P('rock', 744, 60);
      /* cones e poças */
      [[340, 106], [340, 176], [530, 148], [530, 196], [846, 108], [846, 140], [846, 188], [1010, 150]].forEach(([x, y]) => P('cone', x, y));
      const puddles = [[240, 120], [480, 172], [760, 124], [912, 182], [1030, 112]];
      puddles.forEach(([x, y]) => P('puddle', x, y));

      /* cancela e cerca viva */
      const barrier = P('vpole', 1112, 80, { show: () => st.beers.length < 4 });
      for (let y = 0; y < 80; y += 14) P('bush', 1108, y);
      for (let y = 226; y < 352; y += 14) P('bush', 1108, y);
      colliders.push([1106, 0, 16, 80], [1106, 224, 16, 128]);
      P('pub_ext', 1150, 12);
      P('barrel', 1136, 70); P('crate', 1262, 70);

      /* interações */
      const interacts = [];
      const hitRect = (p) => { const PP = G.Sprites.props[p.n]; const h = Array.isArray(PP.hit[0]) ? PP.hit[0] : PP.hit; return [p.x + h[0], p.y + h[1], h[2], h[3]]; };
      const I = (p, run) => { const r = hitRect(p); interacts.push({ x: r[0], y: r[1], w: r[2], h: r[3], run }); };
      const signs = props.filter((p) => p.n === 'sign');
      signs.forEach((p, i) => I(p, () => say(T.signs[i % T.signs.length])));
      I(props.find((p) => p.n === 'brokencar'), () => say(T.car));
      I(props.find((p) => p.n === 'busstop'), () => say(T.busstop));
      I(props.find((p) => p.n === 'garage_ext'), () => say(T.garageExt));
      I(props.find((p) => p.n === 'house_ext'), () => say(T.houseExt));
      I(props.find((p) => p.n === 'pub_ext'), () => say(T.pubExt));

      /* coletáveis */
      const pickups = [];
      [[236, 160], [452, 128], [722, 176], [1040, 184]].forEach(([x, y], i) => {
        const id = 'beer' + (i + 1);
        pickups.push({
          id, type: 'beer', x, y, gone: () => st.beers.includes(id),
          collect() {
            st.beers.push(id); A.sfx.collect(); G.sparkBurst(x, y - 4, 14, ['#ffd45e', '#fff6c0', '#f2c94c']);
            G.spawn('heart', x, y - 6, { n: 3, speed: 16, up: 20, ay: -4, life: 0.9, cols: ['#ffd45e', '#fff6c0'] });
            G.toast('🍺 Cervejinha coletada! (' + st.beers.length + '/4)'); G.hud.refresh(true); G.hud.bump('#inv');
            if (st.beers.length === 4) {
              G.setMission(4); A.sfx.win();
              setTimeout(() => say(T.beersDone, () => { G.sparkBurst(1117, 150, 30); G.toast('🚧 A cancela abriu!'); A.sfx.door(); }), 400);
            } else G.save();
          }
        });
      });
      [[704, 38, 'h_road1'], [1196, 322, 'h_road2']].forEach(([x, y, id]) => pickups.push({ id, type: 'heart', x, y, gone: () => st.hearts.includes(id), collect() { G.giveHeart(id); } }));

      /* capivaras */
      const npcs = [];
      [[404, 98, 204, 22], [610, 202, 100, 18], [880, 100, 204, 26], [1010, 204, 98, 20]].forEach(([x, y1, y2, sp], i) => {
        npcs.push({
          id: 'capy' + i, kind: 'capy', x, y: i % 2 ? y2 : y1 + 6, y1, y2, speed: sp, goingDown: i % 2 === 0, dir: 'down', solid: false,
          onInteract() { say(T.capy[i % T.capy.length]); }
        });
      });

      /* triggers: poças, cancela, porta da cervejaria */
      const triggers = [];
      puddles.forEach(([x, y]) => {
        triggers.push({ x: x + 3, y: y + 2, w: 20, h: 8, stay() { G.player.slow = 0.25; this.sp = (this.sp || 0) - 1; if (this.sp <= 0) { this.sp = 8; A.sfx.splash(); G.spawn('spark', G.player.x, G.player.y - 2, { n: 4, speed: 28, up: 24, ay: 80, life: 0.5, cols: ['#a7dcf7', '#fff'] }); } } });
      });
      triggers.push({
        x: 1086, y: 80, w: 22, h: 144, ok: () => st.beers.length < 4,
        enter() { this.cool = 5; say(T.barrier(st.beers.length)); }
      });
      triggers.push({
        x: 1190, y: 90, w: 30, h: 12, ok: () => st.beers.length >= 4,
        enter() {
          st.riding = false; G.setMission(5); A.sfx.door();
          G.goto('pub', 'door');
        }
      });

      let bumpCd = 0;
      return {
        id: 'road', title: 'Estrada para Itapetininga', sub: 'Quatro cervejinhas espalhadas pelo caminho 🍺', w: W, h: H, theme: 'road', music: 'road',
        grid: g.rows(), props, colliders, npcs, interacts, triggers, pickups,
        spawns: { default: [126, 106, 'right'], start: [126, 106, 'right'] },
        ambient: 'rgba(255,160,90,0.10)',
        lights: [],
        update(dt, world) {
          bumpCd -= dt;
          if (bumpCd > 0 || G.busy()) return;
          const b = [G.player.x - 8, G.player.y - 8, 16, 10];
          for (const n of world.npcs) {
            if (!n.id.startsWith('capy')) continue;
            if (ov(b, [n.x - 9, n.y - 9, 18, 10])) {
              bumpCd = 1.2; A.sfx.bump();
              const dir = G.player.y < n.y ? -1 : 1;
              for (let k = 0; k < 6; k++) if (!G.blocked(G.player.x - 7, G.player.y + dir * 4 - 5, 14, 5, G.player)) G.player.y += dir * 4;
              n.pause = 1.5; G.toast(T.capyBump);
              G.sparkBurst(n.x, n.y - 6, 6, ['#d9a574', '#fff']);
              break;
            }
          }
        },
        onEnter() {
          st.riding = true;
          if (!st.flags.roadIntro) {
            st.flags.roadIntro = true; G.setMission(3);
            setTimeout(() => say(T.roadStart), 450);
          } else if (st.beers.length >= 4) G.setMission(4);
        }
      };
    }
  };
})();
