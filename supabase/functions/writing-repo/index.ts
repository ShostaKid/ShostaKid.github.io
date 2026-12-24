// Cầu nối CHỈ ĐỌC tới repo viết (private) cho form Post.
//
// Khoá GitHub nằm ở secret WRITING_REPO_TOKEN, không bao giờ ra tới trình duyệt.
// Deploy với verify_jwt = false vì project ký JWT bằng ES256 còn bộ kiểm có sẵn của
// Edge Functions chỉ hiểu khoá kiểu cũ → hàm TỰ kiểm: hỏi is_admin() bằng chính token
// của người gọi. PostgREST kiểm chữ ký, is_admin() kiểm quyền. Đừng bỏ bước đó.
//
// Người gọi chỉ đọc được file .txt trong ROOTS, ở các nhánh khai trong config.ts.
import { BRANCHES, REPO, ROOTS } from './config.ts';

const SB_URL = Deno.env.get('SUPABASE_URL')!;
const SB_KEY = 'sb_publishable_aOYL383Vt2fI561c0VJqbg_VDcuKqUe'; // khoá công khai, như accounts.js
const MAX_FILES = 20;

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });

class Loi extends Error {
  constructor(public ma: string, public status: number) { super(ma); }
}

async function laAdmin(auth: string | null): Promise<boolean> {
  if (!auth || !/^Bearer\s+\S+$/i.test(auth)) return false;
  const r = await fetch(`${SB_URL}/rest/v1/rpc/is_admin`, {
    method: 'POST',
    headers: { apikey: SB_KEY, Authorization: auth, 'Content-Type': 'application/json' },
    body: '{}',
  });
  if (!r.ok) { await r.body?.cancel(); return false; }
  return (await r.json()) === true;
}

async function github(duong: string, accept: string): Promise<Response> {
  const token = Deno.env.get('WRITING_REPO_TOKEN');
  if (!token) throw new Loi('no_token', 503);
  const r = await fetch(`https://api.github.com/repos/${REPO}/${duong}`, {
    headers: {
      Authorization: `Bearer ${token.trim()}`,
      Accept: accept,
      'User-Agent': 'writing-repo-bridge',
      'X-GitHub-Api-Version': '2022-11-28',
    },
  });
  if (r.ok) return r;
  await r.body?.cancel();
  if (r.status === 401) throw new Loi('bad_token', 502);
  // Token không có quyền với repo private thì GitHub trả 404 chứ không phải 403.
  if (r.status === 404) throw new Loi('not_found', 404);
  if (r.status === 403) throw new Loi('no_access', 502);
  throw new Loi('github_error', 502);
}

const hopLe = (p: unknown): p is string =>
  typeof p === 'string' && p.endsWith('.txt') && ROOTS.some((g) => p.startsWith(g)) &&
  !p.split('/').some((x) => x === '' || x === '.' || x === '..');

async function lietKe() {
  const kq = await Promise.allSettled(BRANCHES.map(async (b) => {
    const r = await github(`git/trees/${encodeURIComponent(b.ref)}?recursive=1`, 'application/vnd.github+json');
    const { tree } = await r.json();
    return (tree as { path: string; type: string; sha: string }[])
      .filter((f) => f.type === 'blob' && hopLe(f.path))
      .map((f) => ({ branch: b.label, path: f.path, sha: f.sha }));
  }));
  const hong = kq.filter((k) => k.status === 'rejected') as PromiseRejectedResult[];
  // Một nhánh bị xoá thì vẫn dùng nhánh còn lại; hỏng hết mới báo lỗi.
  if (hong.length === kq.length) throw hong[0].reason;
  return {
    files: kq.flatMap((k) => (k.status === 'fulfilled' ? k.value : [])),
    missing: BRANCHES.filter((_, i) => kq[i].status === 'rejected').map((b) => b.label),
  };
}

async function doc(files: unknown) {
  if (!Array.isArray(files) || !files.length || files.length > MAX_FILES) throw new Loi('bad_request', 400);
  const viec = files.map((f) => {
    const nhanh = BRANCHES.find((b) => b.label === f?.branch);
    if (!nhanh || !hopLe(f?.path)) throw new Loi('bad_request', 400);
    return { nhanh, path: f.path as string };
  });
  return {
    files: await Promise.all(viec.map(async ({ nhanh, path }) => {
      const p = path.split('/').map(encodeURIComponent).join('/');
      const r = await github(`contents/${p}?ref=${encodeURIComponent(nhanh.ref)}`, 'application/vnd.github.raw+json');
      return { branch: nhanh.label, path, text: await r.text() };
    })),
  };
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'bad_request' }, 405);
  try {
    if (!(await laAdmin(req.headers.get('Authorization')))) return json({ error: 'forbidden' }, 403);
    const body = await req.json().catch(() => null);
    if (body?.action === 'list') return json(await lietKe());
    if (body?.action === 'read') return json(await doc(body.files));
    return json({ error: 'bad_request' }, 400);
  } catch (e) {
    if (e instanceof Loi) return json({ error: e.ma }, e.status);
    console.error('writing-repo:', e instanceof Error ? e.message : 'unknown');
    return json({ error: 'server_error' }, 500);
  }
});
