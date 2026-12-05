/*!
 * ShostaKid Pixel Mascot Zoo (mascots.js)
 * Standalone lightweight pixel mascot & habitat renderer for ShostaKid.github.io.
 *
 * License: GNU General Public License v3.0 (GPL-3.0-only)
 * Modified: 2026-12-05 — Extracted & adapted into a standalone web widget.
 *
 * Attribution & Upstream Credits (preserved pursuant to GPL-3.0 Section 7 & NOTICE):
 *   - Project: Obsidian Prism (https://github.com/RMvdesi/obsidian-prism)
 *     Author:  RMvdesi — Copyright (C) 2026 RMvdesi (GPL-3.0-only)
 *   - Upstream: 0DNANCY/agy-claude-style (https://github.com/0DNANCY/agy-claude-style)
 *     Copyright (c) 2026 0DNANCY (MIT License)
 *   - Upstream: wp3171216237/dsh-TUI (https://github.com/wp3171216237/dsh-TUI)
 *     Copyright (c) 2026 chimney / @wp3171216237 (MIT License — Deepy whale reference)
 *
 * Non-Endorsement: Independent personal web adaptation; not affiliated with or
 * endorsed by RMvdesi, Anthropic, or Google LLC.
 */
(function (root) {
  'use strict';

  const { max, min, abs, floor, random, sin, PI } = Math;

  // ---------- 1. Palettes & Sprite Atlas ----------
  const decodePal = (s, base) => {
    const o = base ? { ...base } : {};
    for (const p of s.split(';')) {
      o[p[0]] = p[1] === 'r' ? p.slice(1) : '#' + p.slice(1);
    }
    return o;
  };

  const SHARED_PROP_PALETTE = decodePal(
    'k9c958c;wfbf8f1;cecdfc6;ga8a194;B5b8fb9;bcfe3ee;rcc4f45;ye8b64a;hrgba(20, 20, 19, 0.20);' +
    'd9a8e80;D6f8ca6;pef9aa6;n8b5e3c;l6a6158;e78716a;F9e3324;fc9642a;Ye0a23c;Vfff1dc;' +
    'mrgba(120, 112, 104, 0.55);G7dff9b;trgba(125, 255, 155, 0.38);Nff6bd6;urgba(255, 107, 214, 0.38);' +
    'Weffff3;Z232120;z756f69;A3d8bff;Ed6e8ff;C2753a8;irgba(80, 150, 255, 0.78);Irgba(80, 150, 255, 0.32);' +
    'Lff3b30;Hffd6d2;xb3312a;jrgba(255, 80, 60, 0.78);Jrgba(255, 80, 60, 0.32);Pd87e64;Mded6cc;Rff3b4f;' +
    'ac6d9f7;v788eac;K9b72f2;S3f7f5c'
  );

  const PALETTES = {};
  for (const row of (
    'clawd:1:#d97757;sbf684c;o141413;Od97757;qe8a88e;Qf1cbbb|' +
    'cat:1:#947fd6;s735eb5;o141413;ka89fc4;B6a8fd6;O947fd6;qb6a7e6;Qd9cff6|' +
    'shosta:1:#25222b;s3b3646;oFFE484;Wfaf4e6;Vd2c6b0;ge0bc56;Lrgba(200, 228, 255, 0.30);ke5c158;B6a8fd6;O25222b;q3b3646;Qfaf4e6|' +
    'dragon:1:#d7dfef;s95a1c2;o1e1936;Oc6cce6;qbfbde6;Qe2e1f7;Uedf1fc;Ta3a5d6;X818ab2|' +
    'whale:1:#4e6fff;s3450cf;o141413;O4e6fff;q86a2ff;Qc7d6ff;Ue5f0ff;Ta8cbff;X38bdf8|' +
    'cowboy:1:#d97757;sbf684c;o141413;H8b5e3c;Ra6744e;hrgba(20, 20, 19, 0.18)|' +
    'shades:1:#e0896b;sc16f53;o141413;G141413;g6d778a;wffffff;hrgba(20, 20, 19, 0.18)|' +
    'wizard:1:#8a74cf;s6a56aa;o141413;M5c4b9e;ye8b64a;bcfe3ee;hrgba(20, 20, 19, 0.18)'
  ).split('|')) {
    const [name, sh, spec] = row.split(':');
    PALETTES[name] = decodePal(spec, sh === '1' ? SHARED_PROP_PALETTE : null);
  }

  function mirrorFrame(fr, partW) {
    const w = max(...fr.rows.map((r) => r.length));
    const rows = fr.rows.map((r) => r.padEnd(w, '.').split('').reverse().join(''));
    return { rows, ox: partW - (fr.ox + w), oy: fr.oy, ...(fr.grounded ? { grounded: true } : null) };
  }

  const SPRITE_ATLAS_RAW =
    'c.shadow!w12=2,10,g:12h;w14=1,10,g:14h;w10=3,10,g:10h|' +
    'c.body!stand=2,0:12#*8;tall=2,-1:12#*9;squash=1,2:.12s./14#*6;squash2=1,4:.12s./14#*4;flat=2,7:12s/12#*2;turnL=2,0:11#s*8;turnR=~turnL;leanR=2,0:.12#*4/12#.*4;leanL=~leanR|' +
    'c.eyes!open=4,2:o6.o*2;openL=@open,3,2;openR=@open,5,2;half=4,3:o6.o;shut=3,3:oo6.oo;happy=3,2:.o6.o./o.o4.o.o;wide=3,2:oo6.oo*2;blink=3,3:ss6.ss;up=@open,4,1|' +
    'c.mouth!small=6,5:.ss.;yawn=6,5:4s/.ss.|' +
    'c.legs!stand=2,8:.#.#4.#.#.*2;crouch=2,9:.#.#4.#.#.;tuck=2,8:..#.#..#.#..*2;walkA=2,8:.#.s4.#.s./.#6.#3.;walkB=~walkA;flailA=2,8:#3.#..#3.#/#10.#;flailB=2,8:..#.#..#.#../4.#..#4.|' +
    'c.clawL!stub=0,5:##*2;front=0,5:ss*2;up=0,-2:##*2/#.;open=0,4:##/.#/##|' +
    'c.clawR!stub=14,5:##*2;front=14,5:ss*2;up=14,-2:##*2/.#;open=14,4:##/#./##;waveOut=14,-1:.##*2/#..;write1=@front,13,6;write2=@front|' +
    'k.ears!stand=2,-1:#10.#/##8.##;nod=@stand,2,0;loaf=@stand,2,2;airplane=0,0:##12.##/3#10.3#;twitchL=2,-1:11.#/##8.##;twitchR=~twitchL|' +
    'k.body!stand=2,1:12#*7;loaf=1,4:.12s./14#*5;stretch=2,0:s11#/12#*2/.11#*2/..10#/12#*2;turnL=2,1:11#s*7;turnR=~turnL;leanR=2,1:.12#*4/12#.*3;leanL=~leanR|' +
    'k.eyes!loafShut=3,6:oo6.oo;loafHalf=4,6:o6.o|' +
    'k.paws!none=0,0:;groom1=12,4:ss*2;groom2=@groom1,12,3;cheer=0,2:#14.#*2;up=0,-1:##12.##*2;write1=@groom1,13,5;write2=@groom1,14,6;upR=14,0:##*2|' +
    'k.tail!up=14,3:.s/.#*2/##;sway=14,3:.#*2/s#/#.;curl=14,4:##/.#/s#;loaf=14,6:.#*2/s#;puff=14,2:.#/##*2/s#/#.|' +
    'sh.wig!stand=0,-3:..#.3W..3W.#../.WW#3WVV3W#WW./WV5WVV5WVW/WWV10WVWW/WVW10.WVW/VWW10.WWV/WVW10.WVW/VWW10.WWV/.VW10.WV./..V10.V../6.4W6.;loaf=0,0:..#.3W..3W.#../.WW#3WVV3W#WW./WV5WVV5WVW/WWV10WVWW/WVW10.WVW/VWW10.WWV/.VW10.WV./6.4W6.|' +
    'sh.glasses!stand=2,2:.3g4.3g./gL.L4gL.Lg/gL.Lg..gL.Lg/.3g4.3g.;loaf=2,5:.3g4.3g./gL.L4gL.Lg/gL.Lg..gL.Lg/.3g4.3g.|' +
    'd.ears!stand=1,-1:.T12.T./..XT8.TX..;nod=@stand,1,0;loaf=@stand,1,0;airplane=1,-1:T14.T/.XT10.TX.;twitchL=1,-1:.E12.T./..XT8.TX..;twitchR=~twitchL,1,-1|' +
    'd.body!stand=2,1:12#*4/3#6U3#/3#6q3#/3#6U3#;squash=1,2:.12s./14#*2/4#6U4#/4#6q4#/4#6U4#;loaf=@squash;stretch=2,0:s11#/12#*2/.11#*2/..3#6U#/3#6q3#/3#6U3#;turnL=2,1:11#s*4/##6U3#s/##6q3#s/##6U3#s;turnR=~turnL;leanR=2,1:.12#*4/3#6U3#./3#6q3#./3#6U3#.;leanL=~leanR|' +
    'd.legs!stand=2,8:.##6.##.*2;crouch=2,9:.##6.##.;tuck=2,8:..##4.##..*2;walkA=2,8:.##6.ss./.##9.;walkB=~walkA;flailA=2,8:##8.##*2;flailB=2,8:..##4.##../3.##..##3.|' +
    'd.paws!none=0,2:X14.X/Xq12.qX/.X12.X.;cheer=0,0:X14.X/Xq12.qX/.XX10.XX.;up=-1,1:XX14.XX/Xqq12.qqX/.XX12.XX.|' +
    'd.tail!up=14,4:3.T/..XT/.##./##s.;sway=14,5:3.T/.##T/##s.;curl=14,6:.##T/##s.;loaf=@curl;puff=14,3:3.T/..#T/.##./##s.|' +
    'w.body!stand=2,1:.10#./12#*4/##8U##/#10U#/.#8U#./..8T..;squash=1,3:..10s../.12#./14#*2/##10U##/.#10U#./..10T..;loaf=2,4:.10s./12#*2/##8U##/#10U#/.10T.;stretch=2,0:.s9#./12#*4/##8U##/#10U#/.#8U#./..8T..;turnL=2,1:.9#s./11#s*4/#8U##s/10U#s/.8U#s./..8T..;turnR=~turnL;leanR=2,1:..10#/.12#*4/.##8U##/#10U#./.#8U#../..8T..;leanL=1,1:.10#../12#.*4/##8U##./.#10U#/..#8U#./..8T..|' +
    'w.paws!none=0,6:.s/ss;flap=0,5:ss/.s;cheer=0,4:ss12.ss/.s12.s.;up=@cheer,0,2|' +
    'w.tail!up=13,1:..#..#/..4#/3.##./..3#./.3#../##s3.;sway=13,2:3.#..#/..4#./..3#../.3#3./##s4.;curl=13,3:..#.#./..3#./.3#../##s3.;loaf=13,5:..#.#./.3#../##s3.;puff=13,0:..#..#/..4#/..3#./.3#../3#3./##s3.|' +
    'p!dragonFlame0=14,4:.f./YVf/.f.;dragonFlame1=14,3:..fF./.YVfF/VYYfF/.fF..;dragonFlame2=14,3:3.fF./.fYVfF/VYYfF./..fF..;' +
    'whaleSpout0=5,-3:.B..B./..AA../..BA../..AA..;whaleSpout1=4,-5:.B4.B./B.A..A.B/..AB.BA./3.AA3./3.BA3./3.AA3.;whaleSpout2=3,-5:..B4.B../.A6.A./B3.BB3.B/4.AA4./.B..BA..B./4.AA4.;' +
    'quill1=15,3:..B/.B./k..;quill2=@quill1,16,4;sheet=12,8:6c/ckk3c/6g;' +
    'book0=12,4:5B/B3wB/BwgwB/B3wB/5B;book1=12,4:BB.BB/BwBwB/BwgwB/BwBwB/BB.BB;' +
    'hotCup0=12,3:.m..m./m..m../5D./D3nDD/D3nD./.3D..;hotCup1=12,3:m..m../.m..m./5D./D3nDD/D3nD./.3D..;' +
    'donut0=12,4:.3p./pywpp/pp.pn/5n/.3n.;donut1=12,4:.pp../pyw../pp.pn/5n/.3n.;' +
    'fishDish=11,7:.PPsPP./7D/.5D.;fishBone=11,7:.M.M.M./7D/.5D.;' +
    'bowl=12,7:5w/DBwBD/.3D.;chop1=12,4:3.n/..n./.n../n3.;chop2=12,3:3.n/..n./.n../w3.;' +
    'bfUp=13,-4:B3.B/BB.BB/.BkB./..k..;bfDn=13,-4:5.*2/BBkBB/.BkB.;bfRest=7,-3:..B../.BB../..k..;' +
    'bulbOff=5,-8:..gg../.g..g.*2/..cc..;bulbOn=5,-9:y.yy.y/.yVVy./y4Vy/..yy../..cc..;' +
    'micHand=13,2:.ZZ./ZwZZ/.gg./..g.*2;blueprint=12,2:7B/B4EBB/BE3BEB/B4EBB/BE3BEB/7B;' +
    'habCactus=0,0,g:3.P3./..lGl../l.lGl../lGlGl.l/..lGlGl/.5n./..3n..;' +
    'habLamp=0,0,g:3.yy3./..lYYl../.lYVVYl./.l4Vl./..yVVy../3.zy3./3.z4./..zzy3./.l4zl.;' +
    'habLantern=0,0,g:3.kk3./..k..k../..4y../.l.VV.l./.lbVVbl./.lbYYbl./.l.ff.l./..4y../.nyYYyn./.6n.;' +
    'habCandle=0,0,g:3.V4./..YV4./..fVf3./..3w3./..wcc3./..wcw3./..wcc.yy/.5y.y/..nyyn..;' +
    'habCampfire=0,0,g:5.V../3.Y4./..fVY3./.fYVVf../.FfVYFf./.nnFFnn./z6ez/.z4lz.;' +
    'habCrystal=0,0,g:4.E3./3.EAK../.E.EAK../.AKAAK.E/.AKCAKAK/.CKCCKKC/.z3ZKKz/3Zz4Z/.6Z.;' +
    'habStarjar=0,0,g:3.nn3./..bnnb../.bEIIEb./.bIVVIb./.bIAEKb./.b.EV.b./.bIiiIb./.bbEEbb./..4b..;' +
    'habHourglass=0,0,g:.5n./.nbybn./..byb../3.y3./..byb../.nbybn./.5n.;' +
    'habCoffee=0,0,g:..m.m3./3.m.m../..m.m3./.w3nw../.wccwcww/.wccwc.w/.wccwcww/.g4wg.;' +
    'habBooks=0,0,g:..rryrr./..r3wr./.BBy4B/.B4wB./4SyySS/S6cS/8S;' +
    'habVinyl=0,0,g:6.kk/..4Zk./.ZZrrZk./.ZZyZZg./.6Z./8n/3nkkyyn|' +
    's!heart=5,-7:.r.r./5r/.3r./..r..;spark=5,-8:..y..*2/5y/..y..*2;z1=10,-6:4k/..k./.k../4k;z2=12,-9:3k/.k./3k;' +
    'bang=6,-8:.r.*3/3./.r.;q=5,-9:.3k./k3.k/3.k./..k../5./..k..;note=5,-8:..kk./..k.k/..k../3k../kk3.;' +
    'dozeZ0=@z2,12,-3;dozeZ1=@z1,13,-7;dozeZ2=14,-12:5k/3.k./..k../.k3./5k;sleepBubble0=12,4:.b./bEb/.b.;sleepBubble1=12,3:.bb./bEwb/bEEb/.bb.|' +
    'm!cowboy=0,-2:5.6H5./3.10H3./..12R../..12#../..##o6#o##../16#/..12#../3.#.#4.#.#3.;' +
    'shades=0,0:..12#../..4Gg##g4G../..12G../16#/..12#../3.#.#4.#.#3.;' +
    'wizard=0,-3:7.MM7./6.MyMM6./5.6M5./..12M../..12#../..##o6#o##../16#/..12#../3.#.#4.#.#3.|' +
    'ma.cowboy!trick=0,-2:4.6H6./..10H4./.12R3./..12#../..##o6#o##../16#/..12#../..#..#4.#..#..|' +
    'ma.shades!trick=0,0:..12#../..GwGGw##GwGGw../..12G../16#/..12#../3.#.#4.#.#3.|' +
    'ma.wizard!trick=0,-3:5.y10./4.yMyMM7./5.6M5./..12M../..12#../..##o6#o##../16#/..12#y./3.#.#4.#.#.y.';

  function decodeSpriteAtlas(raw) {
    const out = { c: {}, k: {}, sh: {}, d: {}, w: {}, p: {}, s: {}, m: {}, ma: {} };
    for (const sec of raw.split('|')) {
      const bi = sec.indexOf('!');
      const pk = sec.slice(0, bi).split('.');
      const grp = {};
      for (const item of sec.slice(bi + 1).split(';')) {
        const eq = item.indexOf('=');
        const name = item.slice(0, eq);
        const rhs = item.slice(eq + 1);
        const c0 = rhs[0];
        if (c0 === '@' || c0 === '~') {
          const [ref, ox, oy] = rhs.slice(1).split(',');
          const src = c0 === '~' ? mirrorFrame(grp[ref], 16) : grp[ref];
          grp[name] = ox !== undefined ? { ...src, ox: +ox, oy: +oy } : c0 === '~' ? src : { ...src };
          continue;
        }
        const co = rhs.indexOf(':');
        const [ox, oy, fl] = rhs.slice(0, co).split(',');
        const body = rhs.slice(co + 1);
        const rows = [];
        if (body) {
          for (const seg of body.split('/')) {
            const st = seg.indexOf('*');
            const rRaw = st >= 0 ? seg.slice(0, st) : seg;
            const n = st >= 0 ? +seg.slice(st + 1) : 1;
            const row = rRaw.replace(/(\d+)(.)/g, (_, cnt, ch) => ch.repeat(+cnt));
            for (let i = 0; i < n; i++) rows.push(row);
          }
        }
        grp[name] = fl === 'g' ? { ox: +ox, oy: +oy, grounded: true, rows } : { ox: +ox, oy: +oy, rows };
      }
      if (pk.length === 1) out[pk[0]] = grp;
      else out[pk[0]][pk[1]] = grp;
    }
    return out;
  }

  const _A = decodeSpriteAtlas(SPRITE_ATLAS_RAW);
  const CLAWD_PARTS = _A.c;
  CLAWD_PARTS.body.loaf = CLAWD_PARTS.body.squash2;
  CLAWD_PARTS.eyes.loafShut = { ...CLAWD_PARTS.eyes.shut, oy: 6 };
  const CAT_PARTS = { shadow: CLAWD_PARTS.shadow, ..._A.k, mouth: CLAWD_PARTS.mouth, legs: CLAWD_PARTS.legs };
  CAT_PARTS.body.squash = CLAWD_PARTS.body.squash;
  for (const [ek, ef] of Object.entries(CLAWD_PARTS.eyes)) {
    CAT_PARTS.eyes[ek] = { ...ef, oy: ef.oy + 1 };
  }
  const SHOSTA_PARTS = {
    ...CAT_PARTS,
    ears: null,
    wig: _A.sh.wig,
    glasses: _A.sh.glasses,
  };
  const DRAGON_PARTS = {
    shadow: CLAWD_PARTS.shadow,
    ..._A.d,
    eyes: CAT_PARTS.eyes,
    mouth: CLAWD_PARTS.mouth,
  };
  const WHALE_PARTS = {
    shadow: CLAWD_PARTS.shadow,
    ..._A.w,
    eyes: {
      ...CAT_PARTS.eyes,
      loafShut: { ...CAT_PARTS.eyes.loafShut, oy: 5 },
      loafHalf: { ...CAT_PARTS.eyes.loafHalf, oy: 5 },
    },
    mouth: CLAWD_PARTS.mouth,
  };
  const PROPS = _A.p;
  const SYMS = _A.s;
  const MINI_SPRITES = _A.m;
  const MINI_ANIM_FRAMES = _A.ma;
  for (const id of ['cowboy', 'shades', 'wizard']) {
    const b = MINI_SPRITES[id];
    MINI_ANIM_FRAMES[id].walkB = { ox: b.ox, oy: b.oy, rows: [...b.rows.slice(0, -1), '..s#.#....#.#s..'] };
  }

  const CATALOG = {
    shosta: { label: 'Mèo Mun Baroque', tag: 'Signature',  mini: false, parts: SHOSTA_PARTS, pal: PALETTES.shosta },
    cat:    { label: 'Mèo Tím',         tag: 'Original',   mini: false, parts: CAT_PARTS,    pal: PALETTES.cat },
    clawd:  { label: 'Claude Clawd',  tag: 'Anthropic*', mini: false, parts: CLAWD_PARTS,  pal: PALETTES.clawd },
    dragon: { label: 'Rồng Trắng',    tag: 'Original',   mini: false, parts: DRAGON_PARTS, pal: PALETTES.dragon },
    whale:  { label: 'Cá Voi Deepy',  tag: 'MIT Ref',    mini: false, parts: WHALE_PARTS,  pal: PALETTES.whale },
    wizard: { label: 'Phù Thủy Mini', tag: 'Original',   mini: true,  parts: null,         pal: PALETTES.wizard },
    cowboy: { label: 'Cao Bồi Mini',  tag: 'Original',   mini: true,  parts: null,         pal: PALETTES.cowboy },
    shades: { label: 'Kính Râm Mini', tag: 'Original',   mini: true,  parts: null,         pal: PALETTES.shades },
  };

  const HABITAT_CATALOG = [
    { id: 'habVinyl',     label: 'Đĩa than' },
    { id: 'habBooks',     label: 'Chồng sách' },
    { id: 'habCandle',    label: 'Nến' },
    { id: 'habCoffee',    label: 'Cà phê' },
    { id: 'habLamp',      label: 'Đèn bàn' },
    { id: 'habLantern',   label: 'Đèn lồng' },
    { id: 'habCactus',    label: 'Xương rồng' },
    { id: 'habCrystal',   label: 'Pha lê' },
    { id: 'habStarjar',   label: 'Hũ sao' },
    { id: 'habHourglass', label: 'Đồng hồ cát' },
    { id: 'habCampfire',  label: 'Lửa trại' },
  ];

  // ---------- 2. Drawing helper ----------
  function drawLayerSet(ctx, oxGrid, oyGrid, px, palette, layers) {
    let lf = '';
    for (const part of layers) {
      if (!part || !part.rows || !part.rows.length) continue;
      for (let ry = 0; ry < part.rows.length; ry++) {
        const row = part.rows[ry];
        const py = (oyGrid + part.oy + ry) * px;
        for (let rx = 0; rx < row.length; rx++) {
          const ch = row[rx];
          if (ch === '.' || ch === ' ') continue;
          const color = palette[ch];
          if (!color) continue;
          let run = 1;
          while (rx + run < row.length && row[rx + run] === ch) run++;
          if (color !== lf) ctx.fillStyle = lf = color;
          ctx.fillRect((oxGrid + part.ox + rx) * px, py, px * run, px);
          rx += run - 1;
        }
      }
    }
  }

  const SPECIES_ACTS = {
    shosta: ['write', 'read', 'coffee', 'fish', 'idea', 'stretch', 'sing'],
    cat:    ['fish', 'butterfly', 'donut', 'stretch', 'read', 'coffee'],
    clawd:  ['write', 'blueprint', 'idea', 'donut', 'coffee', 'noodles', 'sing'],
    dragon: ['flame', 'read', 'butterfly', 'idea', 'stretch'],
    whale:  ['spout', 'butterfly', 'sing', 'donut', 'idea'],
    wizard: ['trick'],
    cowboy: ['trick'],
    shades: ['trick'],
  };

  function composeActorLayers(actor, tick) {
    const spec = CATALOG[actor.id];
    const bodyLayers = [];
    const fxLayers = [];

    if (spec.mini) {
      let sprite = MINI_SPRITES[actor.id];
      if (actor.state === 'walk' && tick % 2 === 1) {
        sprite = MINI_ANIM_FRAMES[actor.id].walkB;
      } else if ((actor.state === 'happy' || actor.state === 'drag' || actor.state === 'act') && tick % 2 === 0) {
        sprite = MINI_ANIM_FRAMES[actor.id].trick;
      } else if (actor.state === 'sleep') {
        sprite = { ...sprite, oy: sprite.oy + 2 };
      }
      bodyLayers.push(CLAWD_PARTS.shadow.w12);
      bodyLayers.push(sprite);
      if (actor.state === 'happy') {
        fxLayers.push(actor.happySym === 'note' ? SYMS.note : SYMS.heart);
      } else if (actor.state === 'act') {
        fxLayers.push(actor.id === 'wizard' ? SYMS.spark : SYMS.note);
      } else if (actor.state === 'sleep') {
        fxLayers.push(tick % 8 < 4 ? SYMS.dozeZ0 : { ...SYMS.z2, ox: 12, oy: -4 });
      }
      return { bodyLayers, fxLayers };
    }

    const P = spec.parts;
    const isSleep = actor.state === 'sleep';
    const isWalk = actor.state === 'walk';
    const isHappy = actor.state === 'happy';
    const isDrag = actor.state === 'drag';
    const isSquash = actor.state === 'land';
    const isAct = actor.state === 'act';
    const act = isAct ? actor.actKind : '';
    const actPhase = floor(tick / 3) % 2;

    // Shadow (hide while high in air)
    if (actor.y > -12) {
      bodyLayers.push(isSleep ? P.shadow.w14 : P.shadow.w12);
    }

    // Legs (whale has no legs)
    if (P.legs) {
      if (isDrag) {
        bodyLayers.push(tick % 2 === 0 ? P.legs.flailA : P.legs.flailB);
      } else if (isWalk) {
        bodyLayers.push(tick % 2 === 0 ? P.legs.walkA : P.legs.walkB);
      } else if (isSquash || isSleep) {
        bodyLayers.push(P.legs.crouch);
      } else {
        bodyLayers.push(P.legs.stand);
      }
    }

    // Tail (cat, dragon, whale)
    if (P.tail) {
      if (isSleep) bodyLayers.push(P.tail.loaf || P.tail.curl);
      else if (isHappy || isDrag || (isAct && (act === 'stretch' || act === 'flame' || act === 'spout'))) bodyLayers.push(tick % 2 === 0 ? P.tail.puff : P.tail.up);
      else if (isWalk || isAct) bodyLayers.push(tick % 2 === 0 ? P.tail.sway : P.tail.up);
      else bodyLayers.push(tick % 8 < 4 ? P.tail.up : P.tail.sway);
    }

    // Body
    let body = P.body.stand;
    if (isSleep && P.body.loaf) body = P.body.loaf;
    else if (isSquash && P.body.squash) body = P.body.squash;
    else if (isAct && act === 'stretch' && P.body.stretch) body = P.body.stretch;
    else if (isHappy && P.body.tall && tick % 2 === 0) body = P.body.tall;
    else if (isWalk && P.body.leanR && tick % 4 === 1) body = P.body.leanR;
    bodyLayers.push(body);

    // Ears (cat, dragon)
    if (P.ears) {
      if (isSleep) bodyLayers.push(P.ears.loaf || P.ears.nod);
      else if (isDrag) bodyLayers.push(P.ears.airplane || P.ears.stand);
      else if (actor.earTwitch > 0 || (isAct && act === 'butterfly' && actPhase === 1)) bodyLayers.push(P.ears.twitchL || P.ears.stand);
      else bodyLayers.push(P.ears.stand);
    }

    // Claws / Paws
    if (P.clawL && P.clawR) {
      if (isHappy || isDrag) {
        bodyLayers.push(tick % 2 === 0 ? P.clawL.up : P.clawL.open);
        bodyLayers.push(tick % 2 === 0 ? P.clawR.up : P.clawR.waveOut);
      } else if (isAct && (act === 'write' || act === 'blueprint' || act === 'noodles')) {
        bodyLayers.push(P.clawL.front, tick % 2 === 0 ? (P.clawR.write1 || P.clawR.front) : (P.clawR.write2 || P.clawR.stub));
      } else if (isAct && (act === 'coffee' || act === 'donut' || act === 'sing')) {
        bodyLayers.push(P.clawL.stub, P.clawR.front);
      } else if (isSleep) {
        bodyLayers.push(P.clawL.front, P.clawR.front);
      } else {
        bodyLayers.push(P.clawL.stub, P.clawR.stub);
      }
    } else if (P.paws) {
      if (isHappy || isDrag) bodyLayers.push(tick % 2 === 0 ? (P.paws.up || P.paws.cheer) : P.paws.cheer);
      else if (isAct && (act === 'write' || act === 'read' || act === 'fish')) bodyLayers.push(tick % 2 === 0 ? (P.paws.write1 || P.paws.groom1 || P.paws.none) : (P.paws.write2 || P.paws.groom2 || P.paws.none));
      else if (isAct && (act === 'coffee' || act === 'donut' || act === 'sing')) bodyLayers.push(P.paws.groom1 || P.paws.none);
      else if (isWalk && P.paws.flap) bodyLayers.push(tick % 2 === 0 ? P.paws.flap : P.paws.none);
      else if (P.paws.none) bodyLayers.push(P.paws.none);
    }

    // Eyes
    let eyes = P.eyes.open;
    if (isSleep) {
      eyes = P.eyes.loafShut || P.eyes.shut;
    } else if (isHappy || (isAct && (act === 'fish' || act === 'donut' || act === 'stretch' || act === 'sing'))) {
      eyes = P.eyes.happy;
    } else if (isAct && (act === 'butterfly' || act === 'idea')) {
      eyes = P.eyes.up || P.eyes.open;
    } else if (isAct && (act === 'write' || act === 'read' || act === 'blueprint' || act === 'noodles')) {
      eyes = P.eyes.openR || P.eyes.open;
    } else if (isDrag) {
      eyes = P.eyes.wide;
    } else if (actor.blink > 0) {
      eyes = P.eyes.blink;
    } else if (actor.lookDir === -1) {
      eyes = P.eyes.openL;
    } else if (actor.lookDir === 1) {
      eyes = P.eyes.openR;
    }
    bodyLayers.push(eyes);

    // Signature Baroque wig & round glasses (ShostaKid)
    if (P.wig) {
      bodyLayers.push(isSleep ? P.wig.loaf : P.wig.stand);
    }
    if (P.glasses) {
      bodyLayers.push(isSleep ? P.glasses.loaf : P.glasses.stand);
    }

    // Special species fx, activities & symbols
    if (isHappy) {
      if (actor.id === 'dragon') {
        bodyLayers.push([PROPS.dragonFlame0, PROPS.dragonFlame1, PROPS.dragonFlame2][tick % 3]);
      } else if (actor.id === 'whale') {
        bodyLayers.push([PROPS.whaleSpout0, PROPS.whaleSpout1, PROPS.whaleSpout2][tick % 3]);
      }
      fxLayers.push(actor.happySym === 'note' ? SYMS.note : actor.happySym === 'spark' ? SYMS.spark : SYMS.heart);
    } else if (isAct) {
      if (act === 'write') {
        bodyLayers.push(PROPS.sheet, tick % 2 === 0 ? PROPS.quill1 : PROPS.quill2);
        if (actor.id === 'shosta' && actPhase === 1) fxLayers.push(SYMS.note);
      } else if (act === 'blueprint') {
        bodyLayers.push(PROPS.blueprint, tick % 2 === 0 ? PROPS.quill1 : PROPS.quill2);
      } else if (act === 'read') {
        bodyLayers.push(actPhase === 0 ? PROPS.book0 : PROPS.book1);
      } else if (act === 'coffee') {
        bodyLayers.push(actPhase === 0 ? PROPS.hotCup0 : PROPS.hotCup1);
      } else if (act === 'donut') {
        bodyLayers.push(actor.timer < 1.8 ? PROPS.donut1 : PROPS.donut0);
      } else if (act === 'fish') {
        bodyLayers.push(actor.timer < 1.5 ? PROPS.fishBone : PROPS.fishDish);
      } else if (act === 'noodles') {
        bodyLayers.push(PROPS.bowl, tick % 2 === 0 ? PROPS.chop1 : PROPS.chop2);
      } else if (act === 'butterfly') {
        bodyLayers.push(actor.timer < 1.5 ? PROPS.bfRest : (tick % 2 === 0 ? PROPS.bfUp : PROPS.bfDn));
      } else if (act === 'idea') {
        bodyLayers.push(actor.timer < 2.2 ? PROPS.bulbOn : PROPS.bulbOff);
        if (actor.timer < 2.2) fxLayers.push(SYMS.spark);
      } else if (act === 'sing') {
        bodyLayers.push(PROPS.micHand);
        if (actPhase === 1) fxLayers.push(SYMS.note);
      } else if (act === 'flame') {
        bodyLayers.push([PROPS.dragonFlame0, PROPS.dragonFlame1, PROPS.dragonFlame2][tick % 3]);
      } else if (act === 'spout') {
        bodyLayers.push([PROPS.whaleSpout0, PROPS.whaleSpout1, PROPS.whaleSpout2][tick % 3]);
      } else if (act === 'stretch') {
        if (actPhase === 1) fxLayers.push(SYMS.spark);
      }
    } else if (isSleep) {
      const zIdx = floor(tick / 5) % 2;
      fxLayers.push(zIdx === 0 ? { ...SYMS.z2, ox: 11, oy: -1 } : { ...SYMS.z1, ox: 12, oy: -4 });
    } else if (actor.wakeBang > 0) {
      fxLayers.push(SYMS.bang);
    }

    return { bodyLayers, fxLayers };
  }

  // ---------- 3. Portrait renderer (for Zoo showcase cards) ----------
  function renderPortrait(canvas, id, px) {
    const spec = CATALOG[id];
    if (!spec || !canvas) return;
    const p = px || 3;
    const dpr = min(2, root.devicePixelRatio || 1);
    const w = 22 * p;
    const h = 18 * p;
    canvas.width = floor(w * dpr);
    canvas.height = floor(h * dpr);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const fakeActor = {
      id,
      x: w / 2,
      y: 0,
      dir: 1,
      state: 'idle',
      blink: 0,
      earTwitch: 0,
      lookDir: 0,
      wakeBang: 0,
      happySym: 'heart',
    };
    const { bodyLayers } = composeActorLayers(fakeActor, 0);
    drawLayerSet(ctx, 3, 5, p, spec.pal, bodyLayers);
  }

  // ---------- 4. Zoo Engine ----------
  function createZoo(options) {
    const opts = Object.assign({
      container: null,         // HTMLElement to mount inside; if null, fixed bottom viewport bar
      placement: 'bottom',     // 'bottom' (fixed viewport) | 'navbar' (pinned to <nav> bottom) | 'inline' (inside container)
      species: ['cat', 'clawd'],
      props: ['habVinyl'],
      px: 3,                   // CSS pixels per art pixel (2, 3, or 4)
      height: 84,              // Stage height in CSS px
      zIndex: 80,
      interactive: true,
    }, options || {});

    const isNavbar = opts.placement === 'navbar' && opts.container;
    const isFixed = !opts.container && opts.placement !== 'inline';
    const host = document.createElement('div');
    host.className = 'sk-mascot-zoo' + (isNavbar ? ' is-navbar' : '');
    host.setAttribute('aria-hidden', 'true');
    Object.assign(host.style, {
      position: isFixed ? 'fixed' : isNavbar ? 'absolute' : 'relative',
      left: (isFixed || isNavbar) ? '0' : '',
      right: (isFixed || isNavbar) ? '0' : '',
      bottom: (isFixed || isNavbar) ? '0' : '',
      width: '100%',
      height: opts.height + 'px',
      zIndex: String(isNavbar ? 2 : opts.zIndex),
      pointerEvents: 'none',
      overflow: 'visible',
      userSelect: 'none',
      WebkitUserSelect: 'none',
    });

    const canvas = document.createElement('canvas');
    Object.assign(canvas.style, {
      display: 'block',
      width: '100%',
      height: '100%',
      imageRendering: 'pixelated',
      pointerEvents: 'none',
    });
    host.appendChild(canvas);

    (opts.container || document.body).appendChild(host);
    const ctx = canvas.getContext('2d');

    let px = opts.px;
    let width = 300;
    let height = opts.height;
    let dpr = 1;
    let actors = [];
    let propList = [];
    let paused = false;
    let readingSleep = false;
    let destroyed = false;
    let rafId = 0;
    let lastTs = 0;
    let tickAcc = 0;
    let tick = 0;
    let dragActor = null;
    let dragOffX = 0;
    let dragOffY = 0;
    let dragMoved = false;
    const reducedMotion = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function resize() {
      const rect = host.getBoundingClientRect();
      width = max(160, rect.width || root.innerWidth || 800);
      height = max(56, rect.height || opts.height);
      dpr = min(2, root.devicePixelRatio || 1);
      canvas.width = floor(width * dpr);
      canvas.height = floor(height * dpr);
      for (const a of actors) {
        a.x = max(36, min(width - 36, a.x));
      }
      layoutProps();
    }

    function layoutProps() {
      propList = [];
      const ids = (opts.props || []).filter((id) => PROPS[id]);
      if (!ids.length) return;
      ids.forEach((id, idx) => {
        // Place nicely near left/right corners so they frame the walking lane
        const margin = 44;
        const x = idx % 2 === 0
          ? margin + floor(idx / 2) * 56
          : width - margin - floor(idx / 2) * 56;
        propList.push({ id, x: max(24, min(width - 24, x)) });
      });
    }

    function makeActor(id, idx, total) {
      const span = max(120, width - 120);
      const startX = 60 + (span * (idx + 0.5)) / max(1, total);
      return {
        id,
        x: startX,
        y: 0,      // offset above ground (<= 0)
        vy: 0,
        dir: random() < 0.5 ? 1 : -1,
        state: 'idle', // idle | walk | sleep | happy | drag | land
        timer: 1.0 + random() * 2.5,
        speed: (CATALOG[id].mini ? 38 : 30) + random() * 14,
        blink: 0,
        earTwitch: 0,
        lookDir: 0,
        wakeBang: 0,
        happySym: 'heart',
        actKind: '',
        idleCount: 0,
      };
    }

    function setSpecies(list) {
      const valid = (list || []).filter((id) => CATALOG[id]);
      opts.species = valid;
      const existing = new Map(actors.map((a) => [a.id, a]));
      actors = valid.map((id, i) => existing.get(id) || makeActor(id, i, valid.length));
    }

    function setProps(list) {
      opts.props = (list || []).filter((id) => PROPS[id]);
      layoutProps();
    }

    function setPx(newPx) {
      px = max(2, min(5, Number(newPx) || 3));
    }

    function triggerHappy(actor, forcedSym) {
      actor.state = 'happy';
      actor.timer = forcedSym ? 2.1 : 1.6;
      actor.vy = -170;
      actor.idleCount = 0;
      if (forcedSym) {
        actor.happySym = forcedSym;
      } else if (actor.id === 'shosta') {
        actor.happySym = random() < 0.7 ? 'note' : 'heart';
      } else {
        const syms = ['heart', 'note', 'spark'];
        actor.happySym = syms[floor(random() * syms.length)];
      }
    }

    function setReadingSleep(on) {
      readingSleep = !!on;
      for (const a of actors) {
        if (a === dragActor) continue;
        if (readingSleep) {
          if (a.state !== 'happy') {
            a.state = 'sleep';
            a.timer = 9999;
          }
        } else if (a.state === 'sleep') {
          a.state = 'idle';
          a.timer = 0.6 + random() * 1.5;
          a.wakeBang = 5;
          a.idleCount = 0;
        }
      }
    }

    // ---------- Interaction (click to pet, drag to pick up) ----------
    function hitTest(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      const mx = clientX - rect.left;
      const my = clientY - rect.top;
      const groundY = height - 6;
      for (let i = actors.length - 1; i >= 0; i--) {
        const a = actors[i];
        const halfW = 9 * px;
        const topY = groundY + a.y - 13 * px;
        const botY = groundY + a.y + 2 * px;
        if (mx >= a.x - halfW && mx <= a.x + halfW && my >= topY && my <= botY) {
          return { actor: a, mx, my };
        }
      }
      return null;
    }

    function onPointerDown(e) {
      if (!opts.interactive || paused) return;
      const hit = hitTest(e.clientX, e.clientY);
      if (!hit) return;
      e.preventDefault();
      dragActor = hit.actor;
      dragOffX = hit.mx - dragActor.x;
      dragOffY = hit.my - (height - 6 + dragActor.y);
      dragMoved = false;
      dragActor.state = 'drag';
      dragActor.vy = 0;
      dragActor.idleCount = 0;
    }

    function onPointerMove(e) {
      if (!opts.interactive || paused) return;
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      if (dragActor) {
        dragMoved = true;
        dragActor.x = max(24, min(width - 24, mx - dragOffX));
        dragActor.y = min(0, max(-(height - 20), my - (height - 6) - dragOffY));
        return;
      }
      // Subtle cursor feedback + wake sleeping mascot on hover
      const hit = hitTest(e.clientX, e.clientY);
      if (hit && hit.actor.state === 'sleep' && !readingSleep) {
        hit.actor.state = 'idle';
        hit.actor.timer = 1.5;
        hit.actor.wakeBang = 6;
        hit.actor.idleCount = 0;
      }
    }

    function onPointerUp() {
      if (!dragActor) return;
      const a = dragActor;
      dragActor = null;
      if (!dragMoved) {
        triggerHappy(a);
      } else {
        a.state = 'idle';
        a.timer = 1.2;
      }
    }

    if (opts.interactive) {
      root.addEventListener('pointerdown', onPointerDown, { passive: false });
      root.addEventListener('pointermove', onPointerMove, { passive: true });
      root.addEventListener('pointerup', onPointerUp, { passive: true });
      root.addEventListener('pointercancel', onPointerUp, { passive: true });
    }

    // ---------- Update & Render ----------
    function step(dt) {
      const pad = 10 * px;
      for (const a of actors) {
        if (a === dragActor) continue;

        // Vertical physics (hop / drop)
        if (a.y < 0 || a.vy !== 0) {
          a.vy += 680 * dt;
          a.y += a.vy * dt;
          if (a.y >= 0) {
            a.y = 0;
            if (a.vy > 140 && a.state !== 'happy') {
              a.state = 'land';
              a.timer = 0.16;
            }
            a.vy = 0;
          }
        }

        // State machine
        a.timer -= dt;
        if (a.state === 'walk' && !reducedMotion) {
          a.x += a.dir * a.speed * dt;
          if (a.x < pad) {
            a.x = pad;
            a.dir = 1;
          } else if (a.x > width - pad) {
            a.x = width - pad;
            a.dir = -1;
          }
        }

        if (a.timer <= 0) {
          if (readingSleep) {
            a.state = 'sleep';
            a.timer = 9999;
            continue;
          }
          if (a.state === 'happy' || a.state === 'land' || a.state === 'act') {
            a.state = 'idle';
            a.actKind = '';
            a.timer = 1.0 + random() * 1.8;
          } else if (a.state === 'sleep') {
            a.state = 'idle';
            a.timer = 1.2 + random() * 1.8;
            a.idleCount = 0;
          } else if (a.state === 'walk') {
            a.state = 'idle';
            a.timer = 0.8 + random() * 1.6;
            a.idleCount++;
          } else {
            // From idle: do a fun activity, walk, or nap
            const r = random();
            const acts = SPECIES_ACTS[a.id];
            if (acts && acts.length && r < 0.52) {
              a.state = 'act';
              a.actKind = acts[floor(random() * acts.length)];
              a.timer = a.actKind === 'trick' ? (2.0 + random() * 1.5) : (3.4 + random() * 2.6);
              a.idleCount = 0;
            } else if (a.idleCount >= 3 && r < 0.68) {
              a.state = 'sleep';
              a.timer = 5.0 + random() * 5.0;
            } else if (!reducedMotion && r < 0.94) {
              a.state = 'walk';
              if (random() < 0.45) a.dir = -a.dir;
              a.timer = 1.8 + random() * 3.8;
            } else {
              a.state = 'idle';
              a.timer = 1.0 + random() * 1.6;
              a.idleCount++;
            }
          }
        }
      }
    }

    function onDiscreteTick() {
      tick++;
      for (const a of actors) {
        if (a.blink > 0) a.blink--;
        else if (a.state === 'idle' && random() < 0.04) a.blink = 2;

        if (a.earTwitch > 0) a.earTwitch--;
        else if (a.state === 'idle' && random() < 0.03) a.earTwitch = 2;

        if (a.wakeBang > 0) a.wakeBang--;

        if (a.state === 'idle' && random() < 0.04) {
          a.lookDir = [-1, 0, 0, 1][floor(random() * 4)];
        } else if (a.state !== 'idle') {
          a.lookDir = 0;
        }
      }
    }

    function draw() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const groundY = height - 1;

      // 1. Habitat props
      for (const p of propList) {
        const part = PROPS[p.id];
        if (!part) continue;
        const rows = part.rows.length;
        const cols = max(...part.rows.map((r) => r.length));
        const oxGrid = p.x / px - cols / 2;
        const oyGrid = groundY / px - rows + (readingSleep ? 1 : 0);
        drawLayerSet(ctx, oxGrid, oyGrid, px, SHARED_PROP_PALETTE, [part]);
      }

      // 2. Mascots
      for (const a of actors) {
        const spec = CATALOG[a.id];
        const { bodyLayers, fxLayers } = composeActorLayers(a, tick);
        const bob = a.state === 'walk' && tick % 2 === 1 ? -1 : 0;
        const sleepSink = (a.state === 'sleep' && readingSleep) ? 1.5 : 0;
        const oxGrid = a.x / px - 8;
        const oyGrid = (groundY + a.y) / px - 10 + bob + sleepSink;

        ctx.save();
        if (a.dir < 0) {
          ctx.translate(a.x, 0);
          ctx.scale(-1, 1);
          ctx.translate(-a.x, 0);
        }
        drawLayerSet(ctx, oxGrid, oyGrid, px, spec.pal, bodyLayers);
        ctx.restore();

        if (fxLayers.length) {
          const floatDy = a.state === 'happy' ? -sin((tick % 6) * 0.5) * 1.2 : 0;
          drawLayerSet(ctx, oxGrid, oyGrid + floatDy, px, spec.pal, fxLayers);
        }
      }
    }

    function loop(ts) {
      if (destroyed) return;
      rafId = root.requestAnimationFrame(loop);
      if (paused || document.hidden) {
        lastTs = ts;
        return;
      }
      if (!lastTs) lastTs = ts;
      const dt = min(0.08, max(0, (ts - lastTs) / 1000));
      lastTs = ts;

      step(dt);
      tickAcc += dt * 1000;
      while (tickAcc >= 100) {
        tickAcc -= 100;
        onDiscreteTick();
      }
      draw();
    }

    const onResize = () => resize();
    root.addEventListener('resize', onResize, { passive: true });
    resize();
    setSpecies(opts.species);
    rafId = root.requestAnimationFrame(loop);

    return {
      host,
      canvas,
      setSpecies,
      setProps,
      setPx,
      setPaused(v) {
        paused = !!v;
        host.style.display = paused ? 'none' : '';
      },
      setReadingSleep,
      celebrateAll(forcedSym) {
        for (const a of actors) triggerHappy(a, forcedSym);
      },
      destroy() {
        destroyed = true;
        if (rafId) root.cancelAnimationFrame(rafId);
        root.removeEventListener('resize', onResize);
        if (opts.interactive) {
          root.removeEventListener('pointerdown', onPointerDown);
          root.removeEventListener('pointermove', onPointerMove);
          root.removeEventListener('pointerup', onPointerUp);
          root.removeEventListener('pointercancel', onPointerUp);
        }
        host.remove();
      },
    };
  }

  root.ShostaMascots = {
    CATALOG,
    HABITAT_CATALOG,
    createZoo,
    renderPortrait,
  };
})(typeof window !== 'undefined' ? window : globalThis);
