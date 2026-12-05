/*!
 * ShostaKid Mascot Zoo — Site Integration & Showcase Page (mascots/site.js)
 * License: GNU General Public License v3.0 (GPL-3.0-only)
 *
 * Adds:
 *   - `#page-mascots` showcase, customization & open-source attribution page
 *   - Navigation links inside `More` dropdown & footer (EN / VI)
 *   - Auto-sleep when reading a work (`#page-reading.active`)
 *   - Group heart celebration on Kudos & Bookmark clicks
 *   - Responsive defaults: Desktop = 8 mascots @ 3x, Mobile (<=768px) = 2 mascots @ 2x
 */
(function (root) {
  'use strict';

  const STORAGE_KEY = 'sk-mascots-prefs-v1';
  const ALL_SPECIES = ['shosta', 'cat', 'clawd', 'dragon', 'whale', 'wizard', 'cowboy', 'shades'];
  const MOBILE_SPECIES = ['shosta', 'clawd'];

  const isMobileViewport = () => root.matchMedia && root.matchMedia('(max-width: 768px)').matches;

  function getLang() {
    return document.documentElement.getAttribute('data-lang') === 'vi' ? 'vi' : 'en';
  }

  const I18N = {
    vi: {
      nav_label: 'Sở thú Mascot',
      eyebrow: 'Phòng trưng bày · Tùy chỉnh · Ghi công',
      title: 'Sở thú Pixel của ShostaKid',
      lead: 'Mấy bé pixel chạy loăng quăng quanh nhà hát. Bình thường các bé đi chơi tự do; khi bạn mở truyện đọc, cả đàn sẽ ngoan ngoãn nằm ngủ để không làm rối mắt — và đồng loạt bật dậy thả tim mỗi khi bạn bấm Kudos hoặc Bookmark.',
      ctrl_title: 'Tùy chỉnh sở thú',
      btn_on: 'Đang bật',
      btn_off: 'Đang ẩn',
      btn_celebrate: 'Thả tim cả đàn',
      btn_reset: 'Đặt lại mặc định',
      lbl_pos: 'Vị trí chạy',
      pos_bottom: 'Mép dưới màn hình',
      pos_navbar: 'Trên thanh chuyển tab',
      lbl_px: 'Kích thước',
      px_2: 'Nhỏ (2x)',
      px_3: 'Chuẩn (3x)',
      px_4: 'To (4x)',
      lbl_props: 'Đạo cụ đứng chung',
      sec_cast: 'Các thành viên trong sở thú',
      sec_cast_note: 'Bật/tắt từng bé tùy thích · Click vào bé để thả tim · Kéo thả để nhấc lên',
      switch_show: 'Hiển thị',
      cred_title: 'Ghi công & Giấy phép mã nguồn mở',
      cred_intro: 'Hệ thống sprite pixel và khung chuyển động trong thư mục mascots/ được phát hành theo giấy phép GNU General Public License v3.0 (GPL-3.0-only), trích xuất và tùy biến từ các dự án mã nguồn mở của cộng đồng (chỉ dùng phi thương mại tại khu đọc truyện, không dùng ở trang Commission):',
      cred_note: 'Lưu ý: Trang web cá nhân phi thương mại, không liên kết hay được chứng thực bởi RMvdesi, Anthropic hay Google LLC. Mọi thay đổi được lưu cục bộ trong trình duyệt của bạn.',
      props: {
        habVinyl: 'Đĩa than',
        habBooks: 'Chồng sách',
        habCandle: 'Nến',
        habCoffee: 'Cà phê',
        habLamp: 'Đèn bàn',
        habLantern: 'Đèn lồng',
        habCactus: 'Xương rồng',
        habCrystal: 'Pha lê',
        habStarjar: 'Hũ sao',
        habHourglass: 'Đồng hồ cát',
        habCampfire: 'Lửa trại',
      },
      bios: {
        shosta: {
          name: 'Mèo Mun Baroque',
          ref: 'Signature của ShostaKid · Ref: Dmitri Shostakovich & tóc giả Baroque',
          bio: 'Thích gặm sheet nhạc, soi nhịp phách qua cặp kính tròn và gật gù mỗi khi bạn mở một chương mới.',
        },
        cat: {
          name: 'Mèo Tím',
          ref: 'Thiết kế cộng đồng · 0DNANCY & Obsidian Prism',
          bio: 'Chuyên gia cuộn tròn ngủ gật cạnh bàn phím, thỉnh thoảng lén thả tim khi thấy bạn đọc hết chương.',
        },
        clawd: {
          name: 'Claude Clawd',
          ref: 'Ref: Claude Code (Anthropic) · qua Obsidian Prism',
          bio: 'Rất thích ăn code của bạn (đặc biệt là mấy dòng bug chưa kịp commit) và vẫy càng cổ vũ lúc bạn viết.',
        },
        dragon: {
          name: 'Rồng Trắng',
          ref: 'Thiết kế gốc · Obsidian Prism (RMvdesi)',
          bio: 'Bình thường trông điềm đạm quý phái, nhưng cứ hễ được chạm vào là khè ra mấy đốm lửa mini.',
        },
        whale: {
          name: 'Cá Voi Deepy',
          ref: 'Ref: Deepy / dsh-TUI (chimney · MIT)',
          bio: 'Bơi trên cạn bằng 100% niềm tin và sẵn sàng phun vòi nước lên trần nhà mỗi khi phấn khích.',
        },
        wizard: {
          name: 'Phù Thủy Mini',
          ref: 'Mini Companion · Obsidian Prism',
          bio: 'Học việc phép thuật, sở trường là biến cà phê đen lúc nửa đêm thành thêm một nghìn chữ nữa.',
        },
        cowboy: {
          name: 'Cao Bồi Mini',
          ref: 'Mini Companion · Obsidian Prism',
          bio: 'Cảnh sát trưởng tuần tra dọc mép màn hình với chiếc mũ rộng vành và đôi chân chạy lon ton.',
        },
        shades: {
          name: 'Kính Râm Mini',
          ref: 'Mini Companion · Obsidian Prism',
          bio: 'Đeo kính râm ngay cả khi bạn bật chế độ tối — vì phong cách là thứ không bao giờ được tắt.',
        },
      },
    },
    en: {
      nav_label: 'Mascot Zoo',
      eyebrow: 'Showcase · Customizer · Credits',
      title: 'ShostaKid Pixel Mascot Zoo',
      lead: 'Tiny pixel companions wandering around the house. Normally they roam freely; when you open a work to read, everyone curls up for a quiet nap — and leaps up with hearts whenever you leave Kudos or a Bookmark.',
      ctrl_title: 'Customize your zoo',
      btn_on: 'Visible',
      btn_off: 'Hidden',
      btn_celebrate: 'Celebrate all',
      btn_reset: 'Reset defaults',
      lbl_pos: 'Placement',
      pos_bottom: 'Bottom of screen',
      pos_navbar: 'On navigation bar',
      lbl_px: 'Sprite size',
      px_2: 'Small (2x)',
      px_3: 'Standard (3x)',
      px_4: 'Large (4x)',
      lbl_props: 'Habitat props',
      sec_cast: 'Meet the cast',
      sec_cast_note: 'Toggle any companion · Click to pet · Drag to pick up',
      switch_show: 'Show',
      cred_title: 'Credits & Open-Source Notice',
      cred_intro: 'The pixel sprites and animation rig inside mascots/ are released under the GNU General Public License v3.0 (GPL-3.0-only), adapted from the following community open-source projects (non-commercial reading space only; excluded from the Commissions page):',
      cred_note: 'Disclaimer: Independent personal website, not affiliated with or endorsed by RMvdesi, Anthropic, or Google LLC. Your preferences are stored locally in your browser.',
      props: {
        habVinyl: 'Vinyl record',
        habBooks: 'Book stack',
        habCandle: 'Candle',
        habCoffee: 'Coffee',
        habLamp: 'Desk lamp',
        habLantern: 'Lantern',
        habCactus: 'Cactus',
        habCrystal: 'Crystal',
        habStarjar: 'Star jar',
        habHourglass: 'Hourglass',
        habCampfire: 'Campfire',
      },
      bios: {
        shosta: {
          name: 'Baroque Black Cat',
          ref: 'ShostaKid Signature · Ref: Dmitri Shostakovich & Baroque wig',
          bio: 'Loves nibbling on sheet music, squinting at tempo markings through round glasses, and nodding along to every chapter.',
        },
        cat: {
          name: 'Purple Cat',
          ref: 'Community original · 0DNANCY & Obsidian Prism',
          bio: 'Certified loaf-napping specialist who occasionally drops a quiet heart when you finish reading.',
        },
        clawd: {
          name: 'Claude Clawd',
          ref: 'Ref: Claude Code (Anthropic) · via Obsidian Prism',
          bio: 'Loves snacking on your code (especially uncommitted bugs) and waving its claws whenever you cheer.',
        },
        dragon: {
          name: 'White Dragon',
          ref: 'Original design · Obsidian Prism (RMvdesi)',
          bio: 'Looks regal and composed until you poke it — then immediately puffs out tiny pixel flames.',
        },
        whale: {
          name: 'Deepy Whale',
          ref: 'Ref: Deepy / dsh-TUI (chimney · MIT)',
          bio: 'Swims across dry land on pure optimism and spouts water fountains whenever something exciting happens.',
        },
        wizard: {
          name: 'Mini Wizard',
          ref: 'Mini Companion · Obsidian Prism',
          bio: 'Apprentice mage specializing in transmuting midnight coffee into another thousand words.',
        },
        cowboy: {
          name: 'Mini Cowboy',
          ref: 'Mini Companion · Obsidian Prism',
          bio: 'Patrols the edge of your screen in an oversized hat with relentless tiny-boot energy.',
        },
        shades: {
          name: 'Mini Shades',
          ref: 'Mini Companion · Obsidian Prism',
          bio: 'Keeps sunglasses on even in dark mode — because aura never clocks out.',
        },
      },
    },
  };

  function getDefaults() {
    const mobile = isMobileViewport();
    return {
      enabled: true,
      placement: 'bottom',
      px: mobile ? 2 : 3,
      species: mobile ? [...MOBILE_SPECIES] : [...ALL_SPECIES],
      props: mobile ? ['habVinyl'] : ['habVinyl', 'habBooks'],
      customized: false,
    };
  }

  function loadPrefs() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return getDefaults();
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return getDefaults();
      const def = getDefaults();
      return {
        enabled: parsed.enabled !== false,
        placement: parsed.placement === 'navbar' ? 'navbar' : 'bottom',
        px: [2, 3, 4].includes(Number(parsed.px)) ? Number(parsed.px) : def.px,
        species: Array.isArray(parsed.species) ? parsed.species.filter((s) => ALL_SPECIES.includes(s)) : def.species,
        props: Array.isArray(parsed.props) ? parsed.props : def.props,
        customized: true,
      };
    } catch {
      return getDefaults();
    }
  }

  function savePrefs(p) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        enabled: p.enabled,
        placement: p.placement,
        px: p.px,
        species: p.species,
        props: p.props,
      }));
    } catch {}
  }

  function init() {
    if (!root.ShostaMascots) return;
    const { HABITAT_CATALOG, createZoo, renderPortrait } = root.ShostaMascots;

    let prefs = loadPrefs();
    let zoo = null;

    // 1. Ensure `#page-mascots` exists inside `#site`
    const siteEl = document.getElementById('site');
    if (!siteEl) return;
    let pageEl = document.getElementById('page-mascots');
    if (!pageEl) {
      pageEl = document.createElement('div');
      pageEl.className = 'page';
      pageEl.id = 'page-mascots';
      siteEl.appendChild(pageEl);
    }

    function isReadingActive() {
      const r = document.getElementById('page-reading');
      return !!(r && r.classList.contains('active'));
    }

    // 2. Mount or remount the live zoo
    function mountZoo() {
      if (zoo) {
        zoo.destroy();
        zoo = null;
      }
      const navEl = document.querySelector('#site > nav');
      if (navEl) navEl.classList.remove('mz-has-zoo');

      if (!prefs.enabled) return;

      const useNav = prefs.placement === 'navbar' && navEl;
      if (useNav) navEl.classList.add('mz-has-zoo');

      zoo = createZoo({
        container: useNav ? navEl : null,
        placement: useNav ? 'navbar' : 'bottom',
        species: prefs.species,
        props: prefs.props,
        px: prefs.px,
        height: useNav ? maxHeightForNav(prefs.px) : prefs.px * 26,
        zIndex: 80,
        interactive: true,
      });

      if (isReadingActive()) {
        zoo.setReadingSleep(true);
      }
    }

    function maxHeightForNav(px) {
      return Math.max(54, px * 22);
    }

    // 3. Render `#page-mascots` showcase + customizer + credits
    function renderPage() {
      const L = I18N[getLang()];
      pageEl.textContent = '';

      const wrap = document.createElement('div');
      wrap.className = 'mz-wrap';

      // Header
      const head = document.createElement('header');
      head.className = 'mz-head';
      head.innerHTML =
        '<div class="mz-eyebrow"></div>' +
        '<h1 class="mz-title"></h1>' +
        '<p class="mz-lead"></p>';
      head.querySelector('.mz-eyebrow').textContent = L.eyebrow;
      head.querySelector('.mz-title').textContent = L.title;
      head.querySelector('.mz-lead').textContent = L.lead;
      wrap.appendChild(head);

      // Controls panel
      const panel = document.createElement('section');
      panel.className = 'mz-panel';

      const pHead = document.createElement('div');
      pHead.className = 'mz-panel-head';
      const pTitle = document.createElement('span');
      pTitle.className = 'mz-panel-title';
      pTitle.textContent = L.ctrl_title;

      const actions = document.createElement('div');
      actions.className = 'mz-actions';

      const btnToggle = document.createElement('button');
      btnToggle.type = 'button';
      btnToggle.className = 'mz-btn' + (prefs.enabled ? ' is-primary' : '');
      btnToggle.textContent = prefs.enabled ? L.btn_on : L.btn_off;
      btnToggle.addEventListener('click', () => {
        prefs.enabled = !prefs.enabled;
        prefs.customized = true;
        savePrefs(prefs);
        mountZoo();
        renderPage();
      });

      const btnCelebrate = document.createElement('button');
      btnCelebrate.type = 'button';
      btnCelebrate.className = 'mz-btn';
      btnCelebrate.textContent = L.btn_celebrate;
      btnCelebrate.addEventListener('click', () => {
        if (zoo) zoo.celebrateAll('heart');
      });

      const btnReset = document.createElement('button');
      btnReset.type = 'button';
      btnReset.className = 'mz-btn';
      btnReset.textContent = L.btn_reset;
      btnReset.addEventListener('click', () => {
        try { localStorage.removeItem(STORAGE_KEY); } catch {}
        prefs = getDefaults();
        mountZoo();
        renderPage();
      });

      actions.append(btnToggle, btnCelebrate, btnReset);
      pHead.append(pTitle, actions);
      panel.appendChild(pHead);

      // Placement & size segmented controls
      const gridCtrl = document.createElement('div');
      gridCtrl.className = 'mz-controls-grid';

      // Placement field
      const fPos = document.createElement('div');
      fPos.className = 'mz-field';
      const lPos = document.createElement('label');
      lPos.textContent = L.lbl_pos;
      const segPos = document.createElement('div');
      segPos.className = 'mz-seg';
      [['bottom', L.pos_bottom], ['navbar', L.pos_navbar]].forEach(([val, txt]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = txt;
        if (prefs.placement === val) b.classList.add('active');
        b.addEventListener('click', () => {
          prefs.placement = val;
          prefs.customized = true;
          savePrefs(prefs);
          mountZoo();
          renderPage();
        });
        segPos.appendChild(b);
      });
      fPos.append(lPos, segPos);

      // Size field
      const fPx = document.createElement('div');
      fPx.className = 'mz-field';
      const lPx = document.createElement('label');
      lPx.textContent = L.lbl_px;
      const segPx = document.createElement('div');
      segPx.className = 'mz-seg';
      [[2, L.px_2], [3, L.px_3], [4, L.px_4]].forEach(([val, txt]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = txt;
        if (prefs.px === val) b.classList.add('active');
        b.addEventListener('click', () => {
          prefs.px = val;
          prefs.customized = true;
          savePrefs(prefs);
          mountZoo();
          renderPage();
        });
        segPx.appendChild(b);
      });
      fPx.append(lPx, segPx);

      gridCtrl.append(fPos, fPx);
      panel.appendChild(gridCtrl);

      // Habitat props selector
      const pLbl = document.createElement('div');
      pLbl.className = 'mz-props-label';
      pLbl.textContent = L.lbl_props;
      const propWrap = document.createElement('div');
      propWrap.className = 'mz-chips';
      for (const item of HABITAT_CATALOG) {
        const on = prefs.props.includes(item.id);
        const lab = document.createElement('label');
        lab.className = 'mz-chip' + (on ? ' on' : '');
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = on;
        cb.addEventListener('change', () => {
          if (cb.checked) {
            if (!prefs.props.includes(item.id)) prefs.props.push(item.id);
          } else {
            prefs.props = prefs.props.filter((x) => x !== item.id);
          }
          prefs.customized = true;
          lab.classList.toggle('on', cb.checked);
          savePrefs(prefs);
          if (zoo) zoo.setProps(prefs.props);
        });
        const sp = document.createElement('span');
        sp.textContent = L.props[item.id] || item.label;
        lab.append(cb, sp);
        propWrap.appendChild(lab);
      }
      panel.append(pLbl, propWrap);
      wrap.appendChild(panel);

      // Cast section
      const castH = document.createElement('h2');
      castH.className = 'mz-section-h';
      const castTitle = document.createElement('span');
      castTitle.textContent = L.sec_cast;
      const castNote = document.createElement('span');
      castNote.className = 'mz-section-note';
      castNote.textContent = L.sec_cast_note;
      castH.append(castTitle, castNote);
      wrap.appendChild(castH);

      const grid = document.createElement('div');
      grid.className = 'mz-grid';
      for (const id of ALL_SPECIES) {
        const info = L.bios[id];
        const on = prefs.species.includes(id);
        const card = document.createElement('article');
        card.className = 'mz-card' + (on ? ' is-on' : '');

        const top = document.createElement('div');
        top.className = 'mz-card-top';
        const portraitBox = document.createElement('div');
        portraitBox.className = 'mz-portrait';
        const cv = document.createElement('canvas');
        portraitBox.appendChild(cv);
        renderPortrait(cv, id, 3);

        const meta = document.createElement('div');
        meta.className = 'mz-card-meta';
        const nm = document.createElement('div');
        nm.className = 'mz-card-name';
        nm.textContent = info.name;
        const rf = document.createElement('div');
        rf.className = 'mz-card-ref';
        rf.textContent = info.ref;
        meta.append(nm, rf);
        top.append(portraitBox, meta);

        const bio = document.createElement('p');
        bio.className = 'mz-card-bio';
        bio.textContent = info.bio;

        const foot = document.createElement('div');
        foot.className = 'mz-card-foot';
        const idTag = document.createElement('span');
        idTag.textContent = '#' + id;
        const sw = document.createElement('label');
        sw.className = 'mz-switch';
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = on;
        cb.addEventListener('change', () => {
          if (cb.checked) {
            if (!prefs.species.includes(id)) prefs.species.push(id);
          } else {
            prefs.species = prefs.species.filter((x) => x !== id);
          }
          prefs.customized = true;
          card.classList.toggle('is-on', cb.checked);
          savePrefs(prefs);
          if (zoo) zoo.setSpecies(prefs.species);
        });
        const swTxt = document.createElement('span');
        swTxt.textContent = L.switch_show;
        sw.append(cb, swTxt);
        foot.append(idTag, sw);

        card.append(top, bio, foot);
        grid.appendChild(card);
      }
      wrap.appendChild(grid);

      // Credits & GPL-3.0 Attribution section
      const cred = document.createElement('section');
      cred.className = 'mz-credits';
      const cH = document.createElement('h3');
      cH.textContent = L.cred_title;
      const cP = document.createElement('p');
      cP.textContent = L.cred_intro;

      const ul = document.createElement('ul');
      ul.className = 'mz-credit-list';
      const credits = [
        ['Obsidian Prism', 'https://github.com/RMvdesi/obsidian-prism', 'RMvdesi — GPL-3.0-only (pixel atlas, dual mascot rig, Dragon & mini companions, habitat props)'],
        ['agy-claude-style', 'https://github.com/0DNANCY/agy-claude-style', '0DNANCY — MIT License (original Purple Cat & pixel mascot foundation)'],
        ['dsh-TUI (Deepy)', 'https://github.com/wp3171216237/dsh-TUI', 'chimney / @wp3171216237 — MIT License (Deepy whale silhouette & spout reference)'],
        ['Claude Clawd', 'https://claude.ai', 'Anthropic — pixel character inspiration (non-commercial personal tribute)'],
        ['Baroque Black Cat (shosta)', 'mascots/NOTICE.txt', 'ShostaKid — custom signature variant & license notice'],
      ];
      for (const [name, href, desc] of credits) {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = href;
        if (href.startsWith('http')) {
          a.target = '_blank';
          a.rel = 'noopener';
        }
        a.textContent = name;
        li.append(a, document.createTextNode(' — ' + desc));
        ul.appendChild(li);
      }

      const cNote = document.createElement('p');
      cNote.className = 'mz-credits-note';
      cNote.textContent = L.cred_note;

      cred.append(cH, cP, ul, cNote);
      wrap.appendChild(cred);
      pageEl.appendChild(wrap);

      // Add standard site footer placeholder and let redesign.js format it
      const ft = document.createElement('footer');
      pageEl.appendChild(ft);
      if (typeof root.rdKhung === 'function') {
        root.rdKhung();
        injectNavEntry();
      }
    }

    // 4. Inject "Mascot Zoo" link into `More ▾` dropdown & footer
    function injectNavEntry() {
      const L = I18N[getLang()];
      const openZooPage = () => {
        if (typeof root.rdDongHet === 'function') root.rdDongHet(null);
        renderPage();
        if (typeof root.showPage === 'function') root.showPage('mascots', null);
      };

      const moreMenu = document.querySelector('.rd-navmore-menu');
      if (moreMenu && !moreMenu.querySelector('[data-mz-link]')) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('data-mz-link', '1');
        btn.textContent = L.nav_label;
        btn.addEventListener('click', openZooPage);
        moreMenu.appendChild(btn);
      }

      // Also add to footer "House" column
      document.querySelectorAll('.rd-ft-grid .rd-ft-col:nth-child(3)').forEach((col) => {
        if (col.querySelector('[data-mz-link]')) return;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('data-mz-link', '1');
        btn.textContent = L.nav_label;
        btn.addEventListener('click', openZooPage);
        col.appendChild(btn);
      });
    }

    // Hook into applyLang so EN/VI switching updates nav link & page copy cleanly
    if (typeof root.applyLang === 'function') {
      const origApplyLang = root.applyLang;
      root.applyLang = function () {
        const res = origApplyLang.apply(this, arguments);
        injectNavEntry();
        if (pageEl.classList.contains('active')) renderPage();
        return res;
      };
    }

    // 5. Watch `#page-reading` for auto-sleep while reading a work
    const readingEl = document.getElementById('page-reading');
    if (readingEl && typeof MutationObserver !== 'undefined') {
      const obs = new MutationObserver(() => {
        if (zoo) zoo.setReadingSleep(readingEl.classList.contains('active'));
      });
      obs.observe(readingEl, { attributes: true, attributeFilter: ['class'] });
    }

    // 6. Celebrate with hearts on Kudos & Bookmark clicks!
    document.addEventListener('click', (e) => {
      if (!zoo) return;
      const target = e.target && e.target.closest
        ? e.target.closest('#btn-kudos, #btn-bookmark, .dt-bm')
        : null;
      if (target) {
        zoo.celebrateAll('heart');
      }
    }, { passive: true });

    // 7. Responsive default switch (if user hasn't manually customized yet)
    if (root.matchMedia) {
      const mq = root.matchMedia('(max-width: 768px)');
      const onMediaChange = () => {
        if (!prefs.customized) {
          prefs = getDefaults();
          mountZoo();
          if (pageEl.classList.contains('active')) renderPage();
        }
      };
      if (mq.addEventListener) mq.addEventListener('change', onMediaChange);
    }

    // 8. Initial mount + hash support (#mascots)
    renderPage();
    injectNavEntry();
    mountZoo();

    if (root.location && root.location.hash === '#mascots') {
      setTimeout(() => {
        if (typeof root.showPage === 'function') root.showPage('mascots', null, 'replace');
      }, 60);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(typeof window !== 'undefined' ? window : globalThis);
