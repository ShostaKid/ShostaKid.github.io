// =============================================
// Gợi ý nhạc từ GitHub Releases cho mọi ô "Link nhạc" (form Post, từng chương, About, Notes desk).
// Script cổ điển, nạp sau app.js. Bấm vào ô là hiện các file nhạc trong Releases, mới tải lên xếp trước;
// gõ để lọc, chọn là điền link + tên + nguồn. Dán link như cũ vẫn được.
// Nghe sự kiện ở document nên ô của chương thêm sau này tự có, không phải gắn riêng.
// API releases công khai, không cần khoá (giới hạn 60 lượt/giờ/IP → giữ danh sách 60 giây).
// Dựng 100% bằng createElement / textContent.
// =============================================
(function () {
  'use strict';
  const API = 'https://api.github.com/repos/ShostaKid/ShostaKid.github.io/releases?per_page=100';
  const DUOI = /\.(mp3|m4a|aac|ogg|oga|opus|wav|flac|mp4)$/i;
  const HAN = 60000;

  let ds = null, luc = 0, dangTai = null, loi = false;
  let o = null, hop = null, hien = [], chi = -1;      // ô đang mở, khung gợi ý, các mục đang hiện, mục đang chọn
  let cu = '', vuaVao = false, tuDien = false;        // link có sẵn lúc bấm vào ô

  const laO = el => !!(el && el.matches && el.matches('.pw-m-url, #nta-url'));
  const laLink = s => /^https?:\/\//i.test(s);
  const khoa = u => { try { return decodeURIComponent(u).toLowerCase(); } catch (_) { return String(u).toLowerCase(); } };
  const boDau = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();

  // GitHub đổi khoảng trắng và ký tự lạ trong tên file thành dấu chấm; đuôi "_0_896" là đoạn cắt (giây) do trang tải nhạc gắn.
  function docTen(file) {
    let s = file.replace(DUOI, ''), dai = null;
    const m = /[._]*_(\d+)_(\d+)$/.exec(s);
    if (m && +m[2] > +m[1]) { dai = m[2] - m[1]; s = s.slice(0, m.index); }
    s = s.replace(/^y2mate\.is\.-\./i, '').replace(/[.\-]*\.\d+\.kbps/i, '');
    if (!/[. ]/.test(s)) s = s.replace(/-/g, ' ');
    s = s.replace(/\._\./g, ' / ').replace(/_\./g, ': ').replace(/\.s\./g, '’s ').replace(/[._]+/g, ' ')
      .replace(/\b(No|Op|Nr) ?(?=\d)/gi, '$1. ').replace(/\s+/g, ' ').trim();
    return { ten: s || file, dai };
  }
  const phut = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');

  function tai() {
    if (dangTai) return dangTai;
    if (ds && Date.now() - luc < HAN) return Promise.resolve();
    dangTai = (async () => {
      try {
        const [r, daDung] = await Promise.all([
          fetch(API, { headers: { Accept: 'application/vnd.github+json' } }),
          window.fetchTrackChoices ? window.fetchTrackChoices().catch(() => []) : []
        ]);
        if (!r.ok) throw new Error('HTTP ' + r.status);
        // Bản đã dùng ở một truyện thì lấy lại đúng cái tên đã đặt lúc đó.
        const tenCu = new Map((daDung || []).filter(x => x.name).map(x => [khoa(x.url), x.name]));
        ds = (await r.json()).flatMap(x => x.assets || [])
          .filter(a => a.state === 'uploaded' && DUOI.test(a.name))
          .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))
          .map(a => {
            const d = docTen(a.name), ten = tenCu.get(khoa(a.browser_download_url)) || d.ten;
            return { url: a.browser_download_url, file: a.name, ten, dai: d.dai, ngay: a.created_at,
              tim: boDau(ten + ' ' + d.ten + ' ' + a.name) };
          });
        luc = Date.now(); loi = false;
      } catch (_) { loi = true; }
      dangTai = null;
    })();
    return dangTai;
  }

  function mo(el) {
    o = el;
    if (!hop) {
      hop = dtEl('div', { class: 'tp-hop', id: 'tp-hop', role: 'listbox' });
      hop.addEventListener('mousedown', e => e.preventDefault());    // giữ focus ở ô nhập
    }
    hop.setAttribute('aria-label', t('tp_label'));
    el.parentElement.classList.add('tp-cha');
    el.after(hop);
    hop.style.top = (el.offsetTop + el.offsetHeight) + 'px';
    hop.style.left = el.offsetLeft + 'px';
    hop.style.width = el.offsetWidth + 'px';
    el.setAttribute('role', 'combobox'); el.setAttribute('aria-autocomplete', 'list');
    el.setAttribute('aria-controls', 'tp-hop'); el.setAttribute('aria-expanded', 'true');
    el.setAttribute('autocomplete', 'off');
    ve();
    // Ô nằm thấp thì khung mở ra ngoài màn hình → cuộn vào. Đợi một nhịp để cuộn không chen giữa lúc đang bấm.
    const lo = () => { if (o === el) hop.scrollIntoView({ block: 'nearest' }); };
    if (!ds || Date.now() - luc >= HAN) tai().then(() => { if (o === el) { ve(); setTimeout(lo, 200); } });
    else setTimeout(lo, 200);
  }
  function dong() {
    if (o) { o.setAttribute('aria-expanded', 'false'); o.removeAttribute('aria-activedescendant'); }
    if (hop) hop.remove();
    o = null; chi = -1;
  }
  function ve() {
    const go = o.value.trim(), link = laLink(go) ? khoa(go) : '';
    const tu = link ? [] : boDau(go).split(/\s+/).filter(Boolean);
    hien = (ds || []).filter(x => tu.every(w => x.tim.includes(w)));
    hop.textContent = ''; chi = -1; o.removeAttribute('aria-activedescendant');
    if (!hien.length) {
      hop.append(dtEl('div', { class: 'tp-bao', onclick: dong }, t(ds ? 'tp_none' : loi ? 'tp_err' : 'tp_loading')));
      return;
    }
    hien.forEach((x, i) => {
      const ngay = new Date(x.ngay).toLocaleDateString(laVi() ? 'vi-VN' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
      const m = dtEl('div', { class: 'tp-muc', id: 'tp-' + i, role: 'option', 'aria-selected': 'false', title: x.file },
        dtEl('span', { class: 'tp-ten' }, x.ten),
        dtEl('span', { class: 'tp-phu' }, (x.dai ? phut(x.dai) + ' · ' : '') + ngay));
      if (link && khoa(x.url) === link) m.classList.add('tp-dang');
      m.addEventListener('click', () => chon(x));
      hop.append(m);
    });
  }
  function toi(i) {
    if (!hien.length) return;
    if (chi >= 0) { const a = hop.children[chi]; a.classList.remove('on'); a.setAttribute('aria-selected', 'false'); }
    chi = (i + hien.length) % hien.length;
    const b = hop.children[chi];
    b.classList.add('on'); b.setAttribute('aria-selected', 'true'); b.scrollIntoView({ block: 'nearest' });
    o.setAttribute('aria-activedescendant', b.id);
  }

  function chon(x) {
    const el = o, nhac = el.closest('.pw-music');
    const doi = cu && khoa(cu) !== khoa(x.url);        // thay một bản khác đang có sẵn
    const q = s => nhac ? nhac.querySelector(s) : null;
    const ten = nhac ? q('.pw-m-name') : document.getElementById('nta-piece');
    el.value = x.url;
    // Tên tự gõ thì giữ; tên của bản cũ thì thay. Mốc giây cũng thuộc về bản cũ nên xoá theo.
    // Notes desk: tên bản là tiêu đề của note, chỉ điền khi còn trống.
    if (ten && (!ten.value.trim() || (doi && nhac))) ten.value = x.ten;
    if (doi) [q('.pw-m-start'), q('.pw-m-end'), nhac ? null : document.getElementById('nta-start')].forEach(e => { if (e) e.value = ''; });
    if (q('.pw-m-source')) q('.pw-m-source').value = 'github';
    cu = x.url;
    dong();
    tuDien = true; el.dispatchEvent(new Event('input', { bubbles: true })); tuDien = false;   // Notes desk suy nguồn từ sự kiện này
  }

  document.addEventListener('focusin', e => {
    if (!laO(e.target)) return;
    cu = laLink(e.target.value.trim()) ? e.target.value.trim() : '';
    vuaVao = true; mo(e.target);
  });
  document.addEventListener('click', e => {
    if (!laO(e.target)) return;
    if (vuaVao && laLink(e.target.value)) e.target.select();   // có link sẵn: bôi đen để gõ là tìm luôn
    vuaVao = false;
    if (!o) mo(e.target);
  });
  document.addEventListener('input', e => {
    if (tuDien || !laO(e.target)) return;
    if (laLink(e.target.value.trim())) dong(); else if (o) ve(); else mo(e.target);
  });
  document.addEventListener('keydown', e => {
    if (!laO(e.target) || e.isComposing) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!o) mo(e.target);
      toi(e.key === 'ArrowDown' ? chi + 1 : (chi < 0 ? -1 : chi - 1));
    } else if (e.key === 'Enter' && o && chi >= 0) { e.preventDefault(); chon(hien[chi]); }
    else if (e.key === 'Escape' && o) { e.stopPropagation(); dong(); }
  });
  document.addEventListener('focusout', e => {
    if (!laO(e.target)) return;
    const el = e.target, v = el.value.trim(), sel = el.closest('.pw-music') && el.closest('.pw-music').querySelector('.pw-m-source');
    dong();
    // Chữ đang gõ để tìm mà bỏ ngang thì trả lại link cũ, không để lọt vào DB như một link nhạc.
    if (!v || laLink(v)) return;
    if (/^[\w-]+(\.[\w-]+)+\/\S+$/.test(v)) { el.value = 'https://' + v; el.dispatchEvent(new Event('change', { bubbles: true })); return; }
    if (sel && sel.value === 'youtube' && typeof ytIdTuUrl === 'function' && ytIdTuUrl(v)) return;
    el.value = cu;
  });
})();
