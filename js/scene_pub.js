/* ==========================================================================
   FASE 3 — CERVEJARIA RT166 (Itapetininga/SP)  +  FASE 5 (desafio do casal e ida ao casamento)
   ========================================================================== */
(function () {
  const G = window.G, A = G.Audio;
  const say = (l, cb) => G.say(l, cb);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  G.goToWedding = function () {
    const st = G.state;
    G.setMission(9);
    A.sfx.win();
    return G.goto('wedding', 'default', { fade: true, color: '#fffaf0', dur: 1.1, hold: 0.5 });
  };

  G.Scenes.pub = {
    build() {
      const st = G.state, T = G.TEXT;
      const g = G.Grid(24, 16, '#');
      g.fill('P', 1, 2, 22, 12);

      const props = [], interacts = [];
      const P = (n, x, y, extra) => { const o = Object.assign({ n, x, y }, extra || {}); props.push(o); return o; };
      const hitRect = (p) => { const PP = G.Sprites.props[p.n]; const h = Array.isArray(PP.hit[0]) ? PP.hit[0] : PP.hit; return [p.x + h[0], p.y + h[1], h[2], h[3]]; };
      const I = (p, run) => { const r = hitRect(p); interacts.push({ x: r[0], y: r[1], w: r[2], h: r[3], run }); };
      const IR = (x, y, w, h, run) => interacts.push({ x, y, w, h, run });

      /* chão */
      P('mat', 176, 204);
      /* parede norte */
      P('backbar', 24, 16); P('rt166', 160, 10); P('chalk', 224, 15); P('dart', 274, 17); P('showdoor', 304, 0);
      P('photo', 148, 20); P('photo', 366 - 10, 20);
      /* balcão */
      const bar = P('bar', 24, 44);
      [40, 70, 100].forEach((x) => P('stool', x, 78));
      /* mesas */
      const t1 = P('table', 56, 118); P('pubchair', 42, 122); P('pubchair', 88, 122);
      const t2 = P('table', 246, 110); P('pubchair', 232, 114); P('pubchair', 278, 114);
      const t3 = P('table', 296, 170); P('pubchair', 282, 174); P('pubchair', 328, 174);
      const tr = P('table_rafa', 150, 150); P('pubchair', 136, 154);
      /* cantos */
      const jb = P('jukebox', 344, 34);
      const bar1 = P('barrel', 20, 188); P('crate', 42, 196); P('plant', 346, 186); P('plant', 24, 42 + 60);
      P('exitdoor', 179, 226);

      I(bar, () => say(T.menu));
      I(jb, () => { A.sfx.note(2); G.sparkBurst(355, 48, 8, ['#ff7aa8', '#ffd45e']); say(T.jukebox); });
      IR(224, 18, 36, 14, () => say(T.menu));
      IR(272, 18, 18, 14, () => say(T.pubDart));
      IR(176, 206, 32, 16, () => say(T.pubExitDoor));
      IR(26, 30, 100, 20, () => say(T.tap));

      /* Rafa */
      const npcs = [{
        id: 'rafa', kind: 'person', sprite: 'you', x: 194, y: 168, dir: 'left', watch: true,
        onInteract(n) {
          const done = () => { n.talking = false; };
          n.talking = true;
          const toWedding = () => say(T.pubRafaQuizDone).then(() => { done(); G.goToWedding(); });
          const couple = () => G.Quiz.couple(() => { st.coupleDone = true; G.save(); G.sparkBurst(n.x, n.y - 14, 20); G.heartBurst(n.x, n.y - 16, 10); toWedding(); });
          if (!st.pubIntro) {
            say(T.pubArrive).then(() => { st.pubIntro = true; G.setMission(6); G.toast('🎟️ Procure o ingresso na cortina do SHOW!'); done(); });
          } else if (st.hasTicket && !st.ticketGiven) {
            say(T.pubRafaTicket).then(() => { st.ticketGiven = true; G.setMission(8); A.sfx.win(); G.hud.refresh(); G.sparkBurst(n.x, n.y - 14, 24); G.save(); couple(); });
          } else if (st.ticketGiven && !st.coupleDone) { say([['you', 'Vamos retomar de onde paramos? Última rodada de perguntas!']]).then(couple); }
          else if (st.coupleDone) { toWedding(); }
          else { say(pick(T.pubRafaWait)).then(done); }
        }
      },
      { id: 'barman', kind: 'person', sprite: 'fan4', x: 84, y: 49, dir: 'down', dance: true, solid: false, onInteract() { say(T.bartender); } },
      { id: 'patA', kind: 'person', sprite: 'fan1', x: 66, y: 146, dir: 'right', flip: 2.4, onInteract() { say(pick(T.patronA)); } },
      { id: 'patB', kind: 'person', sprite: 'fan3', x: 262, y: 138, dir: 'left', flip: 3.1, onInteract() { say(pick(T.patronB)); } }];

      const pickups = [{ id: 'h_pub', type: 'heart', x: 29, y: 218, gone: () => st.hearts.includes('h_pub'), collect() { G.giveHeart('h_pub'); } }];

      const triggers = [{
        x: 304, y: 34, w: 32, h: 10,
        enter() {
          this.cool = 2.5;
          if (!st.pubIntro) { say(T.curtainLocked); return; }
          if (st.ticketGiven) { G.toast('🎟️ Já temos o ingresso. Obrigada, amor!'); return; }
          G.goto('concert', 'door');
        }
      }];

      return {
        id: 'pub', title: 'Cervejaria RT166', sub: 'Itapetininga · São Paulo 🍻', w: 24, h: 16, theme: 'pub', music: 'pub',
        grid: g.rows(), props, npcs, interacts, triggers, pickups,
        spawns: { default: [192, 204, 'up'], door: [192, 204, 'up'], show: [320, 56, 'down'] },
        ambient: 'rgba(36,12,30,0.40)',
        lights: [
          { x: 188, y: 24, r: 70, c: 'rgba(255,79,154,0.22)', a: 0.8, flick: 0.04 },
          { x: 71, y: 130, r: 50, c: 'rgba(255,190,110,0.30)', a: 0.9 }, { x: 261, y: 122, r: 50, c: 'rgba(255,190,110,0.30)', a: 0.9 },
          { x: 311, y: 182, r: 50, c: 'rgba(255,190,110,0.30)', a: 0.9 }, { x: 165, y: 162, r: 58, c: 'rgba(255,200,120,0.34)', a: 0.95 },
          { x: 80, y: 56, r: 70, c: 'rgba(255,170,90,0.26)', a: 0.85, flick: 0.03 }, { x: 355, y: 60, r: 40, c: 'rgba(255,60,80,0.28)', a: 0.8, flick: 0.08 },
          { x: 320, y: 30, r: 40, c: 'rgba(200,90,255,0.26)', a: 0.8, flick: 0.1 }, { x: 192, y: 216, r: 40, c: 'rgba(255,225,170,0.22)', a: 0.6 }
        ],
        onEnter() {
          if (st.mission < 5) G.setMission(5);
          if (!st.pubIntro) setTimeout(() => G.toast('Rafa está te esperando na mesa! 🍻', 3200), 1200);
        }
      };
    }
  };
})();
