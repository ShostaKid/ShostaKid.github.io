// "Lấy từ repo" ở form Post: chọn fic trong repo viết (private) rồi đổ vào form.
// Repo không bao giờ được gọi thẳng từ đây — đi qua Edge Function `writing-repo`,
// nơi giữ khoá GitHub và kiểm quyền admin. File này chỉ dựng danh sách và điền ô;
// KHÔNG lưu gì vào DB, bấm Lưu vẫn là việc của accounts.js.

// ---------- phần thuần (không đụng DOM) ----------
const LA_MA = { I: 1, II: 2, III: 3, IV: 4, V: 5, VI: 6, VII: 7, VIII: 8, IX: 9, X: 10, XI: 11, XII: 12 };
const tenFile = (p) => p.slice(p.lastIndexOf('/') + 1).replace(/\.txt$/, '');

function soCua(mau) {
  const m = /^(?:ch)?(\d+)$/i.exec(mau || '');
  return m ? +m[1] : (LA_MA[mau] || null);
}

// Số chương nằm ở mảnh tên đầu tiên mà các file KHÁC nhau và đều đọc ra số:
// SQ9-III_x → III, ch2_Mac_Anh → 2, Piano-Concerto-No-2_1_x → 1 (số 2 của tên bản thì giống nhau).
export function xepChuong(files) {
  const manh = files.map((f) => tenFile(f.path).split(/[-_ ]+/));
  const dai = Math.min(...manh.map((m) => m.length));
  for (let i = 0; i < dai; i++) {
    const so = manh.map((m) => soCua(m[i]));
    if (so.every((s) => s !== null) && new Set(so).size === files.length) {
      return files.map((f, k) => [so[k], f]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    }
  }
  return files.slice().sort((a, b) => a.path.localeCompare(b.path, 'en', { numeric: true }));
}

// "Bolero_libai-uyennhi" → tên "Bolero", cặp "libai uyennhi".
export function tachTen(goc) {
  const s = goc.replace(/_(ClaudeCode|Antigravity)$/i, '');
  const k = s.lastIndexOf('_');
  const dep = (x) => x.replace(/[-_]+/g, ' ').trim();
  const ten = dep(k > 0 ? s.slice(0, k) : s);
  return { ten: ten.charAt(0).toUpperCase() + ten.slice(1), cap: k > 0 ? dep(s.slice(k + 1)) : '' };
}

// Gom file thành fic: mỗi thư mục là một fic, file nằm lẻ là fic một chương.
// `drafts/Request/` chỉ là ngăn chứa, không phải một fic.
export function gomFic(files) {
  const nhom = new Map();
  files.forEach((f) => {
    const p = f.path.split('/').slice(1);
    if (p.length > 1 && /^request$/i.test(p[0])) p.shift();
    const goc = p.length > 1 ? p.slice(0, -1).join('/') : tenFile(f.path);
    const thuMuc = f.path.slice(0, f.path.lastIndexOf('/'));
    const khoa = f.branch + '|' + thuMuc + '|' + (p.length > 1 ? '' : goc);
    if (!nhom.has(khoa)) {
      const t = tachTen(goc.split('/').pop());
      // Thư mục không ghi cặp đôi thì lấy từ tên file. `ngan` để phân biệt hai bản cùng tên ở hai ngăn.
      nhom.set(khoa, { ten: t.ten, cap: t.cap || tachTen(tenFile(f.path)).cap, branch: f.branch, files: [],
        ngan: f.path.startsWith('drafts/') ? (/^drafts\/request\//i.test(f.path) ? 'Request/' : '') : f.path.split('/')[0] });
    }
    nhom.get(khoa).files.push(f);
  });
  // Cùng một fic, nội dung giống hệt, có ở hai nhánh hay hai thư mục thì chỉ hiện một lần.
  const thay = new Set();
  return [...nhom.values()]
    .map((g) => ({ ...g, files: xepChuong(g.files) }))
    .filter((g) => {
      const dau = g.files.map((f) => f.sha).join();
      return thay.has(dau) ? false : thay.add(dau);
    })
    .sort((a, b) => a.ten.localeCompare(b.ten, 'vi', { numeric: true }) || a.cap.localeCompare(b.cap));
}

const chuTran = (s) => s.replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '')
  .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
  .replace(/\s+/g, ' ').trim();

// Tách các dòng tên in đậm căn giữa ở đầu file. Dòng nhịp (in nghiêng) vẫn ở lại trong bài.
export function tachDau(text) {
  let con = text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').trim();
  const dam = [];
  const re = /^<p align="center">\s*<(b|strong)>([\s\S]*?)<\/\1>\s*<\/p>\s*/i;
  for (let m; (m = re.exec(con)); con = con.slice(m[0].length)) dam.push(chuTran(m[2]));
  const n = /^<p align="center">\s*<em>([\s\S]*?)<\/em>\s*<\/p>/i.exec(con);
  return { dam, nhip: n ? chuTran(n[1]).replace(/\.$/, '') : '', content: con };
}

function tenChuong(dam, nhip) {
  if (!dam) return /^[IVX]+\.\s/.test(nhip) ? nhip : '';
  const so = /^([IVX]+)\.?$/.exec(dam);            // chỉ có "II" → ghép với dòng nhịp
  return so && nhip ? so[1] + '. ' + nhip : dam;
}

// Nội dung các file (đã xếp thứ tự) → tên truyện + danh sách chương.
export function dungFic(ten, texts) {
  const d = texts.map(tachDau);
  let title = ten;
  const dau = d[0].dam;
  const nhieu = d.length > 1;
  // Dòng đậm đầu tiên là tên TRUYỆN khi: fic một chương; hoặc chương đầu có hai dòng đậm;
  // hoặc chỉ mình chương đầu có dòng đậm. Còn lại nó là tên chương.
  if (dau.length && (!nhieu || dau.length > 1 || d.slice(1).every((x) => !x.dam.length))) title = dau.shift();
  return {
    title,
    chapters: d.map((x) => ({
      title: nhieu || x.dam.length ? tenChuong(x.dam[x.dam.length - 1], x.nhip) : '',
      content: x.content
    }))
  };
}

export function laTiengViet(text) {
  const n = (text.normalize('NFC').match(/[ăđơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/gi) || []).length;
  return n > text.length * 0.02;
}

const khongDau = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd')
  .replace(/[^a-z0-9]+/g, ' ').trim();
export function khopTim(g, q) {
  const kho = khongDau(g.ten + ' ' + g.cap + ' ' + g.branch);
  return khongDau(q).split(' ').every((x) => kho.includes(x));
}

// ---------- giao diện ----------
const LOI = {
  no_token: 'repo_e_token', bad_token: 'repo_e_token', no_access: 'repo_e_access',
  not_found: 'repo_e_access', forbidden: 'repo_e_admin'
};

export function ganLayTuRepo({ sb, tr, say, raw, themChuong, daLuu }) {
  const $ = (id) => document.getElementById(id);
  const hop = $('pw-repo'), nut = $('pw-repo-mo');
  let ds = null;        // danh sách fic, giữ tới khi mở lại form
  let luot = 0;         // tăng mỗi lần form được nạp lại → kết quả về muộn bị bỏ
  let dich = null;      // khối chương đang chờ nội dung; null = lấy cả fic
  let ban = false;

  const el = (the, lop, chu) => {
    const e = document.createElement(the);
    if (lop) e.className = lop;
    if (chu !== undefined) e.textContent = chu;
    return e;
  };

  async function goi(body) {
    const { data, error } = await sb.functions.invoke('writing-repo', { body });
    if (!error) return data;
    let ma = '';
    try { ma = (await error.context.json()).error; } catch (_) { /* mất mạng, không có thân trả lời */ }
    throw new Error(LOI[ma] || 'repo_e_net');
  }

  function dong() { hop.hidden = true; hop.textContent = ''; dich = null; }

  async function mo(khoi) {
    if (ban) return;
    dong();
    say(null);
    dich = khoi || null;
    const l = luot;
    // Bảng nằm ngay dưới chỗ vừa bấm: dưới nút đầu form, hoặc trong khối chương.
    if (khoi) khoi.querySelector('.pw-ch-actions').after(hop); else nut.after(hop);
    hop.hidden = false;
    hop.append(el('div', 'field-hint', tr('repo_loading')));
    if (!ds) {
      try {
        const kq = await goi({ action: 'list' });
        if (l !== luot) return;
        ds = gomFic(kq.files);
      } catch (e) {
        if (l === luot) { dong(); say(e.message, true); }
        return;
      }
    }
    if (!hop.hidden && dich === (khoi || null)) veBang();
  }

  function veBang() {
    hop.textContent = '';
    hop.append(el('div', 'pw-cho-tieu', tr(dich ? 'repo_pick_ch' : 'repo_pick_fic')));
    const tim = el('input', 'pw-repo-tim');
    tim.type = 'search'; tim.placeholder = tr('repo_search'); tim.setAttribute('aria-label', tr('repo_search'));
    // Enter trong ô tìm không được kích nút nào của form.
    tim.addEventListener('keydown', (e) => { if (e.key === 'Enter') e.preventDefault(); });
    const danh = el('div', 'pw-cho-ds pw-repo-ds');
    const ve = () => {
      danh.textContent = '';
      const co = ds.filter((g) => khopTim(g, tim.value));
      if (!co.length) danh.append(el('div', 'pw-cho-muc', tr('repo_none')));
      co.forEach((g) => (dich ? g.files : [null]).forEach((f) => {
        const b = el('button', 'pw-cho-muc');
        b.type = 'button';
        b.append(el('b', '', g.ten));
        b.append(el('span', '', [g.cap,
          f ? tenFile(f.path) : tr('repo_n_ch').replace('{n}', g.files.length),
          g.branch, g.ngan].filter(Boolean).join(' · ')));
        b.addEventListener('click', () => (f ? layChuong(dich, f) : layFic(g)));
        danh.append(b);
      }));
    };
    tim.addEventListener('input', ve);
    ve();
    const huy = el('button', 'mini-btn pw-cho-huy', tr('repo_close'));
    huy.type = 'button';
    huy.addEventListener('click', dong);
    hop.append(tim, danh, huy);
    tim.focus();
  }

  async function doc(files) {
    ban = true;
    hop.querySelectorAll('button,input').forEach((x) => { x.disabled = true; });
    say('repo_loading');
    try {
      return (await goi({ action: 'read', files: files.map(({ branch, path }) => ({ branch, path })) })).files;
    } finally {
      ban = false;
      hop.querySelectorAll('button,input').forEach((x) => { x.disabled = false; });
    }
  }

  const nguon = (khoi, f) => { khoi.dataset.repo = JSON.stringify({ branch: f.branch, path: f.path }); };

  async function layFic(g) {
    if (ban) return;
    const l = luot;
    let kq;
    try { kq = await doc(g.files); } catch (e) { if (l === luot) say(e.message, true); return; }
    // Trong lúc chờ, form có thể đã mở truyện khác hoặc vừa được Lưu.
    if (l !== luot) return;
    if (daLuu()) { dong(); say('repo_saved_already', true); return; }
    const cu = [...document.querySelectorAll('#pw-chapters .pw-ch')];
    if (cu.some((k) => k.querySelector('.pw-ch-body').value.trim()) && !window.confirm(tr('repo_replace_all'))) { say(null); return; }
    const fic = dungFic(g.ten, kq.map((f) => f.text));
    dong();
    cu.forEach((k) => k.remove());
    if (!$('pw-title').value.trim()) $('pw-title').value = fic.title.slice(0, 200);
    fic.chapters.forEach((c, i) => nguon(themChuong({ title: c.title.slice(0, 200), content: c.content }), g.files[i]));
    $('pw-lang-vi').checked = laTiengViet(kq.map((f) => f.text).join(' '));
    say(raw(tr('repo_done').replace('{n}', fic.chapters.length)));
  }

  async function layChuong(khoi, f) {
    if (ban) return;
    const l = luot;
    const o = khoi.querySelector('.pw-ch-body'), t = khoi.querySelector('.pw-ch-title');
    if (o.value.trim() && !window.confirm(tr('repo_replace_ch'))) return;
    let kq;
    try { kq = await doc([f]); } catch (e) { if (l === luot) say(e.message, true); return; }
    if (l !== luot || !khoi.isConnected) return;
    const d = tachDau(kq[0].text);
    o.value = d.content;
    if (!t.value.trim()) t.value = tenChuong(d.dam[d.dam.length - 1], d.nhip).slice(0, 200);
    nguon(khoi, f);
    dong();
    say('repo_done_ch');
  }

  nut.addEventListener('click', () => {
    if (daLuu()) { say('repo_saved_already', true); return; }
    if (!hop.hidden && !dich) dong(); else mo(null);
  });

  return {
    // Chương đã biết nguồn thì lấy lại đúng file đó, chưa biết thì mở bảng chọn.
    chuong(khoi) {
      if (khoi.dataset.repo) layChuong(khoi, JSON.parse(khoi.dataset.repo)); else mo(khoi);
    },
    // Khối chương sắp bị gỡ: bảng đang nằm trong nó thì phải đưa ra ngoài, không là mất luôn bảng.
    roiChuong(khoi) { if (khoi.contains(hop)) { dong(); nut.after(hop); } },
    // Form nạp lại: bỏ mọi việc đang chờ, đọc lại danh sách ở lần mở sau. Đang SỬA truyện thì
    // không cho đổ cả fic, vì thay hết khối chương là lúc Lưu sẽ xoá các chương đã đăng.
    nap(dangSua) { luot++; ds = null; dong(); nut.after(hop); nut.style.display = dangSua ? 'none' : ''; }
  };
}
