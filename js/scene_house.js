/* ==========================================================================
   FASE 1 — A CASA  (quarto, sala, cozinha, cantinho da Chloe e da Charlotte, garagem)
   ========================================================================== */
(function () {
  const G = window.G, A = G.Audio;
  const T = () => G.TEXT, say = (l, cb) => G.say(l, cb);

  G.Scenes.house = {
    build() {
      const st = G.state, T = G.TEXT;
      const g = G.Grid(32, 21, '#');
      g.fill('b', 1, 2, 10, 8); g.fill('f', 12, 2, 11, 8); g.fill('k', 24, 2, 7, 8);
      g.fill('h', 11, 6, 1, 3); g.fill('h', 23, 6, 1, 3);
      g.fill('h', 4, 10, 3, 1); g.fill('h', 16, 10, 3, 1);
      g.fill('p', 1, 11, 10, 8); g.fill('g', 12, 11, 19, 8); g.fill('h', 11, 14, 1, 3);
      g.fill('E', 20, 19, 8, 1);

      const props = [];
      const P = (n, x, y, extra) => { const o = Object.assign({ n, x, y }, extra || {}); props.push(o); return o; };

      /* pisos e tapetes (camada de chão) */
      P('penfloor', 76, 184); P('rug', 64, 96); P('rug2', 236, 80); P('dogbed', 24, 262); P('bowls', 62, 290); P('ball', 100, 236); P('mat', 140, 282);
      P('helmet', 340, 236);
      /* quarto */
      P('window', 36, 16); P('window', 88, 16); P('poster', 122, 16); P('photo', 154, 18);
      P('bed', 20, 32); P('nightstand', 72, 36); P('desk', 104, 30); P('chair', 112, 58); P('bookshelf', 142, 22);
      P('wardrobe', 24, 126); P('plant', 150, 128);
      /* sala */
      P('window', 206, 16); P('window', 316, 16); P('photo', 290, 18);
      P('coat', 196, 36); P('tv', 240, 22); P('coffeetable', 244, 92); P('sofa', 232, 120); P('plant', 344, 40);
      /* cozinha */
      P('window', 420, 16); P('window', 480, 16);
      P('fridge', 388, 22); P('counter', 410, 26); P('stove', 442, 26); P('ktable', 420, 100); P('chair', 402, 104); P('chair', 458, 104);
      /* cantinho dos pets */
      P('pawsign', 40, 161); P('window', 130, 160); P('plant', 22, 180); P('penback', 76, 184, { sortOff: -62 }); P('penfront', 76, 184); 
      /* garagem */
      P('toolbench', 200, 172); P('tools', 246, 159); P('tires', 474, 178); P('crate', 454, 184);
      P('moto', 332, 250, { show: () => !st.riding });

      const hitRect = (p) => { const P = G.Sprites.props[p.n]; const h = Array.isArray(P.hit[0]) ? P.hit[0] : P.hit; return [p.x + h[0], p.y + h[1], h[2], h[3]]; };
      const byName = (n, i) => props.filter((p) => p.n === n)[i || 0];
      const interacts = [];
      const I = (p, run, ok) => { const r = hitRect(p); interacts.push({ x: r[0], y: r[1], w: r[2], h: r[3], run, ok }); };
      const IR = (x, y, w, h, run, ok) => interacts.push({ x, y, w, h, run, ok });
      const flag = (k) => !!st.flags[k];

      /* quarto */
      I(byName('bed'), () => {
        if (G.giveHeart && !st.hearts.includes('h_bed')) { say(T.bed1, () => G.giveHeart('h_bed')); }
        else say(T.bed2);
      });
      I(byName('nightstand'), () => say(T.nightstand, () => say(T.note2)));
      I(byName('desk'), () => say(T.desk));
      I(byName('bookshelf'), () => say(T.bookshelf));
      I(byName('wardrobe'), () => say(T.wardrobe));
      I(byName('plant', 0), () => say(T.plant));
      /* sala */
      I(byName('tv'), () => say(T.tv));
      I(byName('sofa'), () => say(T.sofa));
      IR(290, 24, 12, 10, () => say(T.photo));
      I(byName('coat'), () => {
        if (!st.hasKey) {
          say(T.coat, () => {
            st.hasKey = true; A.sfx.key(); G.heartBurst(player().x, player().y - 12, 4); G.sparkBurst(player().x, player().y - 14, 14);
            G.toast('🔑 Você achou a chave da Fazer!'); G.setMission(1);
          });
        } else say(T.coat2);
      });
      /* cozinha */
      I(byName('fridge'), () => {
        if (!st.carrot && !flag('charlotteFed')) { say(T.fridge, () => { st.carrot = true; A.sfx.collect(); G.toast('🥕 Uma cenoura gigante! Leve para a Charlotte.'); G.hud.refresh(); G.save(); }); }
        else say(T.fridge2);
      });
      I(byName('counter'), () => say(T.sink));
      I(byName('stove'), () => say(T.stove));
      /* garagem */
      I(byName('toolbench'), () => say(T.tools));
      IR(338, 236, 20, 14, () => say(T.helmet));
      I(byName('moto'), () => {
        if (!st.hasKey) { say(T.noKeyMoto); return; }
        say(T.motoGo, () => {
          st.riding = true; A.sfx.engine(); G.setMission(2); G.save(); G.toast('🏍️ Fazer 150 ligada! Saia pela porta da garagem.');
        });
      }, () => !st.riding);

      const player = () => G.player;
      const triggers = [{
        x: 320, y: 296, w: 128, h: 8,
        enter() {
          if (!st.riding) { if (this.msgCool > 0) return; G.toast('🏍️ Não vou a pé até Itapetininga! Preciso da moto.'); this.msgCool = 1; this.cool = 2.5; return; }
          G.goto('road', 'start').then(() => {});
        }
      }];

      const npcs = [
        {
          id: 'chloe', kind: 'dog', x: 60, y: 252, dir: 'right', region: [24, 204, 70, 296], ok: () => true,
          onInteract(n) {
            n.petted = 3; A.sfx.bark(); G.heartBurst(n.x, n.y - 10, 6);
            if (!st.flags.chloeHint) {
              st.flags.chloeHint = true; G.hud.refresh(true); G.save();
              say(T.chloe1).then(() => { G.heartBurst(n.x, n.y - 12, 8); A.sfx.bark(); return say(T.chloe1b); });
            } else {
              const r = T.chloeRandom; say(r[Math.floor(Math.random() * r.length)]);
            }
          }
        },
        {
          id: 'charlotte', kind: 'rabbit', x: 118, y: 224, dir: 'left', region: [88, 196, 150, 240],
          onInteract(n) {
            if (st.carrot && !st.flags.charlotteFed) {
              say(T.charlotteFeed, () => {
                st.carrot = false; st.flags.charlotteFed = true; n.eating = 3; A.sfx.collect(); G.heartBurst(n.x, n.y - 12, 8);
                G.giveHeart('h_charlotte'); G.hud.refresh(); G.save();
              });
            } else if (!st.flags.charlotteMet) {
              st.flags.charlotteMet = true; say(T.charlotte1);
            } else { const r = T.charlotteRandom; say(r[Math.floor(Math.random() * r.length)]); }
          }
        }
      ];

      const pickups = [{
        id: 'h_garage', type: 'heart', x: 484, y: 292, gone: () => st.hearts.includes('h_garage'),
        collect() { G.giveHeart('h_garage'); }
      }];

      return {
        id: 'house', title: 'Casa da Aventura', sub: 'Onde tudo começa 💗', w: 32, h: 21, theme: 'house', music: 'house',
        grid: g.rows(), props, npcs, interacts, triggers, pickups,
        spawns: { default: [92, 118, 'down'], garage: [350, 292, 'up'] },
        ambient: 'rgba(60,25,60,0.10)',
        lights: [
          { x: 100, y: 70, r: 60, c: 'rgba(255,200,140,0.20)', a: 0.5 }, { x: 290, y: 90, r: 70, c: 'rgba(255,205,150,0.20)', a: 0.5 },
          { x: 440, y: 90, r: 60, c: 'rgba(255,215,160,0.18)', a: 0.5 }, { x: 110, y: 250, r: 70, c: 'rgba(255,215,170,0.18)', a: 0.5 }, { x: 350, y: 240, r: 80, c: 'rgba(255,230,190,0.16)', a: 0.5 }
        ],
        onEnter(w, o) {
          if (!st.flags.intro) {
            st.flags.intro = true;
            setTimeout(() => say(T.intro), 350);
          }
        }
      };
    }
  };
})();
