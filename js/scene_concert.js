/* ==========================================================================
   FASE 4 — SHOW (artistas NPC, pistas, minigame de ritmo e o ingresso escondido)
   ========================================================================== */
(function () {
  const G = window.G, A = G.Audio;
  const say = (l, cb) => G.say(l, cb);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  G.Scenes.concert = {
    build() {
      const st = G.state, T = G.TEXT;
      const g = G.Grid(26, 16, '#');
      g.fill('Q', 1, 2, 24, 12); g.fill('A', 3, 2, 20, 5);

      const props = [], interacts = [];
      const P = (n, x, y, extra) => { const o = Object.assign({ n, x, y }, extra || {}); props.push(o); return o; };
      const hitRect = (p) => { const PP = G.Sprites.props[p.n]; const h = Array.isArray(PP.hit[0]) ? PP.hit[0] : PP.hit; return [p.x + h[0], p.y + h[1], h[2], h[3]]; };
      const I = (p, run) => { const r = hitRect(p); interacts.push({ x: r[0], y: r[1], w: r[2], h: r[3], run }); };

      P('truss', 64, 8);
      P('led', 136, 0);
      P('mic', 146, 78); P('mic', 262, 78);
      P('exitdoor', 28, 226);
      const spL = P('speaker', 44, 40), spR = P('speaker', 346, 40);
      P('drums', 190, 52);
      const gc = P('guitarcase', 70, 100);
      const mixer = P('mixer', 185, 190);
      const mer = P('merch', 330, 170), co = P('cooler', 30, 168), bag = P('bag', 350, 120);

      const clueDone = () => st.ariTalk && st.tayWin;
      I(spL, () => say(T.speaker)); I(spR, () => say(T.speaker)); I(gc, () => say(T.guitar));
      I(mer, () => say(T.merch)); I(co, () => say(T.cooler)); I(bag, () => say(T.bag));
      I(mixer, () => {
        if (st.hasTicket) { say(T.deskAfter); return; }
        if (!clueDone()) { say(T.desk0); return; }
        say(T.deskFound, () => {
          st.hasTicket = true; G.setMission(7); A.sfx.win(); G.sparkBurst(205, 196, 26, ['#ffd45e', '#fff6c0', '#ff9fc9']);
          G.toast('🎟️ Ingresso do Luan Santana encontrado!'); G.hud.refresh(true); G.hud.bump('#inv'); G.save();
        });
      });

      const fans = [['fan0', 96, 150], ['fan2', 124, 176], ['fan5', 150, 142], ['fan1', 244, 170], ['fan3', 290, 148], ['fan4', 330, 134], ['fan0', 70, 190], ['fan5', 360, 190]];
      const npcs = [
        {
          id: 'ari', kind: 'person', sprite: 'ari', x: 160, y: 98, dir: 'down', dance: true, watch: true,
          onInteract(n) {
            n.talking = true;
            if (!st.ariTalk) { st.ariTalk = true; say(T.ari1).then(() => { n.talking = false; G.save(); if (!st.tayWin) G.toast('Agora fale com a Cantora Loira! 🎤'); }); }
            else say(T.ariRepeat).then(() => { n.talking = false; });
          }
        },
        {
          id: 'tay', kind: 'person', sprite: 'tay', x: 256, y: 98, dir: 'down', dance: true, watch: true, sparkle: '#fff6c0',
          onInteract(n) {
            n.talking = true;
            const play = () => G.Quiz.rhythm({ fails: st.tayFails }, (ok) => {
              if (ok) { st.tayWin = true; G.save(); say(T.tayWin).then(() => { n.talking = false; if (st.ariTalk) G.toast('Pista completa! Procure a mesa de som, lá no fundão. 🎚️'); else G.toast('Agora fale com a Diva Pop! 🎤'); }); }
              else { st.tayFails++; G.save(); say(T.tayLose).then(() => { n.talking = false; }); }
            });
            if (st.tayWin) say(T.tayRepeat).then(() => { n.talking = false; });
            else if (!st.flags.tayIntro) { st.flags.tayIntro = true; say(T.tay1).then(play); }
            else play();
          }
        }
      ];
      fans.forEach((f, i) => npcs.push({ id: 'fan' + i, kind: 'person', sprite: f[0], x: f[1], y: f[2], dir: i % 2 ? 'right' : 'left', dance: true, flip: 1.2 + i * 0.3, onInteract() { say(pick(T.fans)); } }));

      const pickups = [{ id: 'h_concert', type: 'heart', x: 389, y: 76, gone: () => st.hearts.includes('h_concert'), collect() { G.giveHeart('h_concert'); } }];
      const triggers = [{
        x: 18, y: 208, w: 48, h: 14,
        enter() { G.goto('pub', 'show'); }
      }];

      const lights = [
        { x: 120, y: 90, r: 90, c: 'rgba(255,79,154,0.32)', a: 0.9 }, { x: 290, y: 90, r: 90, c: 'rgba(106,166,232,0.32)', a: 0.9 },
        { x: 208, y: 120, r: 80, c: 'rgba(183,154,224,0.30)', a: 0.8 }, { x: 205, y: 196, r: 50, c: 'rgba(120,255,160,0.20)', a: 0.7 },
        { x: 40, y: 220, r: 36, c: 'rgba(122,255,154,0.28)', a: 0.8 }
      ];
      return {
        id: 'concert', title: 'Noite de Show', sub: 'Converse com as artistas e ache o ingresso 🎟️', w: 26, h: 16, theme: 'concert', music: 'concert',
        grid: g.rows(), props, npcs, interacts, triggers, pickups, lights,
        spawns: { default: [92, 196, 'up'], door: [92, 196, 'up'] },
        ambient: 'rgba(8,4,28,0.55)',
        update(dt, w) {
          const t = w.t;
          lights[0].x = 150 + Math.sin(t * 1.3) * 110; lights[0].y = 90 + Math.cos(t * 0.9) * 40;
          lights[1].x = 260 + Math.sin(t * 1.1 + 2) * 110; lights[1].y = 100 + Math.cos(t * 1.2) * 40;
          lights[2].x = 208 + Math.sin(t * 0.7 + 4) * 120; lights[2].y = 130 + Math.cos(t * 0.8) * 50;
        },
        drawAbove(ctx, t) {
          if (clueDone() && !st.hasTicket) {
            const G2 = window.G.Sprites;
            ctx.drawImage(G2.item('ticket'), 200, 182 + Math.round(Math.sin(t * 4) * 2));
            G2.sparkle(ctx, 218, 180, t, '#fff6c0'); G2.sparkle(ctx, 196, 190, t + 0.4, '#ffd1e2');
          }
        },
        onEnter() { setTimeout(() => say(T.concertEnter), 500); }
      };
    }
  };
})();
