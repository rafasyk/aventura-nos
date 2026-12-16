/* ==========================================================================
   SPRITES.JS — toda a pixel art é desenhada por código (retângulos),
   então dá para mudar cores/formas sem editar imagens.
   ========================================================================== */
(function () {
  const G = window.G;
  const S = (G.Sprites = { cache: {}, props: {}, themes: {} });

  /* ---------- utilidades ---------- */
  const hash = (x, y, s) => {
    let h = (x * 374761393 + y * 668265263 + (s || 0) * 1274126177) | 0;
    h = (h ^ (h >>> 13)) * 1274126177 | 0;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  G.hash = hash;

  function mk(w, h, fn) {
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    const c = cv.getContext('2d');
    c.imageSmoothingEnabled = false;
    const R = (x, y, ww, hh, col) => { if (!col) return; c.fillStyle = col; c.fillRect(x, y, ww, hh); };
    fn(c, R);
    return cv;
  }
  S.mk = mk;

  function shade(hex, f) {
    const n = parseInt(hex.slice(1, 7), 16);
    let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    if (f < 0) { r = r * (1 + f); g = g * (1 + f); b = b * (1 + f); }
    else { r = r + (255 - r) * f; g = g + (255 - g) * f; b = b + (255 - b) * f; }
    return '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
  }
  S.shade = shade;

  /* ==========================================================================
     PERSONAGENS  (célula 16x26, pés em y=25)
     ========================================================================== */
  function buildChar(sp, dir, fr) {
    return mk(16, 26, (c, R0) => {
      const mir = dir === 'right';
      const R = (x, y, w, h, col) => { if (!col) return; if (mir) x = 16 - x - w; c.fillStyle = col; c.fillRect(x, y + 2, w, h); };
      const side = dir === 'left' || dir === 'right';
      const back = dir === 'up';
      const hair = sp.hair, hs = sp.hairShade || hair, hi = sp.hairHi || hair, skin = sp.skin;
      const long = sp.hairLen === 'long', mid = sp.hairLen === 'mid', pony = sp.hairLen === 'ponytail';
      const hb = long ? 15 : mid ? 11 : 7;
      const l1 = fr === 1 ? 1 : 0, l2 = fr === 2 ? 1 : 0;
      const dress = sp.dress;
      const dark = '#2b1d2a';
      const lips = sp.lips || '#b5524e';

      /* cabelo de trás */
      if (!side) {
        if (long || mid) { R(3, 2, 10, hb - 2, hair); R(3, hb - 1, 10, 1, hs); }
        else R(4, 2, 8, 5, hair);
      }
      if (pony && !side && !back) { R(6, -2, 4, 3, hair); R(7, -2, 2, 1, hi); R(6, 0, 4, 1, '#f48fb8'); }

      /* pernas */
      if (dress) {
        R(5, 21, 2, 2, sp.shoe || '#fff'); R(9, 21, 2, 2, sp.shoe || '#fff');
      } else if (side) {
        const lc = sp.boots ? skin : sp.bottom;
        if (fr === 0) { R(6, 17, 4, 4, lc); R(5, 21, 5, 2, sp.shoe); if (sp.boots) R(6, 19, 4, 4, sp.boots); }
        else {
          const a = fr === 1;
          R(a ? 4 : 9, 17, 3, 3, lc); R(a ? 3 : 8, 20, 4, 2, sp.shoe);
          R(a ? 9 : 4, 17, 3, 4, lc); R(a ? 8 : 3, 21, 4, 2, sp.shoe);
          if (sp.boots) { R(a ? 4 : 9, 19, 3, 1, sp.boots); R(a ? 9 : 4, 19, 3, 3, sp.boots); }
        }
      } else {
        if (sp.boots) {
          R(5, 17, 3, 2, skin); R(8, 17, 3, 2, skin);
          R(5, 19 - l1, 3, 4, sp.boots); R(8, 19 - l2, 3, 4, sp.boots);
        } else {
          R(5, 17, 3, 4 - l1, sp.bottom); R(5, 21 - l1, 3, 2, sp.shoe);
          R(8, 17, 3, 4 - l2, sp.bottom); R(8, 21 - l2, 3, 2, sp.shoe);
        }
      }

      /* tronco */
      if (side) R(5, 11, 6, 7, sp.top); else R(4, 11, 8, 7, sp.top);
      if (sp.bottom && !dress && sp.boots) R(side ? 5 : 4, 16, side ? 6 : 8, 3, sp.bottom);
      if (sp.sparkle) for (let i = 0; i < 7; i++) R((side ? 5 : 4) + ((i * 5) % (side ? 5 : 7)), 11 + ((i * 3) % 6), 1, 1, sp.sparkle);
      if (dress) {
        const x0 = side ? 4 : 3, w0 = side ? 8 : 10;
        R(x0, 16, w0, 5, dress); R(x0 - 1, 19, w0 + 2, 3, dress);
        R(x0 - 1, 21, w0 + 2, 1, shade(dress, -0.12));
        R(side ? 5 : 4, 15, side ? 6 : 8, 1, sp.ribbon || '#f4a8cb');
        if (!back) R(side ? 5 : 6, 11, side ? 3 : 4, 1, skin);
        R(x0 + 2, 17, 1, 4, shade(dress, -0.08)); R(x0 + w0 - 3, 18, 1, 3, shade(dress, -0.08));
      }

      /* braços */
      if (side) {
        const sw = fr === 0 ? 0 : fr === 1 ? -1 : 1;
        R(7 + sw, 11, 3, 6, shade(sp.top, -0.12)); R(8 + sw, 17, 2, 1, skin);
      } else {
        const a1 = fr === 1 ? 1 : 0, a2 = fr === 2 ? 1 : 0;
        R(3, 11 + a2, 1, 5, sp.top); R(3, 16 + a2, 1, 1, skin);
        R(12, 11 + a1, 1, 5, sp.top); R(12, 16 + a1, 1, 1, skin);
      }
      if (sp.bouquet && !back) {
        const bx = side ? 3 : 6;
        R(bx, 15, 4, 4, '#4f9e5f'); R(bx, 14, 2, 2, '#f4a9c9'); R(bx + 2, 14, 2, 2, '#fff'); R(bx + 1, 13, 2, 2, '#ffe28a'); R(bx - 1, 15, 1, 2, '#f4a9c9'); R(bx + 4, 15, 1, 2, '#fff');
      }

      /* cabeça */
      const gc = sp.glassesColor || '#3a2f4a';
      if (back) {
        R(4, 3, 8, 7, hair); R(3, 1, 10, 3, hair);
        if (long || mid) { R(3, 3, 10, hb - 3, hair); R(3, hb - 1, 10, 1, hs); R(6, 5, 1, hb - 7, hs); R(9, 6, 1, hb - 8, hs); }
        R(5, 1, 4, 1, hi);
        if (pony) {
          R(6, -2, 4, 2, hair); R(6, 0, 4, 1, '#f48fb8');
          const sx = fr === 1 ? 1 : fr === 2 ? -1 : 0;
          R(6 + sx, 1, 4, 10, hair); R(5 + sx, 11, 5, 6, hair); R(6 + sx, 16, 3, 2, hs); R(7 + sx, 2, 1, 8, hi);
        }
      } else if (!side) {
        R(7, 10, 2, 1, skin);
        R(4, 3, 8, 7, skin);
        R(5, 8, 1, 1, '#f0a39c'); R(10, 8, 1, 1, '#f0a39c');
        if (sp.glasses) { R(5, 6, 1, 1, dark); R(10, 6, 1, 1, dark); } else { R(6, 6, 1, 2, dark); R(9, 6, 1, 2, dark); }
        R(7, 8, 2, 1, lips);
        if (sp.glasses) {
          R(4, 5, 3, 1, gc); R(4, 7, 3, 1, gc); R(4, 5, 1, 3, gc); R(6, 5, 1, 3, gc);
          R(9, 5, 3, 1, gc); R(9, 7, 3, 1, gc); R(9, 5, 1, 3, gc); R(11, 5, 1, 3, gc);
          R(7, 5, 2, 1, gc); R(3, 5, 1, 1, gc); R(12, 5, 1, 1, gc);
        }
        R(3, 1, 10, 3, hair); R(5, 1, 3, 1, hi);
        if (sp.bangs) { R(4, 3, 8, 2, hair); R(8, 3, 1, 1, hs); R(5, 3, 2, 1, hi); }
        else { R(4, 3, 8, 1, hair); R(4, 4, 2, 1, hair); R(10, 4, 2, 1, hair); }
        if (long || mid) { R(3, 3, 2, hb - 3, hair); R(11, 3, 2, hb - 3, hair); R(3, hb - 1, 2, 1, hs); R(11, hb - 1, 2, 1, hs); }
        else { R(3, 3, 1, 4, hair); R(12, 3, 1, 4, hair); }
      } else {
        /* de lado (olhando para a esquerda; 'right' é espelhado) */
        if (long || mid) { R(8, 3, 5, hb - 3, hair); R(8, hb - 1, 5, 1, hs); R(10, 5, 1, hb - 7, hs); }
        else R(8, 3, 4, 4, hair);
        if (pony) {
          R(11, -2, 3, 3, hair); R(11, 0, 1, 1, '#f48fb8');
          const sx = fr === 1 ? 1 : fr === 2 ? 0 : 0;
          R(12 + sx, 1, 2, 10, hair); R(12 + sx, 11, 3, 5, hair); R(13 + sx, 15, 2, 2, hs);
        }
        R(7, 10, 2, 1, skin);
        R(4, 3, 8, 7, skin);
        R(9, 3, 3, 5, hair); R(9, 7, 3, 1, hs); R(10, 4, 1, 2, hi);
        R(3, 6, 1, 1, skin);
        R(5, 6, 1, 2, dark);
        R(4, 8, 2, 1, lips);
        R(6, 8, 1, 1, '#f0a39c');
        if (sp.glasses) { R(4, 5, 3, 1, gc); R(4, 7, 3, 1, gc); R(4, 5, 1, 3, gc); R(6, 5, 1, 3, gc); R(7, 5, 5, 1, gc); }
        R(4, 1, 9, 3, hair); R(6, 1, 3, 1, hi);
        if (sp.bangs) { R(4, 3, 5, 2, hair); R(5, 3, 2, 1, hi); } else R(4, 3, 4, 1, hair);
      }

      /* acessórios de casamento */
      if (sp.veil) {
        const v = sp.veil, vs = shade(v, -0.1), vd = shade(v, -0.2);
        R(4, 0, 8, 1, '#ffffff'); R(4, 1, 8, 1, sp.crown || '#f4a9c9'); R(5, 1, 1, 1, '#fff'); R(8, 1, 1, 1, '#ffe28a'); R(10, 1, 1, 1, '#fff');
        if (back) { R(2, 2, 12, 15, v); R(5, 4, 1, 12, vs); R(10, 4, 1, 12, vs); R(2, 16, 12, 1, vd); R(3, 17, 10, 1, vs); }
        else if (side) { R(8, 2, 6, 13, v); R(10, 4, 1, 10, vs); R(8, 14, 6, 1, vd); }
        else { R(2, 2, 2, 14, v); R(12, 2, 2, 14, v); R(2, 15, 2, 1, vd); R(12, 15, 2, 1, vd); }
      }
    });
  }

  const SPECS = {};
  S.specs = SPECS;
  S.buildSpecs = function () {
    const C = G.CONFIG.characters;
    SPECS.her = Object.assign({}, C.her);
    SPECS.you = Object.assign({}, C.you);
    SPECS.ari = Object.assign({}, C.ari);
    SPECS.tay = Object.assign({}, C.tay);
    const wd = { veil: '#f1e9fa', bouquet: true };
    SPECS.herWed = Object.assign({}, C.her, wd, { dress: '#fffaf6', top: '#fffaf6', ribbon: '#b79ae0', shoe: '#fff', crown: '#d9b8f0' });
    SPECS.youWed = Object.assign({}, C.you, wd, { dress: '#fff6ec', top: '#fff6ec', ribbon: '#f4a8cb', shoe: '#fff', crown: '#f4a9c9' });
    const fh = ['#3a2a22', '#e0b25a', '#b5502e', '#2a2a3a', '#8a5a3b', '#f2f2f2'];
    const ft = ['#e86a8a', '#6aa6e8', '#8ae86a', '#e8c46a', '#b06ae8', '#6ae8d6'];
    for (let i = 0; i < 6; i++) SPECS['fan' + i] = { skin: ['#f0c4a2', '#c98f66', '#8a5a3b', '#f6d6c0'][i % 4], hair: fh[i], hairShade: shade(fh[i], -0.25), hairHi: shade(fh[i], 0.25), hairLen: i % 2 ? 'long' : 'short', glasses: i === 3, top: ft[i], bottom: '#3a3a5a', shoe: '#eee' };
    S.cache = {};
  };

  S.char = function (key, dir, fr) {
    const k = 'ch|' + key + '|' + dir + '|' + fr;
    if (!S.cache[k]) S.cache[k] = buildChar(SPECS[key], dir, fr);
    return S.cache[k];
  };
  S.drawChar = function (c, key, dir, fr, x, y, dy) {
    c.drawImage(S.char(key, dir, fr), Math.round(x - 8), Math.round(y - 25 + (dy || 0)));
  };
  S.shadow = function (c, x, y, w) {
    c.fillStyle = 'rgba(30,20,50,0.28)';
    c.fillRect(Math.round(x - w / 2), Math.round(y - 1), w, 2);
    c.fillRect(Math.round(x - w / 2 + 1), Math.round(y - 2), w - 2, 1);
    c.fillRect(Math.round(x - w / 2 + 1), Math.round(y + 1), w - 2, 1);
  };

  /* ==========================================================================
     ANIMAIS
     ========================================================================== */
  function buildDog(dir, lf, tf, sit, happy) {
    return mk(22, 17, (c) => {
      const m = dir === 'right';
      const R = (x, y, w, h, col) => { if (m) x = 22 - x - w; c.fillStyle = col; c.fillRect(x, y, w, h); };
      const W = '#fffaf2', SH = '#e3d8c6', B = '#a56a3b', C = '#d49a55', C2 = '#e9bb83', E = '#b97b3e', E2 = '#9a6230', N = '#2a2330';
      /* rabo */
      if (tf === 0) { R(17, 4, 2, 5, W); R(18, 3, 1, 1, W); } else { R(18, 5, 2, 4, W); R(19, 4, 1, 1, W); R(20, 5, 1, 2, W); }
      if (sit) {
        R(9, 5, 9, 10, W); R(9, 14, 9, 1, SH); R(13, 6, 4, 4, B);
        R(13, 12, 5, 3, W); R(6, 9, 3, 7, W); R(6, 15, 3, 1, SH);
      } else {
        R(5, 6, 12, 6, W); R(5, 11, 12, 1, SH); R(8, 6, 4, 3, B); R(13, 8, 3, 3, B); R(6, 7, 2, 1, SH);
        if (lf === 0) { R(5, 12, 2, 4, W); R(8, 12, 2, 4, W); R(13, 12, 2, 4, W); R(15, 12, 2, 4, W); R(5, 15, 2, 1, SH); R(8, 15, 2, 1, SH); R(13, 15, 2, 1, SH); R(15, 15, 2, 1, SH); }
        else { R(4, 12, 2, 3, W); R(9, 12, 2, 4, W); R(14, 12, 2, 4, W); R(16, 12, 2, 3, W); R(9, 15, 2, 1, SH); R(14, 15, 2, 1, SH); }
      }
      /* cabeça caramelo */
      const hy = sit ? 1 : 3;
      R(1, hy, 8, 7, C); R(0, hy + 3, 3, 4, C2); R(0, hy + 3, 2, 2, N);
      R(4, hy + 2, 1, 2, N); R(4, hy + 2, 1, 1, '#fff');
      R(5, hy + 5, 3, 1, C2);
      R(3, hy - 3, 1, 1, E); R(3, hy - 2, 2, 1, E); R(2, hy - 1, 3, 2, E);
      R(6, hy - 3, 1, 1, E2); R(6, hy - 2, 2, 1, E2); R(5, hy - 1, 3, 2, E2);
      if (happy) { R(1, hy + 6, 2, 1, '#ff8aa8'); }
      R(8, hy + 6, 2, 3, '#e86a8a'); R(8, hy + 8, 1, 1, '#ffd45e');
    });
  }
  S.dog = function (dir, lf, tf, sit, happy) {
    const k = 'dog|' + dir + lf + tf + (sit ? 's' : '') + (happy ? 'h' : '');
    if (!S.cache[k]) S.cache[k] = buildDog(dir, lf, tf, sit, happy);
    return S.cache[k];
  };

  function buildRabbit(dir, fr) {
    return mk(22, 18, (c) => {
      const m = dir === 'right';
      const R = (x, y, w, h, col) => { if (m) x = 22 - x - w; c.fillStyle = col; c.fillRect(x, y, w, h); };
      const G1 = '#9b9aa9', D = '#7e7d8e', L = '#c8c7d3', PK = '#e8b4c4', EY = '#2b2330';
      const rows = (list, col) => list.forEach(([y, a, b]) => R(a, y, b - a + 1, 1, col));
      /* cauda */
      R(18, 11, 3, 3, '#f2f1f7');
      /* corpo gordinho */
      rows([[8, 6, 16], [9, 4, 18], [10, 3, 19], [11, 3, 19], [12, 3, 19], [13, 3, 19], [14, 3, 19], [15, 4, 18], [16, 6, 16]], G1);
      rows([[14, 6, 16], [15, 7, 15]], L);
      R(6, 16, 11, 1, D); R(15, 9, 3, 2, D); R(11, 10, 2, 1, D);
      /* patinhas */
      R(5, 16, 3, 1, L); R(14, 16, 3, 1, L);
      /* cabeça */
      rows([[5, 2, 8], [6, 1, 9], [7, 0, 9], [8, 0, 9], [9, 0, 9], [10, 1, 8], [11, 3, 7]], G1);
      R(0, 9, 3, 2, L);
      R(0, 9, 1, 1, '#e88aa5');
      R(2, 7, 1, 2, EY); R(2, 7, 1, 1, '#fff');
      /* orelhas */
      R(5, 0, 2, 6, G1); R(5, 1, 1, 4, PK); R(8, 1, 2, 5, D); R(8, 2, 1, 3, PK);
      /* bochechas */
      R(4, 9, 2, 1, D);
    });
  }
  S.rabbit = function (dir, fr) {
    const k = 'rab|' + dir + fr;
    if (!S.cache[k]) S.cache[k] = buildRabbit(dir, fr);
    return S.cache[k];
  };

  /* acessórios para convidados do casamento (desenhados por cima) */
  S.dogBow = function (c, x, y, dir) { c.fillStyle = '#e8325c'; const dx = dir === 'right' ? 4 : -4; c.fillRect(Math.round(x + dx - 2), Math.round(y - 8), 2, 3); c.fillRect(Math.round(x + dx + 1), Math.round(y - 8), 2, 3); c.fillStyle = '#ffd45e'; c.fillRect(Math.round(x + dx), Math.round(y - 7), 1, 1); };
  S.rabbitCrown = function (c, x, y) { const cols = ['#f4a9c9', '#fff', '#ffe28a', '#b79ae0']; for (let i = 0; i < 4; i++) { c.fillStyle = cols[i]; c.fillRect(Math.round(x - 5 + i * 2), Math.round(y - 12 + (i % 2)), 2, 2); } };

  /* ==========================================================================
     MOTO — Yamaha Fazer 150 branca (naked: farol pequeno, tanque branco)
     ========================================================================== */
  function buildMotoSide(dir) {
    return mk(32, 18, (c) => {
      const m = dir === 'right';
      const R = (x, y, w, h, col) => { if (m) x = 32 - x - w; c.fillStyle = col; c.fillRect(x, y, w, h); };
      const wheel = (cx, cy) => {
        [[-4, -2, 2], [-3, -3, 3], [-2, -4, 4], [-1, -4, 4], [0, -4, 4], [1, -4, 4], [2, -4, 4], [3, -3, 3], [4, -2, 2]].forEach(([dy, a, b]) => R(cx + a, cy + dy, b - a + 1, 1, '#1f2029'));
        [[-2, -1, 1], [-1, -2, 2], [0, -2, 2], [1, -2, 2], [2, -1, 1]].forEach(([dy, a, b]) => R(cx + a, cy + dy, b - a + 1, 1, '#b4bccb'));
        R(cx, cy, 1, 1, '#4a4f5c'); R(cx - 1, cy - 1, 1, 1, '#8a93a4');
      };
      wheel(6, 13); wheel(25, 13);
      R(12, 11, 9, 5, '#3d414d'); R(12, 12, 9, 1, '#575c6b'); R(12, 14, 9, 1, '#575c6b'); R(9, 13, 4, 3, '#2c2f39');
      R(21, 15, 5, 1, '#b9c0cc'); R(26, 14, 6, 2, '#9aa2b0'); R(30, 14, 2, 2, '#6b7280');
      R(5, 8, 1, 5, '#8b94a4'); R(6, 6, 1, 3, '#8b94a4'); R(7, 7, 1, 2, '#8b94a4');
      R(2, 8, 8, 1, '#f1f5f9'); R(2, 9, 8, 1, '#c9d2de');
      R(10, 4, 9, 5, '#f8fafc'); R(11, 4, 7, 1, '#ffffff'); R(10, 8, 9, 1, '#c8d2de'); R(12, 6, 5, 1, '#4c7fd1'); R(10, 6, 2, 2, '#e2e8f0');
      R(19, 5, 8, 2, '#25262f'); R(19, 7, 7, 1, '#3a3b46');
      R(25, 4, 6, 2, '#f8fafc'); R(27, 6, 4, 2, '#f1f5f9'); R(31, 5, 1, 2, '#e5384a');
      R(23, 8, 6, 1, '#25262f');
      R(3, 5, 4, 4, '#f8fafc'); R(2, 6, 1, 2, '#ffe9a8'); R(3, 4, 5, 1, '#e8eef6'); R(5, 5, 2, 1, '#dbe4ee');
      R(8, 3, 5, 1, '#25262f'); R(12, 3, 2, 1, '#111'); R(9, 1, 1, 2, '#25262f'); R(8, 1, 2, 1, '#aab3c2');
      R(7, 4, 2, 1, '#3b3f4c');
    });
  }
  function buildMotoFront() {
    return mk(14, 26, (c, R) => {
      R(5, 18, 4, 8, '#1f2029'); R(6, 19, 2, 6, '#b4bccb');
      R(6, 10, 2, 9, '#8b94a4');
      R(3, 13, 8, 2, '#f1f5f9'); R(4, 15, 6, 2, '#c9d2de');
      R(3, 6, 8, 7, '#f8fafc'); R(4, 7, 6, 4, '#ffe9a8'); R(4, 7, 6, 1, '#fff6cf'); R(3, 12, 8, 1, '#c8d2de');
      R(0, 5, 14, 2, '#25262f'); R(0, 4, 2, 3, '#111'); R(12, 4, 2, 3, '#111');
      R(1, 1, 1, 3, '#25262f'); R(12, 1, 1, 3, '#25262f'); R(0, 0, 3, 1, '#aab3c2'); R(11, 0, 3, 1, '#aab3c2');
    });
  }
  function buildMotoBack() {
    return mk(14, 26, (c, R) => {
      R(5, 10, 4, 16, '#1f2029'); R(6, 12, 2, 12, '#b4bccb');
      R(2, 3, 10, 3, '#25262f'); R(3, 6, 8, 5, '#f8fafc'); R(4, 9, 6, 2, '#e5384a'); R(3, 11, 8, 1, '#c8d2de');
      R(10, 14, 3, 8, '#9aa2b0'); R(10, 14, 3, 1, '#d4d9e2');
      R(0, 2, 14, 1, '#25262f'); R(0, 1, 2, 2, '#111'); R(12, 1, 2, 2, '#111');
    });
  }
  S.moto = function (dir) {
    const k = 'moto|' + dir;
    if (!S.cache[k]) S.cache[k] = (dir === 'left' || dir === 'right') ? buildMotoSide(dir) : dir === 'down' ? buildMotoFront() : buildMotoBack();
    return S.cache[k];
  };
  /* desenha a protagonista pilotando (x,y = chão sob a moto) */
  S.drawRider = function (c, key, dir, fr, x, y) {
    const side = dir === 'left' || dir === 'right';
    if (side) {
      const sx = dir === 'left' ? 5 : -5;
      S.shadow(c, x, y, 26);
      S.drawChar(c, key, dir, 0, x + sx, y - 8);
      c.drawImage(S.moto(dir), Math.round(x - 16), Math.round(y - 17));
    } else if (dir === 'down') {
      S.shadow(c, x, y, 14);
      S.drawChar(c, key, 'down', 0, x, y - 8);
      c.drawImage(S.moto('down'), Math.round(x - 7), Math.round(y - 25));
    } else {
      S.shadow(c, x, y, 14);
      c.drawImage(S.moto('up'), Math.round(x - 7), Math.round(y - 25));
      S.drawChar(c, key, 'up', 0, x, y - 8);
    }
  };

  /* ==========================================================================
     ITENS PEQUENOS
     ========================================================================== */
  const HEART = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'];
  S.heart = function (col, col2) {
    const k = 'heart|' + col;
    if (!S.cache[k]) S.cache[k] = mk(7, 6, (c, R) => { HEART.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === '#') R(x, y, 1, 1, col); })); R(1, 1, 1, 1, col2 || '#fff'); });
    return S.cache[k];
  };
  S.item = function (name) {
    const k = 'item|' + name;
    if (S.cache[k]) return S.cache[k];
    let cv;
    if (name === 'key') cv = mk(12, 12, (c, R) => { R(1, 1, 5, 5, '#f2c94c'); R(2, 2, 3, 3, '#0000'); c.clearRect(2, 2, 3, 3); R(5, 5, 2, 6, '#f2c94c'); R(7, 8, 3, 1, '#f2c94c'); R(7, 10, 2, 1, '#f2c94c'); R(2, 1, 3, 1, '#fff2a8'); R(5, 5, 1, 5, '#c79a1f'); });
    else if (name === 'beer') cv = mk(10, 16, (c, R) => { R(3, 0, 4, 2, '#f2c94c'); R(4, 2, 2, 3, '#7a4a1e'); R(2, 5, 6, 10, '#9a5a1e'); R(1, 6, 8, 8, '#b66d22'); R(3, 7, 4, 5, '#f6e3a1'); R(4, 8, 2, 1, '#c99a30'); R(2, 15, 6, 1, '#6b3f16'); R(2, 6, 1, 7, '#d98a34'); });
    else if (name === 'ticket') cv = mk(16, 10, (c, R) => { R(0, 0, 16, 10, '#f2c94c'); R(1, 1, 14, 8, '#fff0c0'); R(11, 0, 1, 10, '#f2c94c'); R(3, 3, 6, 1, '#d66d91'); R(3, 5, 5, 1, '#d66d91'); R(3, 7, 4, 1, '#c9a24a'); R(13, 4, 2, 2, '#d66d91'); R(0, 0, 1, 1, '#0000'); c.clearRect(0, 0, 1, 1); c.clearRect(15, 0, 1, 1); c.clearRect(0, 9, 1, 1); c.clearRect(15, 9, 1, 1); });
    else if (name === 'carrot') cv = mk(12, 10, (c, R) => { R(0, 1, 3, 2, '#5fb36d'); R(1, 0, 3, 2, '#7ad07f'); R(3, 2, 3, 3, '#f08a2c'); R(5, 3, 3, 3, '#f08a2c'); R(7, 4, 3, 2, '#e07a1c'); R(9, 5, 2, 2, '#e07a1c'); R(4, 3, 1, 1, '#ffc27a'); });
    else cv = mk(1, 1, () => {});
    S.cache[k] = cv;
    return cv;
  };
  S.sparkle = function (c, x, y, t, col) {
    const p = Math.floor(t * 6) % 4;
    c.fillStyle = col || '#fff6c0';
    if (p === 0) c.fillRect(Math.round(x), Math.round(y), 1, 1);
    else if (p === 1 || p === 3) { c.fillRect(Math.round(x), Math.round(y - 1), 1, 3); c.fillRect(Math.round(x - 1), Math.round(y), 3, 1); }
    else { c.fillRect(Math.round(x), Math.round(y - 2), 1, 5); c.fillRect(Math.round(x - 2), Math.round(y), 5, 1); }
  };

  /* retratos para as caixas de diálogo */
  S.portrait = function (key) {
    const k = 'portrait|' + key;
    if (S.cache[k]) return S.cache[k];
    let cv;
    if (SPECS[key]) {
      const ch = S.char(key, 'down', 0);
      cv = mk(16, 16, (c) => { c.fillStyle = '#f7e3ec'; c.fillRect(0, 0, 16, 16); c.drawImage(ch, 0, 0, 16, 16, 0, 1, 16, 16); });
    } else if (key === 'chloe') {
      const d = S.dog('left', 0, 0, true, true);
      cv = mk(16, 16, (c) => { c.fillStyle = '#f7e3ec'; c.fillRect(0, 0, 16, 16); c.drawImage(d, 0, 0, 12, 12, 2, 3, 12, 12); });
    } else if (key === 'charlotte') {
      const r = S.rabbit('left', 0);
      cv = mk(16, 16, (c) => { c.fillStyle = '#f7e3ec'; c.fillRect(0, 0, 16, 16); c.drawImage(r, 0, 0, 14, 13, 1, 2, 14, 13); });
    } else if (key === 'phone') {
      cv = mk(16, 16, (c, R) => { R(0, 0, 16, 16, '#e3f1f7'); R(4, 1, 8, 14, '#2b2f44'); R(5, 3, 6, 9, '#a7e0ff'); R(7, 13, 2, 1, '#aab'); R(6, 4, 4, 2, '#fff'); R(6, 7, 3, 2, '#fff'); R(9, 9, 2, 2, '#ff7aa8'); });
    } else {
      cv = mk(16, 16, (c, R) => { R(0, 0, 16, 16, '#f7e3ec'); c.drawImage(S.heart('#e8648f'), 0, 0, 7, 6, 4, 5, 7, 6); });
    }
    S.cache[k] = cv;
    return cv;
  };

  /* ==========================================================================
     TILES (16x16)
     ========================================================================== */
  S.themes = {
    house: { face: '#f2dccb', stripe: '#e8cbb8', base: '#a8666e', baseHi: '#c08086', top: '#6a4560', topHi: '#82597a', topLo: '#4d3148' },
    pub: { face: '#80503f', stripe: '#6f4335', base: '#3f2a34', baseHi: '#5a3b48', top: '#2e2030', topHi: '#43304a', topLo: '#1f1522' },
    concert: { face: '#2a2340', stripe: '#352c52', base: '#161026', baseHi: '#2a2145', top: '#120d22', topHi: '#241a3b', topLo: '#0a0716' },
    garden: { face: '#cfe6c2', stripe: '#bcd9ad', base: '#7aa86c', baseHi: '#97c487', top: '#4f8a55', topHi: '#6aa86d', topLo: '#3c6e43' },
    road: { face: '#d9c9a8', stripe: '#c9b78f', base: '#8a6a4a', baseHi: '#a9855f', top: '#6e5440', topHi: '#86694f', topLo: '#523d2e' }
  };
  const TILE = {};
  S.tileSolid = new Set(['#', 'E', ' ', 'W', 'X']);

  TILE.f = (R, v, x, y) => { /* madeira da casa */
    const a = (y % 2) ? '#dcaa7d' : '#d29f72';
    R(0, 0, 16, 16, '#d6a276'); R(0, 0, 16, 8, a); R(0, 8, 16, 8, (y % 2) ? '#d29f72' : '#dcaa7d');
    R(0, 7, 16, 1, '#b9825a'); R(0, 15, 16, 1, '#b9825a');
    R(((x * 5 + 3) % 12) + 2, 0, 1, 7, '#b9825a'); R(((x * 7 + 9) % 12) + 2, 8, 1, 7, '#b9825a');
    if (v > 0.6) R(3 + Math.floor(v * 8), 3, 3, 1, '#e8bd92');
    if (v < 0.25) R(8, 11, 2, 1, '#c08c63');
  };
  TILE.b = (R, v, x, y) => { /* quarto — madeira rosada */
    R(0, 0, 16, 16, '#e6bfb2'); R(0, 0, 16, 8, (y % 2) ? '#ecc7ba' : '#e2b9ab'); R(0, 8, 16, 8, (y % 2) ? '#e2b9ab' : '#ecc7ba');
    R(0, 7, 16, 1, '#c99888'); R(0, 15, 16, 1, '#c99888'); R(((x * 5 + 3) % 12) + 2, 0, 1, 7, '#c99888'); R(((x * 7 + 9) % 12) + 2, 8, 1, 7, '#c99888');
  };
  TILE.h = (R, v, x, y) => { /* corredor */
    R(0, 0, 16, 16, '#e9cfa8'); R(0, 7, 16, 1, '#cfae85'); R(0, 15, 16, 1, '#cfae85'); R(((x * 6 + 2) % 12) + 2, 0, 1, 7, '#cfae85'); R(((x * 4 + 7) % 12) + 2, 8, 1, 7, '#cfae85');
    if (v > 0.7) R(4, 4, 3, 1, '#f3dcb8');
  };
  TILE.k = (R, v, x, y) => { /* cozinha xadrez */
    const a = ((x + y) % 2) ? '#f6efe2' : '#b9d6e3', b = ((x + y) % 2) ? '#b9d6e3' : '#f6efe2';
    R(0, 0, 8, 8, a); R(8, 0, 8, 8, b); R(0, 8, 8, 8, b); R(8, 8, 8, 8, a);
    R(0, 0, 16, 1, '#ffffff55'); R(0, 0, 1, 16, '#ffffff33');
  };
  TILE.p = (R, v, x, y) => { /* cantinho dos pets */
    R(0, 0, 16, 16, '#c4dcb4'); R(0, 0, 8, 8, '#cde3be'); R(8, 8, 8, 8, '#cde3be'); R(0, 15, 16, 1, '#a9c698'); R(15, 0, 1, 16, '#a9c698');
    if (v > 0.8) { R(4, 4, 1, 1, '#e8f4dc'); R(11, 10, 1, 1, '#e8f4dc'); }
  };
  TILE.g = (R, v, x, y) => { /* garagem */
    R(0, 0, 16, 16, '#aeadb9'); if (v > 0.5) R(2, 3, 5, 1, '#9d9ca9'); if (v < 0.3) R(8, 10, 6, 1, '#9d9ca9');
    R(0, 15, 16, 1, '#9594a1'); R(15, 0, 1, 16, '#9594a1');
    if (v > 0.9) { R(5, 5, 6, 4, '#8f8e9c'); R(6, 6, 3, 2, '#7f7e8c'); }
  };
  TILE.E = (R, v, x) => { /* porta da garagem */
    R(0, 0, 16, 16, '#dfe3ec'); for (let i = 0; i < 4; i++) { R(0, i * 4 + 3, 16, 1, '#b7bdcc'); R(0, i * 4, 16, 1, '#f4f6fb'); }
    R(0, 0, 1, 16, '#b7bdcc'); R(15, 0, 1, 16, '#b7bdcc');
  };
  TILE.G = (R, v, x, y) => { /* grama */
    R(0, 0, 16, 16, '#7bba6c');
    if (v < 0.4) { R(3, 4, 1, 3, '#5fa056'); R(4, 5, 1, 2, '#5fa056'); }
    if (v > 0.3 && v < 0.7) { R(10, 10, 1, 3, '#5fa056'); R(11, 11, 1, 2, '#5fa056'); }
    if (v > 0.6) { R(8, 3, 1, 1, '#9bd185'); R(2, 12, 1, 1, '#9bd185'); }
    if (v > 0.93) { R(6, 8, 1, 1, '#ffe28a'); R(5, 8, 1, 1, '#fff'); R(7, 8, 1, 1, '#fff'); R(6, 7, 1, 1, '#fff'); R(6, 9, 1, 1, '#fff'); }
    if (v < 0.05) { R(9, 6, 1, 1, '#f4a9c9'); R(8, 6, 1, 1, '#f4a9c9'); R(10, 6, 1, 1, '#f4a9c9'); R(9, 5, 1, 1, '#f4a9c9'); R(9, 7, 1, 1, '#f4a9c9'); R(9, 6, 1, 1, '#ffe28a'); }
  };
  TILE.Z = (R, v) => { /* grama do jardim (mais clara) */
    R(0, 0, 16, 16, '#8cc97c');
    if (v < 0.4) { R(3, 4, 1, 3, '#6fb067'); R(4, 5, 1, 2, '#6fb067'); }
    if (v > 0.5) { R(10, 10, 1, 3, '#6fb067'); R(11, 11, 1, 2, '#6fb067'); }
    if (v > 0.8) { R(8, 3, 1, 1, '#b6e29e'); R(2, 12, 1, 1, '#b6e29e'); }
  };
  TILE.R = (R, v) => { /* asfalto */
    R(0, 0, 16, 16, '#5c5e72');
    if (v < 0.5) { R(3, 4, 2, 1, '#6e7087'); R(10, 11, 2, 1, '#4a4c5e'); } else { R(8, 3, 1, 1, '#6e7087'); R(4, 12, 3, 1, '#4a4c5e'); }
    if (v > 0.92) R(6, 7, 4, 1, '#4a4c5e');
  };
  TILE.L = (R, v, x) => { /* asfalto com faixa central */
    TILE.R(R, v);
    if (x % 2 === 0) { R(1, 7, 14, 2, '#f6e4a3'); R(1, 8, 14, 1, '#e0c97f'); }
  };
  TILE.S = (R, v) => { /* acostamento */
    R(0, 0, 16, 16, '#cdb28a'); if (v < 0.5) { R(3, 3, 2, 1, '#b99a70'); R(11, 10, 2, 2, '#e0c9a4'); } else { R(9, 5, 2, 1, '#b99a70'); R(4, 11, 2, 2, '#e0c9a4'); }
  };
  TILE.D = (R, v) => { R(0, 0, 16, 16, '#d8c196'); if (v < 0.5) R(5, 5, 3, 1, '#c1a679'); else R(9, 10, 3, 1, '#c1a679'); };
  TILE.W = (R, v, x, y, th, t) => { /* água (2 quadros) */
    R(0, 0, 16, 16, '#5aa7d8'); const o = t ? 3 : 0;
    R(2 + o, 4, 5, 1, '#8ccaf0'); R(9 - o, 10, 6, 1, '#8ccaf0'); R(5, 14, 3, 1, '#3f8ec4');
  };
  TILE.P = (R, v, x, y) => { /* piso do pub */
    R(0, 0, 16, 16, '#8a5a44'); R(0, 0, 16, 8, (y % 2) ? '#935f48' : '#85563f'); R(0, 8, 16, 8, (y % 2) ? '#85563f' : '#935f48');
    R(0, 7, 16, 1, '#5e3a2c'); R(0, 15, 16, 1, '#5e3a2c'); R(((x * 5 + 2) % 12) + 2, 0, 1, 7, '#5e3a2c'); R(((x * 7 + 5) % 12) + 2, 8, 1, 7, '#5e3a2c');
    if (v > 0.85) R(4, 3, 4, 3, '#7c4f3b');
  };
  TILE.A = (R, v, x, y) => { /* palco */
    R(0, 0, 16, 16, '#4d3b6b'); R(0, 0, 16, 1, '#6a548d'); R(0, 8, 16, 1, '#3b2c55'); R(0, 15, 16, 1, '#2f2246'); R(8, 0, 1, 16, '#3f2f5c');
    if ((x + y) % 3 === 0) R(3, 4, 3, 1, '#7d66a3');
  };
  TILE.Q = (R, v) => { /* pista do show */
    R(0, 0, 16, 16, '#2a2243'); if (v < 0.3) R(3, 5, 1, 1, '#4a3d73'); if (v > 0.7) R(11, 11, 1, 1, '#4a3d73'); if (v > 0.45 && v < 0.5) R(7, 3, 2, 1, '#3b2f5c');
  };
  TILE.Y = (R, v, x, y) => { /* caminho de pedra do casamento */
    R(0, 0, 16, 16, '#ece3d3'); R(0, 7, 16, 1, '#d4c8b4'); R(7, 0, 1, 7, '#d4c8b4'); R(3, 8, 1, 8, '#d4c8b4'); R(11, 8, 1, 8, '#d4c8b4');
    R(1, 1, 3, 1, '#fffaf0'); R(9, 10, 3, 1, '#fffaf0');
  };
  TILE[' '] = (R) => R(0, 0, 16, 16, '#0d0a16');

  S.wallTile = function (th, face, x, y) {
    const T = S.themes[th] || S.themes.house;
    const k = 'wall|' + th + '|' + face + '|' + (x % 2);
    if (!S.cache[k]) S.cache[k] = mk(16, 16, (c, R) => {
      if (face) {
        R(0, 0, 16, 16, T.face);
        for (let i = 0; i < 4; i++) R(i * 4 + 1, 0, 1, 13, T.stripe);
        R(0, 0, 16, 1, T.baseHi); R(0, 13, 16, 3, T.base); R(0, 13, 16, 1, T.baseHi); R(0, 15, 16, 1, S.shade(T.base, -0.25));
      } else {
        R(0, 0, 16, 16, T.top); R(0, 0, 16, 2, T.topHi); R(0, 14, 16, 2, T.topLo);
        R(0, 7, 16, 1, T.topLo); R((x % 2) * 8 + 4, 0, 1, 7, T.topLo); R(((x + 1) % 2) * 8 + 4, 8, 1, 6, T.topLo);
      }
    });
    return S.cache[k];
  };

  S.tile = function (ch, x, y, theme, t) {
    const vi = Math.floor(hash(x, y, 7) * 8);
    const k = 'tile|' + ch + '|' + (ch === 'W' ? (t ? 1 : 0) : (ch === 'L' ? x % 2 : ch === 'E' ? 0 : vi + '|' + (ch === 'f' || ch === 'b' || ch === 'h' || ch === 'P' || ch === 'A' || ch === 'Y' ? (x % 4) + '' + (y % 2) : '')));
    if (!S.cache[k]) {
      const fn = TILE[ch] || TILE.G;
      S.cache[k] = mk(16, 16, (c, R) => fn(R, hash(x, y, 7), x, y, S.themes[theme], t));
    }
    return S.cache[k];
  };

  /* ==========================================================================
     PROPS (objetos do cenário)
     S.props[nome] = { w, h, hit:[x,y,w,h]|[[...],[...]]|null, draw(c,R,t), dynamic }
     ========================================================================== */
  const BOOKC = ['#e86a8a', '#6aa6e8', '#e8c46a', '#8ae86a', '#b06ae8', '#e8886a', '#6ae8d6', '#d9d9e8'];
  function def(name, w, h, hit, draw, dynamic) { S.props[name] = { name, w, h, hit, draw, dynamic: !!dynamic }; }
  S.def = def;
  const OL = '#4a3340';

  def('bed', 48, 48, [0, 6, 48, 42], (c, R) => {
    R(0, 2, 48, 46, '#8d5d3e'); R(2, 0, 44, 8, '#6f472f'); R(4, 1, 40, 2, '#8d5d3e');
    R(3, 7, 42, 39, '#f4eefa'); R(3, 24, 42, 22, '#c9a8e8'); R(3, 24, 42, 3, '#e3cff5'); R(3, 43, 42, 3, '#b08ad4');
    R(6, 9, 17, 11, '#ffffff'); R(6, 18, 17, 2, '#e1d9ee'); R(26, 9, 17, 11, '#ffffff'); R(26, 18, 17, 2, '#e1d9ee');
    c.drawImage(S.heart('#f4a8cb'), 0, 0, 7, 6, 21, 32, 7, 6);
    R(5, 30, 4, 1, '#d9bbf0'); R(38, 36, 4, 1, '#d9bbf0');
  });
  def('nightstand', 16, 18, [1, 8, 14, 10], (c, R) => {
    R(4, 0, 8, 4, '#ffe8a8'); R(5, 0, 6, 1, '#fff6d0'); R(7, 4, 2, 3, '#7a5a3a');
    R(1, 6, 14, 12, '#b8825a'); R(1, 6, 14, 3, '#d9a577'); R(3, 11, 10, 5, '#a06f48'); R(7, 13, 2, 1, '#f2d675'); R(1, 17, 14, 1, '#7a5238');
    R(11, 6, 3, 2, '#fff'); R(12, 7, 2, 1, '#d66d91');
  });
  def('wardrobe', 32, 34, [0, 10, 32, 24], (c, R) => {
    R(0, 0, 32, 34, '#7a5238'); R(0, 0, 32, 4, '#92643f'); R(2, 4, 13, 28, '#b8825a'); R(17, 4, 13, 28, '#b8825a');
    R(3, 5, 11, 26, '#c48f64'); R(18, 5, 11, 26, '#c48f64'); R(12, 16, 2, 5, '#f2d675'); R(18, 16, 2, 5, '#f2d675'); R(0, 32, 32, 2, '#5c3d2a');
  });
  def('desk', 32, 26, [0, 8, 32, 18], (c, R) => {
    R(8, 0, 15, 9, '#cfd6e0'); R(9, 1, 13, 6, '#2b3550'); R(10, 2, 7, 1, '#7fb4ff'); R(10, 4, 10, 1, '#ff9fc9'); R(7, 9, 17, 2, '#aeb7c4');
    R(0, 8, 32, 8, '#e0b185'); R(0, 14, 32, 2, '#a06f48'); R(26, 7, 4, 5, '#f4a8cb'); R(27, 8, 2, 1, '#fff'); R(1, 9, 5, 3, '#fff'); R(2, 10, 3, 1, '#6aa6e8');
    R(0, 16, 32, 10, '#b8825a'); R(2, 18, 13, 6, '#a06f48'); R(17, 18, 13, 6, '#a06f48'); R(7, 20, 3, 1, '#f2d675'); R(22, 20, 3, 1, '#f2d675');
  });
  def('chair', 14, 16, [2, 8, 10, 8], (c, R) => {
    R(2, 0, 10, 8, '#8d5d3e'); R(3, 1, 8, 5, '#c9a8e8'); R(2, 8, 10, 4, '#b8825a'); R(2, 12, 2, 4, '#7a5238'); R(10, 12, 2, 4, '#7a5238');
  });
  def('bookshelf', 32, 34, [0, 8, 32, 26], (c, R) => {
    R(0, 0, 32, 34, '#8a5a3b'); R(2, 2, 28, 30, '#4d3324'); R(2, 12, 28, 2, '#8a5a3b'); R(2, 22, 28, 2, '#8a5a3b');
    [[3, 4, 12], [13, 4, 12], [23, 4, 12]].forEach(([y0], si) => {
      let x = 3; const sy = [3, 14, 24][si], hh = [9, 8, 8][si];
      for (let i = 0; i < 8; i++) { const w = 2 + (i % 3), h0 = hh - (i % 4); R(x, sy + (hh - h0), w, h0, BOOKC[(i + si * 3) % 8]); x += w + 1; if (x > 27) break; }
    });
    R(0, 32, 32, 2, '#5c3d2a');
  });
  def('plant', 16, 24, [3, 14, 10, 10], (c, R) => {
    R(2, 6, 5, 9, '#4f9e5f'); R(9, 3, 5, 12, '#5fb36d'); R(6, 0, 4, 15, '#6cc17a'); R(3, 8, 2, 4, '#7ad08a'); R(10, 5, 2, 5, '#7ad08a');
    R(3, 15, 10, 9, '#c97a54'); R(2, 15, 12, 2, '#e09468'); R(3, 22, 10, 2, '#a85f3e');
  });
  def('rug', 64, 44, null, (c, R) => {
    R(0, 2, 64, 40, '#e79bbd'); R(2, 4, 60, 36, '#f6c6da'); R(5, 7, 54, 30, '#fff0f5'); R(8, 10, 48, 24, '#f6c6da');
    for (let i = 0; i < 16; i++) { R(i * 4, 0, 2, 2, '#e79bbd'); R(i * 4, 42, 2, 2, '#e79bbd'); }
    c.drawImage(S.heart('#e8648f'), 0, 0, 7, 6, 28, 19, 7, 6);
  });
  def('rug2', 48, 32, null, (c, R) => {
    R(0, 0, 48, 32, '#a79bd6'); R(2, 2, 44, 28, '#c8bff0'); R(5, 5, 38, 22, '#e9e4ff'); R(8, 8, 32, 16, '#c8bff0');
  });
  def('sofa', 64, 30, [0, 10, 64, 20], (c, R) => {
    R(0, 4, 64, 26, '#7e6cc0'); R(2, 0, 60, 12, '#9a89d8'); R(2, 12, 60, 12, '#8e7dd0'); R(0, 8, 8, 22, '#6d5cb0'); R(56, 8, 8, 22, '#6d5cb0');
    R(8, 14, 24, 10, '#a595e2'); R(32, 14, 24, 10, '#a595e2'); R(32, 12, 1, 12, '#7e6cc0');
    R(10, 2, 10, 8, '#f4a8cb'); R(44, 2, 10, 8, '#ffe28a'); R(2, 28, 4, 2, '#4d3a7a'); R(58, 28, 4, 2, '#4d3a7a');
  });
  def('coffeetable', 32, 16, [2, 3, 28, 13], (c, R) => {
    R(2, 2, 28, 10, '#d9a577'); R(2, 2, 28, 2, '#ecc59b'); R(2, 12, 28, 3, '#8d5d3e'); R(4, 14, 2, 2, '#6f472f'); R(26, 14, 2, 2, '#6f472f');
    R(6, 4, 8, 5, '#f4a8cb'); R(8, 5, 4, 1, '#fff'); R(20, 4, 6, 5, '#fff'); R(21, 5, 4, 1, '#c9a8e8');
  });
  def('tv', 48, 26, [0, 10, 48, 16], (c, R) => {
    R(8, 0, 32, 18, '#25262f'); R(9, 1, 30, 14, '#101420'); R(12, 3, 24, 2, '#1c2236'); R(18, 8, 12, 1, '#3a4260'); R(34, 14, 3, 1, '#7aff9a');
    R(20, 18, 8, 2, '#3a3b46'); R(0, 20, 48, 6, '#8d5d3e'); R(0, 20, 48, 2, '#b8825a'); R(2, 23, 20, 3, '#6f472f'); R(26, 23, 20, 3, '#6f472f');
  });
  def('coat', 18, 30, [3, 20, 12, 10], (c, R) => {
    R(8, 0, 2, 26, '#7a5238'); R(2, 2, 14, 2, '#7a5238'); R(1, 1, 3, 3, '#f2d675'); R(14, 1, 3, 3, '#f2d675');
    R(3, 4, 12, 15, '#5aa0a8'); R(2, 5, 3, 11, '#4e8f97'); R(13, 5, 3, 11, '#4e8f97'); R(7, 4, 4, 15, '#4e8f97'); R(4, 19, 10, 1, '#3d7279');
    R(5, 12, 3, 4, '#3d7279'); R(5, 26, 8, 4, '#6f472f'); R(3, 28, 12, 2, '#5c3d2a');
  });
  def('fridge', 20, 34, [0, 10, 20, 24], (c, R) => {
    R(0, 0, 20, 34, '#dfe8f0'); R(1, 1, 18, 11, '#f4f8fb'); R(1, 14, 18, 18, '#f4f8fb'); R(0, 12, 20, 2, '#aab8c6');
    R(15, 4, 2, 6, '#8d9aab'); R(15, 17, 2, 8, '#8d9aab'); R(3, 4, 5, 5, '#f4a8cb'); R(4, 5, 3, 3, '#fff'); R(0, 32, 20, 2, '#aab8c6');
  });
  def('counter', 32, 22, [0, 6, 32, 16], (c, R) => {
    R(0, 4, 32, 6, '#e8e2d6'); R(0, 4, 32, 1, '#fff'); R(0, 10, 32, 12, '#b8825a'); R(2, 12, 13, 8, '#a06f48'); R(17, 12, 13, 8, '#a06f48'); R(7, 15, 3, 1, '#f2d675'); R(22, 15, 3, 1, '#f2d675');
    R(4, 0, 8, 4, '#cfd6e0'); R(6, 1, 4, 2, '#7fb4ff'); R(10, 0, 2, 2, '#8d9aab');
  });
  def('stove', 32, 22, [0, 6, 32, 16], (c, R) => {
    R(0, 4, 32, 18, '#cfd6e0'); R(0, 4, 32, 6, '#4b4f5e'); R(5, 5, 8, 4, '#2f3340'); R(18, 5, 8, 4, '#2f3340'); R(7, 6, 4, 2, '#c4474a'); R(20, 6, 4, 2, '#7a7e8c');
    R(2, 12, 28, 8, '#aab4c2'); R(4, 13, 24, 6, '#3a3f4e'); R(6, 11, 20, 1, '#8d9aab'); R(10, 0, 8, 4, '#c97a54'); R(9, 3, 10, 1, '#e09468');
  });
  def('ktable', 34, 26, [2, 8, 30, 18], (c, R) => {
    R(0, 4, 34, 12, '#e8d3b3'); R(0, 4, 34, 2, '#f6e6c9'); R(0, 16, 34, 2, '#b99a70'); R(3, 18, 3, 8, '#8d5d3e'); R(28, 18, 3, 8, '#8d5d3e');
    R(14, 0, 6, 5, '#f4a8cb'); R(15, 0, 1, 3, '#7ad07f'); R(17, 1, 1, 3, '#7ad07f'); R(4, 7, 7, 4, '#fff'); R(23, 7, 7, 4, '#fff');
  });
  def('dogbed', 32, 20, null, (c, R) => {
    R(0, 2, 32, 18, '#c97a54'); R(2, 4, 28, 14, '#e8a07a'); R(5, 7, 22, 8, '#f8d9c4'); R(8, 9, 16, 3, '#fff0e4');
    c.drawImage(S.heart('#e8648f'), 0, 0, 7, 6, 13, 8, 7, 6);
    for (let i = 0; i < 8; i++) R(i * 4 + 1, 0, 3, 2, '#c97a54');
  });
  def('bowls', 20, 9, null, (c, R) => {
    R(1, 2, 8, 6, '#6aa6e8'); R(2, 1, 6, 2, '#2b3550'); R(3, 3, 4, 1, '#8ccaf0'); R(11, 2, 8, 6, '#e86a8a'); R(12, 1, 6, 2, '#2b3550'); R(13, 2, 4, 1, '#8a5a3b'); R(14, 3, 2, 1, '#6b4228');
  });
  def('ball', 8, 8, null, (c, R) => { R(1, 1, 6, 6, '#6aa6e8'); R(2, 0, 4, 8, '#6aa6e8'); R(0, 2, 8, 4, '#6aa6e8'); R(2, 2, 2, 2, '#b6d8ff'); R(4, 4, 3, 1, '#4a86c8'); });
  def('penfloor', 84, 70, null, (c, R) => {
    R(2, 6, 80, 62, '#e5d3a4'); for (let i = 0; i < 40; i++) { const hx = 6 + Math.floor(G.hash(i, 3, 1) * 70), hy = 10 + Math.floor(G.hash(i, 5, 2) * 52); R(hx, hy, 3, 1, i % 2 ? '#f0e2b8' : '#d1bd86'); }
    R(30, 40, 22, 14, '#f0e2b8'); R(32, 42, 18, 10, '#f7ecca'); R(14, 16, 8, 5, '#f7ecca');
  });
  /* fundo + laterais (atrás da Charlotte) */
  def('penback', 84, 70, [[0, 0, 84, 5], [0, 0, 5, 70], [79, 0, 5, 70]], (c, R) => {
    R(0, 0, 84, 5, '#a06f48'); R(0, 0, 84, 2, '#c48f64'); R(0, 5, 84, 1, '#7a5238');
    R(0, 0, 5, 66, '#a06f48'); R(79, 0, 5, 66, '#a06f48'); R(0, 0, 2, 66, '#c48f64'); R(79, 0, 2, 66, '#c48f64');
    for (let i = 0; i < 6; i++) R(14 * i + 4, 0, 3, 8, '#7a5238');
    R(0, 0, 6, 8, '#7a5238'); R(78, 0, 6, 8, '#7a5238');
  });
  /* frente com a entradinha (na frente da Charlotte) */
  def('penfront', 84, 70, [[0, 64, 30, 6], [54, 64, 30, 6]], (c, R) => {
    R(0, 64, 30, 6, '#8d5d3e'); R(0, 64, 30, 2, '#b8825a'); R(54, 64, 30, 6, '#8d5d3e'); R(54, 64, 30, 2, '#b8825a');
    R(0, 58, 6, 12, '#7a5238'); R(26, 58, 4, 12, '#7a5238'); R(54, 58, 4, 12, '#7a5238'); R(78, 58, 6, 12, '#7a5238'); R(14, 62, 3, 8, '#7a5238'); R(68, 62, 3, 8, '#7a5238');
  });
  def('poster', 14, 16, null, (c, R) => {
    R(0, 0, 14, 16, '#f6f0e0'); R(0, 0, 14, 1, '#d4c8b4'); R(0, 15, 14, 1, '#d4c8b4'); R(5, 2, 4, 4, '#fff'); R(6, 4, 1, 1, '#2b2330'); R(8, 4, 1, 1, '#2b2330'); R(6, 6, 2, 1, '#e9e3d3');
    R(6, 7, 2, 4, '#e9e3d3'); R(4, 8, 6, 1, '#e9e3d3'); R(4, 10, 6, 1, '#e9e3d3'); R(5, 11, 4, 2, '#e9e3d3'); R(5, 13, 1, 2, '#e9e3d3'); R(8, 13, 1, 2, '#e9e3d3'); R(1, 1, 2, 1, '#e86a8a');
  });
  def('window', 16, 16, null, (c, R) => {
    R(0, 0, 16, 14, '#fff3e0'); R(1, 1, 14, 12, '#9bd8f0'); R(1, 1, 14, 5, '#bfe9f8'); R(7, 1, 2, 12, '#fff3e0'); R(1, 6, 14, 1, '#fff3e0'); R(3, 3, 3, 1, '#fff'); R(10, 8, 3, 1, '#fff'); R(0, 13, 16, 2, '#c9a47a');
  });
  def('photo', 12, 12, null, (c, R) => {
    R(0, 0, 12, 12, '#a06f48'); R(1, 1, 10, 10, '#fff3e0'); R(3, 3, 2, 2, '#2b1e2a'); R(7, 3, 2, 2, '#8a5a3b'); R(3, 5, 2, 4, '#7a63b8'); R(7, 5, 2, 4, '#f3e7d6');
    c.drawImage(S.heart('#e8648f'), 0, 0, 7, 6, 3, 0, 5, 4);
  });
  def('pawsign', 16, 14, null, (c, R) => {
    R(0, 0, 16, 14, '#8d5d3e'); R(1, 1, 14, 12, '#f6e6c9'); R(6, 7, 4, 4, '#a56a3b'); R(4, 5, 2, 2, '#a56a3b'); R(7, 3, 2, 2, '#a56a3b'); R(10, 5, 2, 2, '#a56a3b');
  });
  def('mat', 32, 16, null, (c, R) => { R(0, 0, 32, 16, '#7a63b8'); R(2, 2, 28, 12, '#9a89d8'); R(5, 5, 22, 6, '#c8bff0'); c.drawImage(S.heart('#fff'), 0, 0, 7, 6, 13, 5, 7, 6); });
  def('moto', 34, 22, [2, 9, 30, 13], (c, R) => { c.drawImage(S.moto('left'), 1, 3); });
  def('helmet', 16, 14, null, (c, R) => { R(2, 2, 12, 10, '#f8fafc'); R(3, 1, 10, 2, '#fff'); R(2, 7, 12, 4, '#25262f'); R(3, 8, 10, 2, '#7fb4ff'); R(5, 5, 6, 1, '#4c7fd1'); R(6, 12, 4, 2, '#8d9aab'); });
  def('tools', 32, 18, null, (c, R) => {
    R(0, 0, 32, 16, '#8d9aab'); R(0, 0, 32, 2, '#aab8c6');
    for (let i = 0; i < 8; i++) { R(i * 4 + 1, 3, 2, 8, BOOKC[i]); R(i * 4 + 1, 11, 2, 2, '#4a3340'); }
    R(0, 14, 32, 2, '#6f7a8a');
  });
  def('toolbench', 36, 26, [0, 8, 36, 18], (c, R) => {
    R(0, 4, 36, 6, '#b8825a'); R(0, 4, 36, 2, '#d9a577'); R(2, 10, 32, 14, '#8d5d3e'); R(4, 12, 14, 10, '#a06f48'); R(20, 12, 14, 10, '#a06f48'); R(9, 16, 4, 1, '#f2d675'); R(25, 16, 4, 1, '#f2d675');
    R(4, 0, 6, 4, '#c4474a'); R(5, 1, 4, 1, '#e8686b'); R(22, 1, 10, 3, '#8d9aab'); R(2, 24, 3, 2, '#5c3d2a'); R(31, 24, 3, 2, '#5c3d2a');
  });
  def('tires', 18, 20, [1, 6, 16, 14], (c, R) => {
    R(1, 12, 16, 8, '#25262f'); R(3, 14, 12, 4, '#3a3b46'); R(2, 4, 14, 8, '#2f3039'); R(5, 6, 8, 4, '#4a4b58'); R(3, 5, 12, 1, '#555667');
  });
  def('gdoorlabel', 128, 14, null, (c, R) => { R(2, 2, 124, 10, '#aab3c2'); R(4, 4, 120, 6, '#cfd6e0'); for (let i = 0; i < 8; i++) R(10 + i * 14, 5, 8, 4, '#aab3c2'); });
  def('shoes', 20, 10, [0, 2, 20, 8], (c, R) => { R(0, 3, 20, 7, '#a06f48'); R(0, 3, 20, 2, '#c48f64'); R(2, 0, 6, 4, '#e86a8a'); R(11, 0, 6, 4, '#6aa6e8'); });
  def('mirror', 14, 16, null, (c, R) => { R(0, 0, 14, 16, '#a06f48'); R(2, 2, 10, 12, '#bfe9f8'); R(3, 3, 3, 8, '#e3f6fd'); R(10, 12, 1, 1, '#fff'); });
  def('clock', 12, 12, null, (c, R) => { R(1, 0, 10, 12, '#f4a8cb'); R(2, 1, 8, 10, '#fff'); R(6, 3, 1, 4, '#2b2330'); R(6, 6, 3, 1, '#2b2330'); });

  /* ---------- estrada ---------- */
  def('tree', 34, 44, [10, 30, 14, 12], (c, R) => {
    R(12, 28, 10, 16, '#7a4e38'); R(14, 28, 3, 16, '#92614a'); R(10, 40, 14, 4, '#6a4230');
    R(3, 12, 28, 20, '#2f7a52'); R(7, 4, 20, 18, '#3f8f5f'); R(10, 0, 14, 12, '#4ea06a'); R(0, 18, 8, 10, '#2f7a52'); R(26, 18, 8, 10, '#2f7a52');
    R(9, 8, 5, 3, '#7cc47e'); R(18, 14, 5, 3, '#6bb673'); R(6, 20, 4, 3, '#5aa866'); R(21, 24, 6, 3, '#276b47'); R(12, 26, 10, 3, '#276b47');
    R(15, 5, 3, 3, '#e86a8a'); R(9, 17, 3, 3, '#f4a9c9'); R(23, 12, 3, 3, '#ffe28a');
  });
  def('pine', 26, 40, [8, 28, 10, 10], (c, R) => {
    R(10, 30, 6, 10, '#6a4230'); R(3, 22, 20, 10, '#2c6e4a'); R(5, 14, 16, 10, '#368158'); R(8, 7, 10, 9, '#3f9166'); R(11, 1, 4, 8, '#4aa174'); R(7, 24, 4, 2, '#4aa174'); R(14, 17, 3, 2, '#5ab383');
  });
  def('bush', 18, 14, [1, 6, 16, 8], (c, R) => {
    R(2, 3, 14, 9, '#3f8f5f'); R(0, 5, 18, 6, '#3f8f5f'); R(4, 0, 10, 6, '#4ea06a'); R(3, 4, 4, 2, '#7cc47e'); R(11, 7, 3, 2, '#2f7a52'); R(7, 3, 2, 2, '#f4a9c9'); R(13, 5, 2, 2, '#fff'); R(2, 8, 2, 2, '#ffe28a'); R(1, 11, 16, 2, '#2f7a52');
  });
  def('rock', 14, 10, [1, 3, 12, 7], (c, R) => { R(2, 2, 10, 7, '#9a9aa8'); R(0, 4, 14, 5, '#9a9aa8'); R(3, 0, 6, 4, '#aeaebc'); R(4, 3, 3, 2, '#c4c4d0'); R(0, 8, 14, 2, '#76768a'); });
  def('cone', 10, 14, [1, 6, 8, 8], (c, R) => { R(4, 0, 2, 3, '#ff8a3c'); R(3, 3, 4, 3, '#ff8a3c'); R(3, 4, 4, 1, '#fff'); R(2, 6, 6, 3, '#ff8a3c'); R(2, 7, 6, 1, '#fff'); R(0, 10, 10, 3, '#4a4c5e'); R(1, 9, 8, 1, '#ff6a1c'); });
  def('puddle', 26, 12, null, (c, R) => { R(3, 2, 20, 8, '#6ab8e8'); R(0, 4, 26, 4, '#6ab8e8'); R(5, 3, 8, 1, '#a7dcf7'); R(15, 7, 6, 1, '#4a96cc'); R(2, 5, 3, 1, '#a7dcf7'); }, false);
  def('sign', 16, 26, [4, 16, 8, 10], (c, R) => {
    R(7, 10, 2, 16, '#8d5d3e'); R(1, 0, 14, 11, '#f6e6c9'); R(1, 0, 14, 1, '#a06f48'); R(1, 10, 14, 1, '#a06f48'); R(1, 0, 1, 11, '#a06f48'); R(14, 0, 1, 11, '#a06f48');
    R(3, 3, 10, 1, '#8d5d3e'); R(3, 5, 8, 1, '#8d5d3e'); R(3, 7, 9, 1, '#8d5d3e'); R(11, 4, 3, 2, '#e8648f');
  });
  def('house_ext', 72, 62, [0, 26, 72, 36], (c, R) => {
    R(0, 20, 72, 42, '#f7e8d2'); R(0, 20, 72, 3, '#fff5e6'); R(0, 59, 72, 3, '#b99a70');
    R(-2, 6, 76, 16, '#c9605c'); R(2, 2, 68, 8, '#d9726d'); R(8, 0, 56, 4, '#e0847f'); for (let i = 0; i < 12; i++) R(i * 6 + 2, 8, 2, 12, '#b04f4b');
    R(6, 32, 18, 16, '#9bd8f0'); R(8, 34, 14, 12, '#bfe9f8'); R(14, 32, 2, 16, '#f7e8d2'); R(6, 48, 18, 2, '#a06f48');
    R(48, 32, 18, 16, '#9bd8f0'); R(50, 34, 14, 12, '#bfe9f8'); R(56, 32, 2, 16, '#f7e8d2'); R(48, 48, 18, 2, '#a06f48');
    R(29, 36, 14, 24, '#8d5d3e'); R(31, 38, 10, 20, '#a06f48'); R(38, 48, 2, 2, '#f2d675');
    R(4, 52, 6, 6, '#e86a8a'); R(54, 52, 6, 6, '#f4a9c9'); R(3, 56, 8, 3, '#3f8f5f'); R(53, 56, 8, 3, '#3f8f5f');
  });
  def('garage_ext', 60, 50, [0, 14, 60, 36], (c, R) => {
    R(0, 10, 60, 40, '#e8e2d6'); R(0, 4, 62, 8, '#8a6f9e'); R(2, 0, 58, 6, '#9c82b3');
    R(6, 18, 48, 32, '#dfe3ec'); for (let i = 0; i < 7; i++) { R(6, 22 + i * 4, 48, 1, '#b7bdcc'); }
    R(6, 18, 48, 1, '#b7bdcc'); R(6, 18, 2, 32, '#b7bdcc'); R(52, 18, 2, 32, '#b7bdcc'); R(26, 30, 8, 2, '#8d9aab');
  });
  def('busstop', 38, 32, [0, 10, 38, 22], (c, R) => {
    R(0, 0, 38, 6, '#6aa6e8'); R(0, 0, 38, 2, '#8ac0f2'); R(2, 6, 2, 24, '#8d9aab'); R(34, 6, 2, 24, '#8d9aab'); R(4, 8, 30, 14, '#bfe9f8'); R(6, 10, 8, 2, '#fff');
    R(6, 22, 26, 4, '#a06f48'); R(6, 22, 26, 1, '#c48f64'); R(8, 26, 2, 4, '#7a5238'); R(28, 26, 2, 4, '#7a5238'); R(14, 2, 10, 2, '#fff');
  });
  def('fence', 16, 12, [0, 5, 16, 7], (c, R) => { R(0, 3, 16, 2, '#c48f64'); R(0, 8, 16, 2, '#c48f64'); R(1, 0, 3, 12, '#a06f48'); R(12, 0, 3, 12, '#a06f48'); R(1, 0, 3, 1, '#d9a577'); R(12, 0, 3, 1, '#d9a577'); });
  def('brokencar', 46, 26, [0, 8, 46, 18], (c, R) => {
    R(2, 12, 42, 10, '#6aa6e8'); R(8, 4, 28, 10, '#6aa6e8'); R(10, 6, 10, 6, '#bfe9f8'); R(22, 6, 12, 6, '#bfe9f8'); R(2, 18, 42, 3, '#4a86c8');
    R(6, 20, 9, 6, '#25262f'); R(31, 20, 9, 6, '#25262f'); R(8, 22, 5, 3, '#b4bccb'); R(33, 22, 5, 3, '#b4bccb'); R(0, 14, 3, 4, '#ffe9a8');
    R(12, 2, 3, 2, '#f4a9c9'); R(15, 1, 3, 3, '#fff'); R(18, 2, 3, 2, '#ffe28a'); R(21, 1, 3, 3, '#f4a9c9'); R(14, 3, 8, 1, '#4f9e5f');
  });
  def('haybale', 18, 14, [0, 4, 18, 10], (c, R) => { R(0, 2, 18, 12, '#e5c36a'); R(0, 2, 18, 2, '#f2d98a'); R(5, 2, 1, 12, '#c9a24a'); R(12, 2, 1, 12, '#c9a24a'); R(2, 7, 14, 1, '#c9a24a'); });
  def('lamp', 10, 36, [3, 28, 4, 8], (c, R) => { R(4, 4, 2, 32, '#4a4c5e'); R(2, 0, 6, 5, '#ffe9a8'); R(3, 1, 4, 2, '#fff6cf'); R(1, 5, 8, 1, '#4a4c5e'); R(2, 34, 6, 2, '#3a3b46'); });
  def('flowerbed', 24, 12, null, (c, R) => { R(0, 4, 24, 8, '#8a5a3b'); for (let i = 0; i < 8; i++) { R(i * 3 + 1, 1 + (i % 2) * 2, 2, 2, ['#f4a9c9', '#fff', '#ffe28a', '#b79ae0'][i % 4]); R(i * 3 + 1, 3 + (i % 2) * 2, 1, 3, '#4f9e5f'); } });
  def('pond_lily', 14, 8, null, (c, R) => { R(1, 2, 12, 5, '#4f9e5f'); R(3, 1, 8, 2, '#6cc17a'); R(6, 0, 3, 2, '#f4a9c9'); R(7, 1, 1, 1, '#ffe28a'); });
  def('gate_l', 22, 44, [3, 24, 16, 20], (c, R) => { R(0, 0, 22, 8, '#c9605c'); R(2, 8, 18, 36, '#e8e2d6'); R(4, 10, 14, 4, '#cfd6e0'); R(0, 40, 22, 4, '#a89c88'); R(8, 16, 6, 6, '#f4a9c9'); });
  def('gate_arch', 160, 30, null, (c, R) => {
    R(0, 0, 160, 30, '#0000'); R(0, 6, 160, 22, '#8d5d3e'); R(0, 6, 160, 3, '#b8825a'); R(2, 10, 156, 16, '#a06f48');
    R(6, 12, 148, 12, '#f6e6c9'); R(6, 12, 148, 1, '#c9b78f'); R(6, 23, 148, 1, '#c9b78f');
    R(8, 0, 144, 6, '#6aa6e8'); R(8, 0, 144, 2, '#8ac0f2'); for (let i = 0; i < 18; i++) { R(12 + i * 8, 8, 4, 2, ['#f4a9c9', '#ffe28a', '#fff'][i % 3]); }
  });
  def('pole', 90, 12, null, (c, R) => { for (let i = 0; i < 9; i++) R(i * 10, 3, 10, 6, i % 2 ? '#ff5a4a' : '#ffffff'); R(0, 2, 90, 1, '#ddd'); R(0, 9, 90, 1, '#bbb'); R(0, 0, 6, 12, '#4a4c5e'); });

  /* ---------- pub ---------- */
  def('bar', 112, 28, [0, 8, 112, 20], (c, R) => {
    R(0, 4, 112, 8, '#9d684d'); R(0, 4, 112, 2, '#c48f64'); R(0, 12, 112, 16, '#6e4635'); for (let i = 0; i < 14; i++) R(i * 8 + 2, 14, 4, 11, '#7e5240');
    R(0, 26, 112, 2, '#4a2e22');
    [14, 44, 74].forEach((x, i) => { R(x, 0, 3, 6, '#cfd6e0'); R(x - 2, 0, 7, 2, '#aab3c2'); R(x + 1, 6, 1, 2, '#f2c94c'); });
    R(96, 0, 5, 6, '#f6e3a1'); R(96, 0, 5, 2, '#fff'); R(88, 1, 5, 5, '#f2c94c'); R(88, 1, 5, 1, '#fff');
  });
  def('backbar', 112, 16, null, (c, R) => {
    R(0, 0, 112, 16, '#4d3040'); R(2, 6, 108, 1, '#7e5240'); R(2, 13, 108, 2, '#7e5240');
    for (let i = 0; i < 18; i++) { const col = ['#3e8e5a', '#b66d22', '#d1a02a', '#6a3a86', '#3d6fa3'][i % 5]; R(4 + i * 6, 0 + 1, 3, 5, col); R(5 + i * 6, 0, 1, 1, '#ccc'); R(4 + i * 6, 8, 3, 5, col); R(5 + i * 6, 7, 1, 1, '#ccc'); }
  });
  def('stool', 12, 16, [1, 8, 10, 8], (c, R) => { R(1, 0, 10, 6, '#c4474a'); R(1, 0, 10, 2, '#e8686b'); R(5, 6, 2, 8, '#6a6a7a'); R(2, 13, 8, 2, '#4a4a58'); });
  def('table', 30, 24, [3, 8, 24, 16], (c, R) => {
    R(2, 4, 26, 12, '#b5754f'); R(0, 6, 30, 8, '#b5754f'); R(3, 3, 24, 3, '#d49a6c'); R(2, 14, 26, 2, '#7a4a30'); R(12, 16, 6, 8, '#7a4a30'); R(8, 22, 14, 2, '#5c3822');
    R(6, 6, 4, 5, '#f6e3a1'); R(6, 6, 4, 2, '#fff'); R(19, 7, 4, 4, '#e8a52a'); R(19, 7, 4, 1, '#fff');
  });
  def('table_rafa', 30, 24, [3, 8, 24, 16], (c, R) => {
    R(2, 4, 26, 12, '#b5754f'); R(0, 6, 30, 8, '#b5754f'); R(3, 3, 24, 3, '#d49a6c'); R(2, 14, 26, 2, '#7a4a30'); R(12, 16, 6, 8, '#7a4a30'); R(8, 22, 14, 2, '#5c3822');
    R(4, 5, 5, 6, '#f6e3a1'); R(4, 5, 5, 2, '#fff'); R(11, 6, 8, 5, '#f6e7d2'); R(12, 7, 6, 1, '#d66d91'); R(22, 5, 5, 6, '#e8a52a'); R(22, 5, 5, 2, '#fff'); R(14, 3, 2, 3, '#ff7aa8');
  });
  def('pubchair', 12, 16, [1, 8, 10, 8], (c, R) => { R(1, 0, 10, 8, '#7a4a30'); R(2, 1, 8, 5, '#a8613c'); R(1, 8, 10, 3, '#8d5538'); R(1, 11, 2, 5, '#5c3822'); R(9, 11, 2, 5, '#5c3822'); });
  def('barrel', 18, 22, [1, 8, 16, 14], (c, R) => { R(1, 2, 16, 18, '#9d684d'); R(3, 0, 12, 4, '#b5754f'); R(0, 6, 18, 2, '#4a4a58'); R(0, 14, 18, 2, '#4a4a58'); R(5, 2, 1, 18, '#7e5240'); R(12, 2, 1, 18, '#7e5240'); R(3, 20, 12, 2, '#5c3822'); });
  def('crate', 18, 18, [0, 4, 18, 14], (c, R) => { R(0, 2, 18, 16, '#c48f64'); R(0, 2, 18, 2, '#d9a577'); R(0, 2, 2, 16, '#8d5d3e'); R(16, 2, 2, 16, '#8d5d3e'); R(0, 9, 18, 2, '#8d5d3e'); R(0, 16, 18, 2, '#8d5d3e'); R(6, 5, 6, 3, '#f6e3a1'); });
  def('jukebox', 22, 32, [1, 10, 20, 22], (c, R) => {
    R(1, 4, 20, 28, '#c4474a'); R(3, 0, 16, 8, '#e8686b'); R(5, 2, 12, 4, '#ffe9a8'); R(4, 9, 14, 12, '#25262f'); R(5, 10, 12, 10, '#f6e3a1'); R(7, 12, 8, 1, '#c4474a'); R(7, 15, 8, 1, '#6aa6e8'); R(7, 17, 6, 1, '#c4474a');
    R(4, 23, 14, 6, '#7e1f23'); R(9, 25, 4, 2, '#f2d675'); R(1, 30, 20, 2, '#5a1418');
  });
  def('dart', 14, 14, null, (c, R) => { R(0, 0, 14, 14, '#25262f'); R(1, 1, 12, 12, '#c4474a'); R(2, 2, 10, 10, '#f6e3a1'); R(4, 4, 6, 6, '#3e8e5a'); R(5, 5, 4, 4, '#c4474a'); R(6, 6, 2, 2, '#25262f'); R(9, 3, 3, 1, '#fff'); });
  def('chalk', 34, 16, null, (c, R) => {
    R(0, 0, 34, 16, '#8d5d3e'); R(1, 1, 32, 14, '#2f3a36'); R(3, 3, 10, 1, '#fff'); R(3, 6, 14, 1, '#f4a9c9'); R(3, 9, 12, 1, '#ffe28a'); R(3, 12, 8, 1, '#8ccaf0'); R(22, 4, 8, 8, '#2f3a36'); c.drawImage(S.heart('#f4a9c9'), 0, 0, 7, 6, 23, 5, 7, 6);
  });
  def('rt166', 56, 18, null, (c, R, t) => {
    const f = 0.85 + 0.15 * Math.sin((t || 0) * 5.2);
    R(0, 0, 56, 18, '#1b1224'); R(1, 1, 54, 16, '#2c1d38');
    c.globalAlpha = f; R(3, 3, 50, 12, '#7a1f4f'); R(4, 4, 48, 10, '#ff4f9a'); c.globalAlpha = 1; R(6, 6, 44, 6, '#1b1224');
    c.globalAlpha = f; const L = { R: [[0, 0, 4, 1], [0, 0, 1, 6], [3, 0, 1, 3], [0, 3, 4, 1], [2, 3, 2, 3]], T: [[0, 0, 5, 1], [2, 0, 1, 6]], '1': [[1, 0, 1, 6], [0, 1, 1, 1], [0, 5, 3, 1]], '6': [[0, 0, 4, 1], [0, 0, 1, 6], [0, 5, 4, 1], [3, 3, 1, 3], [0, 3, 4, 1]] };
    let x = 8; 'RT166'.split('').forEach((ch) => { (L[ch] || []).forEach(([a, b, w, h]) => R(x + a, 6 + b, w, h, '#ffe2f0')); x += 8; });
    c.globalAlpha = 1;
  }, true);
  def('curtain', 20, 36, null, (c, R, t) => {
    R(0, 0, 20, 36, '#4a1d5e'); R(1, 0, 18, 4, '#7a2f8e'); for (let i = 0; i < 5; i++) R(i * 4, 4, 2, 32, i % 2 ? '#6a2f84' : '#8a3fa4');
    R(0, 4, 4, 32, '#3a1450'); R(16, 4, 4, 32, '#3a1450'); R(6, 8, 8, 24, '#161026'); R(7, 9, 6, 22, '#2b2443');
    const g = 0.6 + 0.4 * Math.sin((t || 0) * 4); c.globalAlpha = g; R(6, 0, 8, 3, '#ff4f9a'); c.globalAlpha = 1;
  }, true);
  def('showsign', 26, 10, null, (c, R, t) => { R(0, 0, 26, 10, '#1b1224'); const g = 0.7 + 0.3 * Math.sin((t || 0) * 6); c.globalAlpha = g; R(2, 2, 22, 6, '#ffd45e'); c.globalAlpha = 1; R(4, 3, 18, 4, '#7a1f4f'); R(6, 4, 2, 2, '#fff'); R(10, 4, 4, 2, '#fff'); R(16, 4, 4, 2, '#fff'); });

  /* ---------- show ---------- */
  def('led', 144, 48, null, (c, R, t) => {
    t = t || 0;
    R(0, 0, 144, 48, '#0c0818'); R(3, 3, 138, 42, '#1a1030');
    const cols = ['#ff4f9a', '#b06ae8', '#6aa6e8', '#ffd45e'];
    for (let i = 0; i < 23; i++) {
      const h = 6 + Math.abs(Math.sin(t * 3 + i * 0.7)) * 24 + Math.abs(Math.sin(t * 5 + i)) * 6;
      R(7 + i * 6, 42 - h, 4, h, cols[(i + Math.floor(t * 2)) % 4]);
    }
    c.globalAlpha = 0.5 + 0.3 * Math.sin(t * 2); c.drawImage(S.heart('#fff'), 0, 0, 7, 6, 68, 6, 7, 6); c.globalAlpha = 1;
    for (let i = 0; i < 12; i++) R(4 + i * 12, 1, 4, 2, cols[(i + Math.floor(t * 4)) % 4]);
  }, true);
  def('speaker', 26, 42, [0, 18, 26, 24], (c, R) => {
    R(0, 0, 26, 42, '#1b1a26'); R(1, 1, 24, 40, '#2a2938'); R(4, 4, 18, 14, '#14131c'); R(7, 7, 12, 8, '#3a394c'); R(10, 10, 6, 2, '#555468');
    R(4, 22, 18, 16, '#14131c'); R(7, 25, 12, 10, '#3a394c'); R(10, 28, 6, 4, '#555468'); R(0, 40, 26, 2, '#0c0b12');
  });
  def('drums', 36, 30, [2, 12, 32, 18], (c, R) => {
    R(10, 12, 16, 14, '#c4474a'); R(10, 12, 16, 3, '#e8686b'); R(12, 15, 12, 1, '#fff'); R(0, 10, 10, 3, '#f2c94c'); R(26, 10, 10, 3, '#f2c94c'); R(2, 13, 1, 12, '#8d9aab'); R(33, 13, 1, 12, '#8d9aab');
    R(2, 20, 7, 5, '#6aa6e8'); R(28, 20, 7, 5, '#6aa6e8'); R(14, 24, 8, 6, '#2b2938'); R(8, 4, 6, 8, '#fff'); R(22, 4, 6, 8, '#fff');
  });
  def('mic', 8, 24, null, (c, R) => { R(3, 4, 2, 18, '#4a4a58'); R(1, 0, 6, 5, '#aab3c2'); R(2, 1, 4, 2, '#cfd6e0'); R(0, 21, 8, 3, '#2b2938'); });
  def('mixer', 46, 26, [0, 8, 46, 18], (c, R, t) => {
    t = t || 0;
    R(0, 4, 46, 22, '#2b2938'); R(0, 4, 46, 2, '#4a4960'); R(2, 6, 42, 16, '#14131c');
    for (let i = 0; i < 12; i++) { R(4 + i * 3, 8, 1, 10, '#555468'); const y = 8 + Math.floor((Math.sin(t * 2 + i) + 1) * 3 + (i % 3)); R(3 + i * 3, y, 3, 2, ['#ff4f9a', '#6aa6e8', '#ffd45e', '#8ae86a'][i % 4]); }
    R(0, 22, 46, 4, '#14131c'); R(4, 0, 12, 4, '#cfd6e0'); R(6, 1, 8, 2, '#7fb4ff'); R(36, 0, 6, 4, '#aab3c2');
  }, true);
  def('merch', 44, 34, [0, 12, 44, 22], (c, R) => {
    R(0, 10, 44, 24, '#a06f48'); R(0, 10, 44, 3, '#c48f64'); R(2, 14, 40, 18, '#7a5238'); R(0, 0, 44, 10, '#ff4f9a'); for (let i = 0; i < 11; i++) R(i * 4, 0, 2, 10, '#fff');
    R(4, 16, 10, 10, '#f4a9c9'); R(18, 16, 10, 10, '#8ccaf0'); R(32, 16, 8, 10, '#ffe28a'); c.drawImage(S.heart('#fff'), 0, 0, 7, 6, 6, 18, 6, 5);
  });
  def('cooler', 20, 16, [0, 4, 20, 12], (c, R) => { R(0, 3, 20, 13, '#6aa6e8'); R(0, 3, 20, 4, '#fff'); R(0, 3, 20, 1, '#cfd6e0'); R(7, 1, 6, 3, '#4a86c8'); R(2, 10, 6, 3, '#8ccaf0'); });
  def('guitarcase', 26, 12, [0, 2, 26, 10], (c, R) => { R(0, 2, 26, 10, '#3b2f4a'); R(0, 2, 26, 2, '#55456a'); R(2, 5, 22, 5, '#2b2238'); R(21, 6, 3, 3, '#f2c94c'); R(0, 10, 26, 2, '#1b1424'); });
  def('bag', 14, 14, [0, 4, 14, 10], (c, R) => { R(1, 4, 12, 10, '#e86a8a'); R(2, 0, 10, 5, '#b04865'); R(4, 1, 6, 2, '#e86a8a'); R(1, 6, 12, 1, '#f4a9c9'); R(5, 8, 4, 3, '#ffe28a'); });
  def('exitdoor', 26, 30, null, (c, R, t) => { R(0, 0, 26, 30, '#25222f'); R(2, 2, 22, 28, '#4a4560'); R(4, 4, 18, 26, '#2b2643'); const g = 0.6 + 0.4 * Math.sin((t || 0) * 5); c.globalAlpha = g; R(4, 0, 18, 4, '#7aff9a'); c.globalAlpha = 1; R(9, 1, 8, 2, '#0c3a1c'); R(8, 12, 10, 10, '#ffd45e'); R(10, 14, 6, 6, '#2b2643'); }, true);
  def('truss', 288, 10, null, (c, R, t) => { R(0, 3, 288, 4, '#4a4960'); R(0, 3, 288, 1, '#8a89a8'); for (let i = 0; i < 48; i++) { R(i * 6, 7, 3, 2, '#2b2938'); R(i * 6 + 3, 1, 3, 2, '#2b2938'); } });

  /* ---------- casamento ---------- */
  def('arch', 64, 62, null, (c, R, t) => {
    R(4, 14, 5, 48, '#fffaf0'); R(55, 14, 5, 48, '#fffaf0'); R(4, 14, 1, 48, '#e8dfd0'); R(55, 14, 1, 48, '#e8dfd0');
    for (let i = 0; i < 26; i++) { const x = 2 + i * 2.3, y = 2 + Math.abs(Math.sin(i * 0.13 * Math.PI)) * 0 + (i < 13 ? (13 - i) * 0.9 : (i - 13) * 0.9); const col = ['#f4a9c9', '#fff', '#ffe28a', '#e8648f', '#d9b8f0'][i % 5]; R(Math.round(x), Math.round(y), 5, 5, col); R(Math.round(x) + 1, Math.round(y) + 4, 3, 3, '#4f9e5f'); }
    for (let i = 0; i < 10; i++) { R(4 + (i % 2) * 2, 18 + i * 4, 4, 4, ['#f4a9c9', '#fff', '#e8648f'][i % 3]); R(54 + (i % 2) * 2, 18 + i * 4, 4, 4, ['#fff', '#f4a9c9', '#ffe28a'][i % 3]); }
    for (let i = 0; i < 8; i++) { R(4, 12 + i * 5, 3, 3, '#4f9e5f'); R(57, 12 + i * 5, 3, 3, '#4f9e5f'); }
    c.drawImage(S.heart('#e8648f'), 0, 0, 7, 6, 29, 0, 7, 6);
  });
  def('whitechair', 14, 18, [1, 8, 12, 10], (c, R) => { R(1, 0, 12, 10, '#ffffff'); R(1, 0, 12, 1, '#e8dfd0'); R(2, 2, 10, 6, '#f4ecf8'); R(1, 10, 12, 4, '#ffffff'); R(1, 13, 12, 1, '#d8cfc0'); R(2, 14, 2, 4, '#c8bfb0'); R(10, 14, 2, 4, '#c8bfb0'); R(5, 4, 4, 2, '#f4a9c9'); });
  def('lantern', 10, 22, [3, 14, 4, 8], (c, R, t) => { R(4, 0, 2, 4, '#4a4c5e'); R(1, 4, 8, 12, '#ffe9a8'); R(2, 5, 6, 10, '#fff6cf'); R(0, 3, 10, 2, '#6a4a2a'); R(0, 15, 10, 2, '#6a4a2a'); R(4, 17, 2, 5, '#6a4a2a'); }, false);
  def('petals', 24, 12, null, (c, R) => { for (let i = 0; i < 14; i++) R(Math.floor(G.hash(i, 1, 9) * 22), Math.floor(G.hash(i, 2, 9) * 10), 2, 2, ['#f4a9c9', '#fff', '#ffd1e2'][i % 3]); });
  def('altar', 30, 16, [0, 6, 30, 10], (c, R) => { R(0, 4, 30, 12, '#fffaf0'); R(0, 4, 30, 2, '#fff'); R(0, 14, 30, 2, '#e8dfd0'); R(10, 0, 4, 5, '#f4a9c9'); R(13, 1, 4, 4, '#fff'); R(5, 1, 3, 3, '#e8648f'); R(20, 1, 4, 4, '#ffe28a'); });

  S.drawProp = function (c, name, x, y, t) {
    const P = S.props[name];
    if (!P) return;
    if (P.dynamic) {
      c.save(); c.translate(Math.round(x), Math.round(y));
      P.draw(c, (a, b, w, h, col) => { c.fillStyle = col; c.fillRect(a, b, w, h); }, t);
      c.restore();
    } else {
      const k = 'prop|' + name;
      if (!S.cache[k]) S.cache[k] = mk(P.w, P.h, (cc, R) => P.draw(cc, R, 0));
      c.drawImage(S.cache[k], Math.round(x), Math.round(y));
    }
  };

  /* corações / pétalas / fogos usados por partículas */
  S.sprite = function (key) { return S.cache[key]; };
})();
