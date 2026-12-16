/* ==========================================================================
   MAIN.JS — fluxo geral: questionário → presente → tela de título → jogo
   ========================================================================== */
(function () {
  const G = window.G, A = G.Audio, S = G.Sprites, $ = G.$;
  /* evita zoom por pinça / toque duplo no celular */
  ['gesturestart', 'gesturechange', 'gestureend', 'dblclick'].forEach((ev) => document.addEventListener(ev, (e) => e.preventDefault(), { passive: false }));
  document.addEventListener('touchmove', (e) => { if (e.touches.length > 1 || (e.scale && e.scale !== 1)) e.preventDefault(); }, { passive: false });
  const coarse = (window.matchMedia && matchMedia('(pointer:coarse)').matches) || 'ontouchstart' in window;
  document.body.classList.toggle('touch', coarse || innerWidth < 700);
  G.resize();
  setTimeout(G.resize, 60);

  /* arte da tela de título (4 personagens dançando) */
  let titleRaf = 0;
  function titleArt() {
    const cv = $('titleArt'), c = cv.getContext('2d'); c.imageSmoothingEnabled = false;
    const stars = []; for (let i = 0; i < 30; i++) stars.push([Math.random() * 200, Math.random() * 90, Math.random() * 6]);
    const cast = [['her', 40], ['you', 74], ['chloe', 112], ['charlotte', 142]];
    (function loop(ts) {
      const t = ts / 1000;
      c.fillStyle = '#2b1d45'; c.fillRect(0, 0, 200, 90);
      c.fillStyle = '#3a2860'; c.fillRect(0, 56, 200, 34); c.fillStyle = '#4b3578'; c.fillRect(0, 56, 200, 2);
      stars.forEach(([x, y, p]) => { c.fillStyle = Math.sin(t * 3 + p) > 0 ? '#fff' : '#9a86b8'; c.fillRect(x | 0, y | 0, 1, 1); });
      const bob = (i) => (Math.floor(t * 3 + i) % 2 ? -1 : 0);
      c.drawImage(S.char('her', 'down', 0), 52, 40 + bob(0)); c.drawImage(S.char('you', 'down', 0), 80, 40 + bob(1));
      c.drawImage(S.dog('right', Math.floor(t * 6) % 2, Math.floor(t * 5) % 2, true, true), 106, 58 + bob(2));
      c.drawImage(S.rabbit('left', 0), 132, 56 + bob(3));
      c.drawImage(S.heart('#e8648f'), 94, 22 + Math.round(Math.sin(t * 3) * 3));
      c.globalAlpha = 0.6; c.drawImage(S.heart('#ffb3d1'), 70, 14 + Math.round(Math.sin(t * 3 + 1) * 2)); c.drawImage(S.heart('#ffb3d1'), 118, 16 + Math.round(Math.sin(t * 3 + 2) * 2)); c.globalAlpha = 1;
      titleRaf = requestAnimationFrame(loop);
    })(performance.now());
  }

  function showTitle() {
    G.mode = 'title';
    $('physio').classList.remove('show'); $('title').classList.add('show');
    const save = G.loadSave();
    $('tContinue').style.display = save ? '' : 'none';
    $('tNew').textContent = save ? '★ NOVA AVENTURA' : '▶ COMEÇAR AVENTURA';
    cancelAnimationFrame(titleRaf); titleArt();
    A.unlock(); A.play('title');
  }

  function enterGame(fn) {
    cancelAnimationFrame(titleRaf);
    $('title').classList.remove('show');
    G.mode = 'play';
    G.resize();
    fn();
  }

  $('tNew').onclick = () => {
    const had = !!G.loadSave();
    if (had && !$('tNew').dataset.sure) {
      $('tNew').dataset.sure = '1'; $('tNew').textContent = 'Apagar progresso? Toque de novo';
      setTimeout(() => { delete $('tNew').dataset.sure; $('tNew').textContent = '★ NOVA AVENTURA'; }, 3000); return;
    }
    A.unlock(); G.clearSave();
    enterGame(() => {
      G.state = G.defaultState(); G.state.quizDone = true;
      G.loadScene('house', 'default');
      G.save();
    });
  };
  $('tContinue').onclick = () => {
    A.unlock();
    const save = G.loadSave();
    enterGame(() => {
      G.state = save;
      if (save.scene === 'wedding' && !save.ended) delete save.flags.weddingStarted;
      if (!G.Scenes[save.scene]) save.scene = 'house';
      G.loadScene(save.scene, 'default', { restore: true });
    });
  };

  /* ponto de partida */
  const save = G.loadSave();
  if (save && save.quizDone) showTitle();
  else {
    G.Quiz.physio(() => {
      $('physio').classList.remove('show');
      G.state.quizDone = true;
      showTitle();
    });
  }

  /* utilidades para testes/depuração (pode apagar) */
  G.debug = { jump(scene, spawn) { G.mode = 'play'; $('title').classList.remove('show'); $('physio').classList.remove('show'); G.loadScene(scene, spawn || 'default'); } };
})();
