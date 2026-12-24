# CLAUDE.md

Hướng dẫn cho Claude Code khi làm việc trong repo này.

## Dự án là gì

**ShostaKid.github.io** — fanfic archive cá nhân của ShostaKid, theo phong cách AO3
nhưng giao diện riêng (gothic/classical, hai theme sáng-tối, song ngữ EN/VI).
Truyện được đặt tên theo tác phẩm cổ điển (Toccata, Nocturne, Piano Concerto...),
mỗi "chapter" là một "movement". Fandom chính: Figure Skating RPF, Reverse: 1999,
Honkai: Star Rail, Genshin Impact, Spider-Verse.

Repo anh em: **ShostaKid/DaVaoTruyenRa** — bản tiếng Việt của cùng website.
Chưa đụng tới trong giai đoạn này, nhưng mọi thay đổi schema/backend sau này
phải tính đến việc nó cũng sẽ dùng chung backend.

## Stack hiện tại

- **Static site thuần**, không build step cho frontend, không framework, không bundler.
- Host trên **GitHub Pages** (`ShostaKid.github.io`).
- Website tách thành **4 file** (trước 28/09/2026 gộp cả vào một `index.html`
  ~5.900 dòng; đã tách cơ học, không đổi logic — xem "Tách file" bên dưới):
  - `index.html` (~660 dòng) — thuần HTML của cả các "page" (home / works /
    opus / reading / about...) trong cùng một file, và 2 thẻ nạp `app.js` +
    `accounts.js`. Điều hướng là SPA thủ công bằng `showPage(id)`.
  - `style.css` (~900 dòng) — toàn bộ CSS, nạp bằng `<link>` trong `<head>`.
  - `app.js` (~2.000 dòng) — script thường (không `type="module"`): giao diện
    đĩa than (Home/Works/Opus), trình đọc, i18n, theme, nhạc, filter...
  - `accounts.js` (~2.400 dòng) — `<script type="module">`: mọi thứ đụng
    Supabase (tài khoản, comment, kudos, bookmark, form Post...).
  - Hai file JS giao tiếp qua `window.*` (khoảng 37 chỗ gán) — xem "Tách file".
- Nội dung truyện: đọc từ **`chapters.content` trong Supabase** (bước 6), vẫn qua
  `txtToHtml()` để dựng HTML. File `.txt` trong `content/chapters/` (63 file) **giữ lại làm dự
  phòng** khi không gọi được DB — chủ repo đã chốt không xoá.
- Nhạc nền per-chapter: file audio host trên **GitHub Releases** (tag `music-v1`),
  phát bằng `<audio>` với `start`/`end` offset.
- State phía client: `localStorage` (`sk-continue` = vị trí đọc dở, `sk-fontsize`).

### Cấu trúc thư mục (cập nhật 12/2026)

Từ 12/2026 file không còn nằm hết ở gốc repo:

- Gốc: `index.html`, `commissions.html`, `fics.json` (Action ghi, `app.js` fetch tương đối — **không chuyển**),
  `favicon.svg`, `apple-touch-icon.png`, `README.md`, `LICENSE`, `CLAUDE.md`.
- `assets/css/` — `style.css`, `redesign.css`, `commissions.css`.
- `assets/js/` — `app.js`, `accounts.js`, `redesign.js`, `rehearsal.js`, `notes.js`, `notes-admin.js`, `commissions.js`.
- `content/chapters/` — 63 file `.txt` (dự phòng).
- `supabase/migrations/` — file SQL migration lưu lại (30, 31).
- Giữ nguyên: `fics/`, `scripts/`, `mascots/`, `.github/workflows/`.

Thêm file CSS/JS mới thì đặt vào `assets/` và nạp bằng đường dẫn `assets/...?v=1`.
Phần "Tách file" bên dưới là lịch sử, đường dẫn trong đó là đường dẫn cũ ở gốc.

### Tách file (28/09/2026)

Trước đó cả CSS lẫn JS đều nằm inline trong một `index.html` ~5.900 dòng. Đã tách
**cơ học** sang `style.css` / `app.js` / `accounts.js` — di chuyển nguyên văn, không
đổi một dòng logic, không đổi tên hàm/biến, không refactor. Đã kiểm chứng bằng
cách ghép cả 4 file lại và diff/checksum với bản gốc trước khi tách: khớp tuyệt
đối. `index.html` nạp 3 file kia bằng:

```html
<link rel="stylesheet" href="style.css?v=1">
<script src="app.js?v=1"></script>
<script type="module" src="accounts.js?v=1"></script>
```

**Sửa `style.css`, `app.js` hay `accounts.js` thì PHẢI tăng số `?v=` trong
`index.html`** (`?v=1` → `?v=2`...) — GitHub Pages cache các file tĩnh, không
tăng version thì trình duyệt của người đọc có thể giữ bản cũ.

### Dữ liệu truyện đang nằm ở đâu

Có **hai nguồn song song, phải sửa cả hai khi thêm/sửa fic**:

1. **`fics/*.yaml`** — nguồn chuẩn cho *trình đọc*. Mỗi fic một file, tên
   `NNN-slug.yaml`; số `NNN` quyết định thứ tự và cũng chính là index `openFic(i)`.
   Build bằng `scripts/build_fics.py` (chạy tự động qua GitHub Action
   `.github/workflows/build-fics.yml`) → gộp thành **`fics.json`** ở gốc repo,
   và Action tự commit ngược lại. Frontend `fetch('fics.json')` lúc load.

   Schema YAML (bắt buộc: `title`, `fandom`, `files`, `chapters`):
   ```yaml
   title: Piano concerto no.2 in F major
   subtitle: For you                    # hoặc null
   fandom: Figure Skating RPF           # chuỗi tự do, 1 giá trị duy nhất
   warning: null                        # chuỗi tự do hoặc null
   summary: ...                         # có thể chứa HTML thô (<p>, <em>)
   tags: [Anna Shcherbakova/Alexandra Trusova]   # thực chất là SHIP, không phải tag tự do
   date: '2026-07-17'
   featured: false                      # true → hiện ở mục "My Favorite Children"
   music:                               # object đơn HOẶC array song song với chapters
     - {source: github, url: ..., start: 15}
   musicName: Shostakovich - Piano concerto no.2   # string HOẶC array
   files: [Piano concerto 2.1.txt, ...] # tên file .txt trong content/chapters/, theo thứ tự chapter
   chapters: [Movement I, Movement II]  # tên chapter, cùng độ dài với files
   ```

2. ~~Thẻ `.fic-card` hard-code trong `index.html`~~ — **đã xoá hết ở bước 5.**
   36 thẻ viết tay không còn nữa; trang Works và trang Home đều dựng từ Supabase.
   `fics.json` giờ có hai việc: cấp `files` / `chapters` / `music` cho trình đọc,
   và làm **bản dự phòng** cho danh sách khi không gọi được DB.

Ba nguồn này **phải luôn khớp nhau**. Sửa fic là sửa cả YAML lẫn DB, rồi để
Action dựng lại `fics.json`. Cách kiểm nhanh xem có lệch không: băm
`title|subtitle|summary` và `warning|ships` và `fandom` ở hai phía rồi so
(xem lịch sử hội thoại bước 5 — lần đó bắt được 30 chỗ lệch).

### Những chỗ đã biết là lệch / nợ kỹ thuật

- ~~`Violin concerto 2.3.txt` không tồn tại; 2 file mồ côi~~ — **đã xử xong ở bước 6.**
  Thực tế là **3** file mồ côi chứ không phải 2, và hai trong số đó là truyện thật
  chưa có ở đâu khác: chương 3 của fic-34 (nằm dưới cái tên
  `Violin_concerto_no.2_movement_III_trusokova (1).txt`) và chương 3 của fic-32.
  Cả hai đã vào DB + YAML, `published`. File thứ ba (`Sonata for cello.txt`) không
  thuộc fic nào nên đã xoá. Giờ 63 file `.txt` = 63 chương, khớp một-một.
- Ship bị gõ sai chính tả tạo thành tag trùng lặp: `Neuvillette/Furina` vs
  `Nevuillette/Furina` — cùng một ship, đã gộp.
- **`Khaslana/Cyrne` KHÔNG phải lỗi gõ của `Phainon/Cyrene`.** Hai nhãn này cùng
  gắn trên `014-impromptu-no2` (nội dung cuckold: Cyrene đi với "bạn" Khaslana,
  còn Phainon nghĩ khác) → đó là hai ship khác nhau, gộp lại là làm hỏng nghĩa
  của truyện. Chỉ sửa lỗi gõ `Cyrne` → `Cyrene`.
- ~~`const REPO` trỏ raw content sang `lavaknight2017-rgb/ShostaKid.github.io`~~ — **12/2026:
  đổi thành `'content/chapters/'`** (đọc ngay trên site này). 63 file ở hai nơi đã đối chiếu khớp từng byte.
- ~~Khoá anon của project cũ `ggbahdhmtgaemgblfdum` nằm trong `index.html`~~ —
  **đã xoá ở bước 4** cùng toàn bộ khối comment cũ. Project đó (ap-south-1) đang
  paused và không còn được tham chiếu ở đâu trong repo.

## Kế hoạch đang làm

Rebuild sang backend thật trên **Supabase**, **giữ nguyên giao diện hiện tại**:

- Tài khoản người dùng thật (Supabase Auth) thay cho comment ẩn danh.
- Kudos / bookmark / comment kiểu AO3.
- Works, chapters, tag, fandom, ship, warning chuyển từ YAML/HTML hard-code
  sang bảng Postgres; nội dung chapter chuyển từ file `.txt` sang cột trong DB
  (hoặc Supabase Storage), bỏ dần `fics.json` + thẻ hard-code.
- Đa phương tiện (nhạc, ảnh) chuyển dần sang Supabase Storage thay cho GitHub Releases.
- Frontend dự kiến vẫn dùng `supabase-js` từ CDN (import trong `accounts.js`), chưa đổi sang framework.

Project Supabase đích: **`oseddxgmwbeduazbomuf`** ("ShostaKid update web",
ap-northeast-1, ACTIVE) — schema `public` hiện có 17 bảng và toàn bộ dữ liệu truyện.

### Quy tắc bắt buộc

- **RLS (Row Level Security) là BẮT BUỘC cho MỌI bảng mới.** Không được tạo bảng
  trong schema `public` mà không `ENABLE ROW LEVEL SECURITY` và không có policy
  tương ứng. Bảng bật RLS mà không có policy = chặn hết, đó là mặc định an toàn;
  bảng không bật RLS = lộ toàn bộ dữ liệu qua anon key của PostgREST.
- Không bao giờ đưa `service_role` key vào code frontend hay commit vào repo.
  Chỉ `anon` / publishable key mới được xuất hiện ở client.
- **Không chạy migration / tạo bảng thật khi chưa được chủ repo duyệt rõ ràng.**
  Trình bày SQL ra trước, đợi xác nhận rồi mới `apply_migration`.
- Giai đoạn hiện tại: **không sửa giao diện, không đụng vào file web**
  (`index.html`, CSS, các file `.txt`) trừ khi được yêu cầu.

## Trạng thái backend (cập nhật 2026-08-30)

Schema đã được **tạo thật** trên project `oseddxgmwbeduazbomuf`. 17 bảng, 48 policy,
20 function, RLS bật đủ 17/17, 2 bucket Storage (`avatars`, `work-images`). Dữ liệu (đo 2026-09-30):
56 truyện, 92 chương (tất cả published), 27 profile.

Migration đã chạy, theo thứ tự:

1. `enums_and_utility_functions`
2. `core_tables`
3. `security_helper_functions`
4. `enable_rls_and_policies`
5. `triggers_signup_moderation_counters`
6. `harden_function_search_path_and_execute`
7. `grant_dml_to_api_roles`
8. `revoke_trigger_function_execute_from_public`
9. `create_avatars_bucket`
10. `lock_down_rls_auto_enable`
11. `kudos_allow_guests`
12. `comments_rate_limit`
13. `restrict_posting_to_admin`
14. `restrict_tag_creation_to_admin`
15. `auto_assign_legacy_id`
16. `create_work_images_bucket`
17. `fix_chapters_insert_allow_admin`
18. `create_site_content`
19. `add_cover_crop`
20. `restricted_show_card_hide_content`
21. `create_requests`
22. `notif_seen_and_status_changed_at`
23. `tags_add_description_and_order`
24. `seed_opus_groups_and_assign_works`
25. `opus_add_symphony_group`
26. `works_word_count_from_chapters`
27. `restore_published_at_language_suite_iv`
28. `suite_iv_description`
29. `create_notes_listening_room`
30. `work_subscriptions_and_chapter_notify`
31. `notes_source_youtube` (nới `notes_source_check` thêm `youtube`; file gốc `supabase/migrations/migration_31_notes_source_youtube.sql`)

(Bốn migration `import_*` chạy một lần lúc nhập dữ liệu, đã dọn — không đánh số ở đây.)

### Ba cái bẫy đã gặp — đừng lặp lại

- **`GRANT` không tự có.** Project này (tạo 2026-08-29) không còn default privileges
  cấp DML cho `anon` / `authenticated`. Bảng mới tạo ra chỉ có REFERENCES/TRIGGER/TRUNCATE
  → API trả `permission denied` dù policy viết đúng hoàn toàn. **Mỗi bảng mới phải
  `grant` tường minh**, RLS chỉ lọc dòng chứ không thay được `grant`.
- **RLS không chặn được cột.** `anon` có quyền INSERT vào `comments` nên phải cấp
  `grant insert (danh_sach_cot)` thay vì cấp cả bảng, nếu không khách tự set được
  `created_at` / `is_deleted`. Tương tự, `works` chỉ cấp UPDATE trên các cột nội dung —
  các cột đếm (`kudos_count`, `hit_count`...) do trigger giữ, client không ghi được.
- **`revoke execute ... from anon, authenticated` là vô nghĩa** nếu không revoke
  khỏi `PUBLIC` trước — EXECUTE mặc định cấp cho PUBLIC. Đã revoke PUBLIC trên
  `handle_new_user()` và `bump_work_counter()`; đã kiểm chứng trigger vẫn chạy sau đó
  (quyền EXECUTE của trigger function chỉ bị kiểm lúc CREATE TRIGGER).


### Đăng bài chỉ dành cho admin (migration 13)

Policy cũ `works: tac gia tu dang` chỉ đòi `author_id = auth.uid()`, nghĩa là
**bất kỳ ai đăng ký tài khoản cũng đăng được truyện vào archive qua API** —
không cần giao diện. Đã thử thật và lọt cả truyện lẫn chương; nó không hiện trên
trang Works chỉ vì bộ lọc `legacy_id` ở frontend tình cờ loại ra, tức là may chứ
không phải thiết kế. Đã đổi thành `is_admin() and author_id = auth.uid()`.

**Lỗ cùng loại ở bảng `tags` cũng đã bịt (migration 14 `restrict_tag_creation_to_admin`,
2026-08-30).** Policy cũ `tags: user dang nhap duoc tao tag` có điều kiện `true`, ai
đăng nhập cũng tạo được hàng rác. Giờ là `tags: chi admin tao tag` (INSERT, `is_admin()`),
cùng với sửa và xoá cũng chỉ admin. Kiểm lại 2026-12-22 trên DB thật: policy đúng như vậy,
17 tag đều đang được dùng, không có hàng rác nào. (Bản CLAUDE.md trước ghi "chưa sửa" là
ghi chú cũ, không đúng nữa.)

### Nhạc: KHÔNG chuyển sang Supabase Storage — đã chốt bỏ

26 file, **385 MB, trung bình 14,8 MB/file**. Gói Free có 1 GB dung lượng (vừa)
nhưng **băng thông chỉ 5 GB/tháng** → khoảng **340 lượt nghe là hết**, nhạc chết
tới đầu tháng sau. GitHub Releases không giới hạn băng thông cho repo public.
Giữ nguyên ở GitHub Releases. **Đừng đề xuất lại.**

Nhân tiện: **không có tấm ảnh nào trong nội dung truyện** — 0 thẻ `<img>` trong
cả 63 file `.txt` lẫn `chapters.content`, 0 `works.cover_url`. Chữ "ảnh" trong
mục "chuyển nhạc/ảnh sang Storage" ở các bản CLAUDE.md trước là **viết sai, chưa
bao giờ có căn cứ**. Ảnh duy nhất trên site là avatar.
### Cảnh báo advisor còn lại — cố ý để vậy

`is_admin()`, `can_read_work()`, `owns_work()` vẫn bị lint
`anon_security_definer_function_executable`. **Không được revoke**: ba hàm này được
gọi bên trong biểu thức policy, mà biểu thức policy chạy với quyền của chính người
truy vấn → revoke là mọi query của anon/authenticated đều `permission denied`.
Chúng chỉ trả boolean về chính người gọi, không lộ thêm gì ngoài những gì RLS đã cho.
`rls_auto_enable()` thì **đã revoke** (migration 10) — nó là hàm của event trigger
`ensure_rls`, không hề được policy gọi, nên khoá lại không ảnh hưởng gì; đã kiểm
chứng bảng mới tạo vẫn tự bật RLS sau khi revoke.

`auth_leaked_password_protection` cũng sẽ cảnh báo vĩnh viễn: tính năng đó bị khoá
ở gói Free, không bật được. Bỏ qua, đừng báo lại.

`app_private.secrets` bị lint `rls_enabled_no_policy` (mức INFO) — **cố ý**: bật RLS
mà không có policy nào chính là cách chặn hết. Bảng đó chỉ chứa muối băm IP, không
ai ngoài trigger `SECURITY DEFINER` được đụng vào.

Lưu ý về báo cáo cũ: migration 8 chỉ revoke được `handle_new_user()` và
`bump_work_counter()`, **không** đụng tới 4 hàm còn lại — có lúc đã nói nhầm là
"đã revoke hết". Bốn hàm kia vẫn ở mặc định PUBLIC cho tới migration 10.

### Supabase Storage — bucket `avatars`

Bucket duy nhất hiện có. Cấu hình ở migration 9:

| Thuộc tính | Giá trị |
|---|---|
| `public` | `true` — ảnh xem được qua `/storage/v1/object/public/avatars/...`, không cần đăng nhập |
| `file_size_limit` | `2097152` (2 MB) |
| `allowed_mime_types` | `image/jpeg`, `image/png`, `image/webp` |

Quy ước đường dẫn: **`avatars/{user_id}/{timestamp}.{ext}`**. Cả 4 policy ghi đều
buộc `(storage.foldername(name))[1] = auth.uid()::text`, nên không ai ghi/xoá được
trong thư mục người khác. Policy INSERT/UPDATE còn chặn thêm đuôi file lạ và đường
dẫn lồng sâu hơn một cấp.

Tên file mang mốc thời gian là **cố ý**: mỗi lần đổi ảnh sinh URL mới nên trình
duyệt không hiện lại ảnh cũ trong cache. Đổi lại, frontend phải tự dọn file cũ —
`dropStaleAvatar()` trong `accounts.js` xoá file cũ **sau khi** `profiles.avatar_url`
đã trỏ sang ảnh mới, và chỉ xoá khi URL cũ đúng là file trong thư mục của chính
người đó (link dán từ nơi khác thì bỏ qua).

**Không xoá được `storage.objects` bằng SQL trực tiếp.** Trigger `protect_objects_delete`
của Supabase chặn, bắt đi qua Storage API để tránh bỏ lại file mồ côi trong S3.
Khi test bằng SQL thì phải `set local storage.allow_delete_query = 'true'` — nhưng
làm vậy chỉ xoá hàng trong DB, file thật vẫn nằm lại. Muốn xoá sạch thì dùng
`sb.storage.from('avatars').remove([...])`.

### Bất biến phải giữ

Điều kiện đọc work nằm ở **hai chỗ** và phải luôn trùng khít:
`public.can_read_work()` và policy SELECT của bảng `works`
(`status = 'published' and (not is_restricted or auth.uid() is not null)`).
Sửa một bên mà quên bên kia thì `chapters.content` / `comments` / `kudos` của truyện
restricted sẽ rò rỉ cho khách vãng lai, trong khi hàng `works` vẫn bị chặn —
lỗi này đã từng xảy ra một lần và bị bắt lúc review.

### Việc tiếp theo (chưa làm)

Bốn gạch đầu dòng import/chuẩn hoá ở đây **đã xong** — xem mục "Trạng thái import"
ngay bên dưới. Việc còn lại xem "Việc tiếp theo" ở cuối file.


## Trạng thái import (cập nhật 2026-08-30) — ĐÃ XONG

> Bảng dưới là **ảnh chụp lúc import xong (30/08)**. Số hiện tại (30/09) ở cuối mục này.

Dữ liệu truyện cũ **đã nằm hết trong Supabase**:

| Bảng | Số dòng |
|---|---|
| `profiles` | 1 (`ShostaKid`, `is_admin = true`) |
| `works` | 36 (tất cả `status='published'`) |
| `chapters` | 62 (61 published + 1 draft) |
| `fandoms` / `ships` / `tags` | 6 / 9 / 3 |
| `work_fandoms` / `work_ships` / `work_tags` | 36 / 39 / 5 |

Tổng 136.952 từ (lúc import). Tác giả của cả 36 work là tài khoản admin duy nhất
(`select id from public.profiles where is_admin` — repo này public nên không ghi
UUID ra đây).

Đã đối chiếu sau import: 0 chương lệch byte so với repo, 0 fic lệch thứ tự
(`legacy_id = 'fic-N'` khớp `fics.json[N]`), 0 chương lệch tên, 0 fic lệch ngày.
Khách vãng lai (role `anon`) đọc được 36 work + 61 chương, đúng như site cần.

### Số liệu hiện tại (đo 2026-09-30)

Sau import, chủ repo đăng thêm truyện qua form Post và có người đăng ký nên số đã lệch
so với bảng trên:

| Bảng | Số dòng |
|---|---|
| `profiles` | 27 (1 admin) |
| `works` | 56 (tất cả published, 2 `is_restricted`) |
| `chapters` | 92 (tất cả published, 0 draft) |
| `fandoms` / `ships` / `tags` | 6 / 11 / 16 |
| `work_fandoms` / `work_ships` / `work_tags` | 56 / 63 / 60 |
| `kudos` / `bookmarks` / `comments` | 44 / 7 / 4 |
| `requests` / `notif_seen` / `site_content` | 2 / 6 / 1 |

Tổng 199.206 từ. `legacy_id` chạy `fic-0` … `fic-55`, không truyện nào thiếu.
Chỉ `fic-0`…`fic-35` nằm trong `fics/*.yaml` / `fics.json`; `fic-36` trở đi chỉ có trong
DB (đăng qua web). Chương 3 của `fic-34` đã có nội dung và `published` (không còn draft).

Vùng staging `import_tmp` và extension `http` (bật tạm để Postgres tự kéo 797 KB
nội dung từ raw.githubusercontent, khỏi phải chép tay) **đã được xoá sau khi xong** —
không để `http` bật vĩnh viễn vì đó là bề mặt SSRF ngay trong DB.

### Gán admin: trigger chặn cả `postgres`

`profiles_protect_admin` là trigger BẢNG, không phải RLS, nên `postgres` cũng bị
chặn khi sửa `is_admin`. Cách làm đúng:

```sql
alter table public.profiles disable trigger profiles_protect_admin;
update public.profiles set is_admin = true where id = '<uuid>';
alter table public.profiles enable trigger profiles_protect_admin;   -- ĐỪNG QUÊN
```

### Quyết định đã chốt khi import

- `slug` của work **giữ tiền tố số** (`007-nocturne-in-c-sharp-minor`) vì có 3 fic
  cùng tên `nocturne-in-c-sharp-minor` mà `works.slug` là UNIQUE.
- `legacy_id = 'fic-<idx>'` khớp với `openFic(i)` của site cũ.
- Fandom `Figure Skating` gộp vào `Figure Skating RPF`.
- Ship `Nevuillette/Furina` gộp vào `Neuvillette/Furina`; `Khaslana/Cyrne` chỉ sửa
  chính tả thành `Khaslana/Cyrene`, **không gộp** (xem phần nợ kỹ thuật ở trên).
- Nhãn `Others` trong `tags[]` của `033` **không đưa vào bảng `ships`** vì nó không
  phải một cặp đôi — đã cho vào `tags` với `type='freeform'`.
- Warning làm song song đúng như thiết kế: nguyên văn vào `works.warning_note`,
  đồng thời gắn tag `type='warning'` (`rape-non-con` / `cuckold`).
- Tiêu đề chỉ bị cắt khoảng trắng thừa hai đầu và dấu `:` bị bỏ lại ở cuối
  (4 fic: 013, 014, 015, 020). Khoảng trắng đôi *bên trong* tiêu đề 014
  (`Impromptu no.2 in  A Major`) **để nguyên**, không tự sửa.
- `Violin concerto 2.3.txt` không tồn tại → chương 3 của `034` tạo ra với nội dung
  rỗng và `status='draft'` nên không hiển thị công khai. **Bẫy đã gặp:** `http_get`
  trả về 404 kèm thân trang `'404: Not Found'`, suýt nữa lưu chuỗi đó thành nội dung
  chương — phải kiểm `http_status = 200` trước khi lấy `content`.
- `language='vi'` cho 3 fic 031 / 033 / 035 (nội dung tiếng Việt), còn lại `'en'`.

### Thêm chương mới sau này (quy trình đã đổi)

Trên site cũ: thả file `.txt` vào gốc repo là xong. **Với backend mới thì không còn
như vậy** — nội dung chương nằm trong `chapters.content`, không đọc file `.txt` nữa.

Cụ thể với chương 3 của `034-violin-concerto-no2-in-a-minor` (đang rỗng, `draft`,
chờ chủ repo viết xong): khi có nội dung thì

```sql
update public.chapters c
set content = $$...noi dung...$$, status = 'published', published_at = now()
from public.works w
where w.id = c.work_id and w.legacy_id = 'fic-34' and c.position = 3;
```

rồi cập nhật lại `word_count`. Việc thả file `.txt` vào repo giờ chỉ còn tác dụng
với site cũ, **không tự chảy vào database**.

## Bước 2 — hệ thống tài khoản (cập nhật 2026-08-30)

Đã thêm vào `index.html`, **không đụng Browse/danh sách truyện** (vẫn dùng
`fics.json` + thẻ hard-code như cũ):

- Trang `#page-auth` — hai tab Đăng nhập / Đăng ký, dùng Supabase Auth email+password.
- Trang `#page-profile` — sửa `username`, `display_name`, `bio`, `avatar_url`,
  `ao3_url`. **Không có ô nhập `is_admin`** và cũng không cần: cột đó không nằm
  trong GRANT UPDATE của `authenticated`, sửa DOM để lách vẫn bị chặn ở tầng DB.
- Một `<script type="module">` ở cuối `<body>`, import `supabase-js` từ jsdelivr,
  trỏ project `oseddxgmwbeduazbomuf` bằng publishable key.

Vài điểm dễ vấp nếu sửa tiếp:

- **Xác nhận email đang BẬT.** `signUp()` trả về `session: null`; người dùng phải
  bấm link trong mail rồi mới đăng nhập được. Code xử lý cả hai trường hợp.
- **Đăng ký phải tự kiểm trùng `username` trước khi gọi `signUp()`.** Trigger
  `handle_new_user()` sẽ ném lỗi khó hiểu ("Database error saving new user") nếu
  trùng, nên frontend hỏi trước cho ra thông báo tử tế.
- **Không dựng avatar bằng `innerHTML`.** `avatar_url` là dữ liệu người dùng nhập;
  `paintAvatar()` dựng bằng `document.createElement` và bắt sự kiện `error`.
- **`currentPage` của site khai báo bằng `let`, không nằm trên `window`.** Muốn biết
  đang ở trang nào thì đọc `.classList.contains('active')` chứ đừng đọc
  `window.currentPage` (undefined).
- Hai mục nav mới (`#nav-signin`, `#nav-profile`) phải nằm **cuối** `.nav-links`:
  `goBack()` và nút "View All Works" tham chiếu `.nav-links a:nth-child(1)` và `(2)`,
  chèn vào đầu là gãy cả hai. Thêm mục nav cũng làm nav tràn ngang trên điện thoại
  → đã vá bằng `min-width:0` + `overflow-x:auto` trong media query `max-width:768px`.

## Bước 3 — kudos & bookmark (cập nhật 2026-08-30)

Khối `#work-actions-wrap` nằm giữa `#chapter-nav-bot` và `#reading-footer` trên
trang đọc. `openFic()` gọi `window.loadWorkActions(i)` — hàm này do module
Supabase ở cuối file gắn lên `window`.

### Nối truyện với hàng trong DB

`openFic(i)` dùng **chỉ số mảng** của `fics.json`, nối sang `works.legacy_id = 'fic-<i>'`.
Đã kiểm chứng: `fics/*.yaml` đánh số 000–035 liên tục, `build_fics.py` sắp theo số đó,
`legacy_id` trong DB cũng là `fic-0..fic-35`, đối chiếu tiêu đề index 0/22/34/35 đều khớp.

**Đây là khoá theo VỊ TRÍ.** Đánh số lại file trong `fics/` hoặc chèn fic vào giữa
sẽ làm kudos/bookmark gắn nhầm truyện — đúng lỗi mà comment cũ đã dính.
**Quy tắc: thêm fic mới thì đánh số tiếp theo, không chèn vào giữa.**
Lỗi này chỉ hết hẳn khi Browse đọc từ DB và mang UUID thật.

Nếu không tìm thấy hàng tương ứng thì khối nút **ẩn hoàn toàn**, không báo lỗi.

### Kudos khách vãng lai

`kudos.user_id` giờ nullable, thêm `guest_ip_hash bytea`. Danh tính do trigger
`kudos_identity_trg` → `kudos_set_identity()` tự điền, **client chỉ được gửi `work_id`**
(GRANT INSERT theo đúng một cột). Hash = `sha256(muối || ip || ':' || work_id)`,
muối 32 byte nằm ở `app_private.secrets` — schema ngoài `public` nên PostgREST
không phơi ra, lại bật RLS không policy nên chặn hết.

Trộn `work_id` vào hash là cố ý: cùng một người ở hai truyện cho ra hai hash khác
nhau, nên không ai đối chiếu được một IP đã thả tim cho những truyện nào.

Hai unique index riêng phần thay cho unique cũ:
`kudos_uniq_user (work_id,user_id) where user_id is not null` và
`kudos_uniq_guest (work_id,guest_ip_hash) where guest_ip_hash is not null`.
Nên **khách và thành viên đếm riêng** — cùng một IP vừa thả tim ẩn danh vừa đăng
nhập thả tim thì thành 2 kudos. Đó là hành vi đúng, không phải lỗi.

Ràng buộc `kudos_one_identity check (num_nonnulls(user_id, guest_ip_hash) = 1)`
an toàn vì FK `user_id` là `ON DELETE CASCADE` (xoá tài khoản thì xoá luôn kudos),
không phải `SET NULL` như bảng `comments`.

### Rút lại kudos

Thành viên đăng nhập rút được (policy DELETE `user_id = auth.uid()`).
Khách **không** rút được vì `user_id` null → policy không khớp. Đây là chủ đích:
danh tính khách chỉ dựa vào IP, không xác minh được. Giao diện phản ánh đúng vậy:
nút của khách sau khi bấm thành trạng thái tĩnh (`disabled` + class `done`).

### Vài chỗ dễ vấp

- **Không được `select('*')` trên bảng `kudos`.** Cột `guest_ip_hash` nằm ngoài
  quyền đọc của `anon`/`authenticated`, gọi `*` là `permission denied`.
  Chỉ đọc `id, work_id, user_id, created_at`.
- Số đếm lấy từ `works.kudos_count` (trigger `bump_work_counter` giữ), không đếm tay.
- Khách không tra được hash của chính mình nên trạng thái "đã thả tim" nhớ tạm ở
  `localStorage` khoá `sk-kudos-<work_uuid>`. Xoá đi bấm lại thì DB trả `23505`,
  frontend hiểu đó là "đã thả rồi" chứ không hiện lỗi.
- `bookmarks` **không** có trigger tự điền như `kudos`, phải gửi `user_id` tường minh.
- Chưa đăng nhập mà bấm Bookmark thì nhớ truyện vào `sessionStorage['sk-return-fic']`
  rồi chuyển sang trang đăng nhập; handler đăng nhập đọc lại và quay về đúng truyện.
- `waSeq` chống chạy đua: lật truyện nhanh thì kết quả truy vấn của truyện cũ bị bỏ.

## Bước 4 — bình luận gắn tài khoản (cập nhật 2026-08-30)

Khối comment cũ **đã viết lại hoàn toàn** và chuyển vào module Supabase. Ba hàm
`loadComments` / `toggleComments` / `repaintComments` gắn lên `window` vì HTML
gọi bằng `onclick=` và `openFic()` nằm ở script cổ điển.

**Đã xoá `SUPABASE_URL` + `SUPABASE_KEY` của project chết `ggbahdhmtgaemgblfdum`**
cùng `escapeHtml()` không còn ai dùng. Trong repo không còn khoá của project đó.

Không cần migration cho phần cơ bản: bảng `comments` từ bước 1 đã có sẵn
`guest_name`, policy INSERT cho cả `anon` lẫn `authenticated`, và GRANT theo cột.

### Chống spam — hai lớp, đừng nhầm vai trò

1. **Honeypot `#comment-website`** — ô ẩn bằng `position:absolute;left:-9999px`
   (không dùng `display:none` vì bot nhận ra), `tabindex="-1"`, `autocomplete="off"`.
   Bot điền vào thì frontend **im lặng báo thành công** rồi vứt đi, không cho bot
   biết đã bị lộ. **Chỉ chặn được bot đọc HTML** — kẻ gọi thẳng PostgREST bằng
   publishable key không bao giờ chạy qua đoạn này.
2. **Trigger `comments_rate_limit_trg`** — đây mới là lớp chặn thật.
   Khách 3 bình luận / 5 phút / IP, thành viên 10 / 5 phút / tài khoản,
   **admin được miễn**. Vượt thì ném `PT429` (quy ước PostgREST → HTTP 429),
   frontend bắt `error.code === 'PT429'` để hiện thông báo tử tế.

Bộ đếm nằm ở `app_private.rate_limit(bucket_key, window_start, hits)`, khoá là
`sha256(muối || 'ip:'||ip)` hoặc `sha256(muối || 'u:'||uid)`. **Bảng `comments`
không lưu bất kỳ dấu vết IP nào** — đó là lý do tách bảng riêng. Muối
`rate_limit_salt` khác muối `kudos_ip_salt` để hai bên không đối chiếu chéo được.
Dọn rác bằng `random() < 0.01` mỗi lần insert, không cần cron.

Lượt bị RLS từ chối **không tốn hạn mức**: trigger và policy cùng một transaction,
bị chặn thì bộ đếm rollback theo.

### Vài chỗ dễ vấp

- **Xoá bình luận là xoá thật (`DELETE`), không đặt `is_deleted`.** Trigger
  `comment_count_trg` chỉ chạy khi INSERT/DELETE, xoá mềm sẽ để `comment_count`
  sai vĩnh viễn. Cột `is_deleted` để dành cho kiểm duyệt sau.
- **Truy vấn phải `.eq('is_deleted', false)`** — policy SELECT không lọc giúp.
- **Không `select('*')`** — lấy đúng cột, kèm `profiles(...)` để nhúng tên/avatar
  qua FK `comments_user_id_fkey`.
- **`comments.user_id` là `ON DELETE SET NULL`** (cố ý, giữ lại bình luận khi user
  tự xoá tài khoản). Nên khi dọn dữ liệu test phải **xoá comment TRƯỚC rồi mới xoá
  user**, không thì còn lại bình luận mồ côi hiện dưới tên "Khách".
- Danh sách dựng 100% bằng `createElement`/`textContent`. Đã thử chèn
  `<img onerror>`, `<script>` vào cả nội dung lẫn `display_name` — hiện ra nguyên
  văn dạng chữ, không tạo thẻ nào.
- `applyLang()` gọi `window.repaintComments()` để vẽ lại danh sách khi đổi ngôn ngữ
  (ngày tháng đổi locale, nút Xoá và badge Tác giả đổi chữ).
- Nút `#comment-submit` **cố ý không gắn `data-i18n`**: `applyLang()` đã xử lý riêng,
  gắn cả hai thì nhãn "Đang gửi…" bị ghi đè giữa chừng.
- Chưa làm: trả lời lồng nhau (`parent_id` có sẵn), sửa bình luận,
  bình luận theo từng chương (`chapter_id` đang để null).

## Bước 5 — Browse & trang chủ đọc từ database (cập nhật 2026-08-30)

36 thẻ `.fic-card` viết cứng đã bị xoá, thay bằng `<div id="works-grid"></div>`.
Cả trang Works lẫn trang Home giờ dựng từ cùng một mảng `worksData`.

### Bộ lọc không phải sửa một dòng nào

`buildSidebar()` và `applyFilters()` vốn **chỉ đọc DOM** (`data-fandom`, chữ trong
`.fic-title`, chữ trong `.tag`). Nên chỉ cần dựng thẻ ra đúng cấu trúc DOM cũ là
lọc/tìm kiếm/accordion/pill mobile chạy y nguyên. Đây là lý do bước này rẻ hơn vẻ ngoài.

### Khoá fandom

`data-fandom` giờ = **đúng tên trong bảng `fandoms`** (`Figure Skating RPF`,
`Honkai: Star Rail`...), không còn khoá rút gọn (`Figure Skating`, `Honkai`).
Bảng `fandomLabels` cũ đã xoá — nó khai `Genshin Impact` trong khi thẻ ghi
`Genshin`, làm mục Genshin trên sidebar hiện cụt.

Hiển thị thì giữ nguyên như cũ qua `FANDOM_DISPLAY`: riêng Reverse vẫn hiện
`重返未来：1999 · Reverse: 1999` ở dòng `.fic-meta`. Người xem không thấy khác biệt.

Nhánh dự phòng dùng `fandomKeyFromYaml()` để cắt phần trước dấu `·` trong chuỗi
fandom của `fics.json` ra đúng khoá DB.

### Dự phòng khi Supabase ngủ

Luồng khởi tạo: tải `fics.json` → dựng thẻ ngay từ đó → rồi mới gọi DB và vẽ đè.
`window.fetchWorksFromDB()` trả `null` khi lỗi, script cổ điển giữ nguyên bản tĩnh.
**Trang không bao giờ trắng** kể cả khi project bị pause.

**Đánh đổi phải biết:** ở nhánh dự phòng, truyện `is_restricted` **hiện trở lại**,
vì `fics.json` không biết gì về cờ đó. Chỉ hết khi Browse bỏ hẳn `fics.json`.

### `is_restricted`

Không cần lọc ở frontend: policy SELECT của `works` đã bỏ hẳn hàng đó với khách
chưa đăng nhập, nên **tên và tóm tắt cũng không lộ**. Đã thử: đánh dấu 2 fic →
khách thấy 34, người đăng nhập thấy 36, chữ "Toccata" không xuất hiện ở đâu.

**Nhưng nội dung vẫn đọc được** qua `#fic-N` và qua file `.txt` công khai trên
GitHub, vì trình đọc chưa lấy nội dung từ `chapters.content`. Muốn chặn thật thì
phải làm nốt phần trình đọc **và** xoá `.txt` khỏi repo.

### Pill lọc fandom trên mobile

Trước đây ba pill viết cứng nên **Genshin / Spider-Verse / Others không lọc được
trên điện thoại**. Giờ `buildSidebar()` dựng theo fandom có thật, đủ cả sáu.

### Bẫy đã gặp

- **Trigger `kudos_identity_trg` chặn cả `INSERT` bằng SQL trực tiếp.** Chạy
  `insert into kudos` từ SQL editor sẽ lỗi `Khong xac dinh duoc nguon gui` vì
  `auth.uid()` null và không có `request.headers`. Muốn chèn tay để test thì phải
  `set_config('request.jwt.claims', ...)` trong cùng transaction.
- **Đo `getBoundingClientRect()` trên trang đang ẩn luôn ra 0×0.** Trang nào không
  có class `active` thì mọi phép đo đều vô nghĩa — phải `showPage()` trước khi đo.


## Trang "Truyện đã lưu" (bước 7 phần 2)

`#page-bookmarks`, link nav `#nav-bookmarks` đặt **trước** `#nav-profile` nhưng
vẫn ở cuối danh sách — nhắc lại: `goBack()` và nút "View All Works" bám vào
`.nav-links a:nth-child(1)` và `(2)`, nên mục mới luôn phải nằm sau Home/Works.

Dựng lại đúng khung `.fic-card` của Browse bằng `window.makeCardEl()` nên không
thêm kiểu dáng nào ngoài `.bm-foot` (dòng ngày lưu + nút Bỏ lưu). Bấm thẻ vẫn mở
truyện; nút Bỏ lưu có `stopPropagation()` để không mở truyện theo.

`showPage('bookmarks')` nạp lại danh sách mỗi lần mở, vì người dùng có thể vừa
bỏ lưu ở trang đọc rồi quay lại.

**Bẫy đã vấp:** `removeBookmark()` gọi `bmSay('bm_removed')` rồi `loadBookmarks()`
— mà `loadBookmarks()` xoá trắng ô thông báo, nên câu báo vừa hiện đã bị xoá ngay.
Phải nạp lại **trước**, báo **sau**.

Vào thẳng `#bookmarks` khi chưa đăng nhập thì rơi về trang chủ (chặn đúng), nhưng
không kịp hiện câu "đăng nhập trước" vì site tự đặt hash về `#home` trước khi
`guardProfile()` chạy. Trang `#profile` cũng vậy — hành vi có sẵn, không phải mới.

## Trả lời bình luận lồng nhau (bước 7 phần 3)

Đúng **hai tầng**, cố ý. Trả lời một trả lời vẫn gắn `parent_id` vào bình luận
**gốc** (`c.parent_id || c.id` trong `openReply`), nên không bao giờ có tầng ba
và không thụt lề vô tận trên điện thoại.

Bình luận gốc xếp mới nhất trước; trả lời trong một mạch xếp cũ trước để đọc xuôi.

Ô trả lời dựng ngay dưới bình luận được bấm, mỗi lúc chỉ có một ô
(`closeReply()` gọi cả trong `renderComments()` để nó không thành mồ côi khi
danh sách vẽ lại). Ô này có honeypot riêng và đi qua đúng trigger giới hạn tần
suất như form chính — đã test cả hai.

`comments_parent_id_fkey` là `ON DELETE CASCADE`: xoá bình luận gốc là **mất cả
mạch trả lời**. Chấp nhận được, nhưng nếu sau này làm xoá mềm thì phải nghĩ lại.

### Bẫy mất thời gian nhất: session cũ của tài khoản đã xoá

Đang test thì gửi bình luận khách báo `permission denied for table comments`,
trong khi chạy cùng câu lệnh đó bằng SQL với role `anon` lại chạy ngon.

Nguyên nhân: trình duyệt còn **session của một tài khoản test đã bị xoá khỏi
`auth.users`**. `createClient()` đọc lại session đó từ localStorage nên request
đi với role `authenticated` — mà role đó **không có quyền ghi cột `guest_name`**
(chỉ `anon` mới có). Dấu hiệu nhận ra: bỏ `guest_name` đi thì lỗi đổi thành
"violates row-level security policy", tức là đã qua được tầng GRANT.

Sau khi xoá tài khoản test, nhớ `signOut()` và xoá key `sb-*` trong localStorage,
không thì lần test sau sẽ đuổi theo một lỗi không có thật.

## Dọn nền cho trang đăng bài (bước 7 phần 4)

Truyện đăng qua form chỉ nằm trong DB, **không có trong `fics.json`**. Trước đó
frontend lấy tiêu đề, fandom, danh sách chương và nhạc từ `fics.json` nên truyện
mới sẽ vỡ. Đã đổi:

- `ficInfo(i)` — tiêu đề/phụ đề/fandom/cảnh báo, ưu tiên `worksData` (DB).
- `chapterNames(i)` — tên chương từ `chapterRows` (DB), lùi về `fics.json`.
- `getMusicData()` — ưu tiên `chapters.music`, lùi về `fics.json`.
- Định tuyến `#fic-N` và banner "đọc tiếp" hỏi thêm `worksData`, không chỉ `fics`.

Migration 15 `auto_assign_legacy_id`: trigger cấp `fic-<max+1>` khi `legacy_id`
để trống. Cột đã có unique index nên hai lượt chèn cùng lúc sẽ đụng nhau chứ
không lặng lẽ trùng số. Khai sẵn `legacy_id` thì trigger giữ nguyên.

**Đây là giải pháp tối thiểu.** Cách đúng về lâu dài là bỏ `legacy_id`, định
tuyến bằng `slug` — đụng `openFic`, URL `#fic-N` và `sk-continue` nên để riêng.

### Ba lỗi tự gây ra khi sửa bằng awk — đọc trước khi dùng lại chiêu này

1. **`&` trong phần thay thế của `gsub()` nghĩa là "toàn bộ chuỗi khớp"**, không
   phải ký tự `&`. Ba dòng bị nhân bản thành rác kiểu
   `if (x if (cond) doIt();if (cond) doIt(); y)`. Muốn `&` thật thì phải `\&`,
   mà trong shell còn phải nhân đôi lần nữa. **Đừng dùng gsub cho code có `&&`.**
2. `chapterRows` đã bị đổi thành promise ở bước 6, nhưng hai hàm mới vẫn gọi tên
   cũ → `ReferenceError`. Đã thêm lại một biến giữ **bản đã giải quyết** của
   promise, vì `chapterNames()`/`getMusicData()` bị gọi từ chỗ không await được.
3. `playMusic()` nổ vì `openFic()` gọi nó **trước khi** chương tải xong, mà truyện
   mới thì `fics.json` không có nhạc. Đã cho nó im lặng thoát khi chưa có dữ liệu;
   `loadChapter()` gọi lại sau khi chương về.

Bài học chung: sau mỗi lần sửa hàng loạt bằng awk/sed, **mở trang và xem console**
— cả ba lỗi trên đều không lộ ra ở `grep`.

## Trang đăng / sửa truyện (bước 7 phần 5)

`#page-post`, link nav `#nav-post` **chỉ hiện khi `profiles.is_admin`** —
`paintNav()` ẩn mặc định, `paintProfile()` mới bật lên khi biết chắc. Đây chỉ là
lớp giao diện; chặn thật nằm ở policy INSERT của `works` (migration 13).

Một form dùng cho cả đăng mới lẫn sửa: `loadPostForm()` không tham số là tạo mới,
truyền `idx` là nạp truyện có sẵn. Fandom và ship **chỉ chọn từ danh sách có
sẵn**, không tự thêm — tạo fandom/ship/tag mới là quyền admin ở tầng DB.

Lưu: `works` trước (lấy `id`), rồi **xoá sạch và gắn lại** `work_fandoms`,
`work_ships`, `chapters`. Thay toàn bộ chương đơn giản hơn nhiều so với so khớp
từng dòng, và luôn khớp thứ tự đang thấy trên form. Đổi lại: **`chapters.id` đổi
sau mỗi lần lưu**, nên đừng tham chiếu tới nó ở đâu khác (hiện `bookmarks.last_chapter_id`
chưa dùng, nhưng nếu sau này dùng thì phải nghĩ lại chỗ này).

`slug` sinh từ tiêu đề (bỏ dấu tiếng Việt) + 6 số cuối của timestamp cho khỏi trùng.
`legacy_id` do trigger migration 15 cấp.

### Bucket `work-images` (migration 16)

Cùng khuôn với `avatars` nhưng thư mục theo `work_id`, và policy ghi kiểm
`exists (select 1 from works where id = thư_mục and (author_id = auth.uid() or is_admin()))`.
2 MB, jpg/png/webp, đọc công khai.

Nút "Chèn ảnh" tải lên rồi chèn `<p align="center"><img src="..."></p>` **ngay tại
vị trí con trỏ** trong ô nội dung. Phải lưu truyện một lần trước đã, vì đường dẫn
ảnh cần `work_id`.

### Bẫy: bộ nhớ đệm chương không tự hết hạn

Sửa truyện xong mở ra đọc thì vẫn thấy **bản cũ** — vì `ensureChapters()` giữ
promise theo `chapterFic`, mà truyện vẫn là truyện đó nên nó trả lại bản đã đệm.
Đã thêm `window.invalidateChapters()` và gọi sau mỗi lần lưu. Triệu chứng lúc bắt
được: chèn ảnh, lưu, mở đọc — ảnh không hiện, dễ tưởng lỗi upload.

### Nhạc trong form đăng bài, và một lần suýt mất bài của chủ repo

Form có ô nhạc **chung cho cả truyện** và ô **ghi đè riêng từng chương**, khớp
đúng hình dạng `chapters.music` = `{source, url, start, name}`. Schema chỉ lưu
nhạc **theo chương**, nên "nhạc của truyện" là quy ước ở frontend: lúc nạp thì
suy từ chương 1; ô của chương chỉ điền khi **khác** nhạc chung; lúc lưu, chương
để trống sẽ nhận nhạc chung.

**Lỗi nghiêm trọng đã xảy ra thật.** Policy INSERT của `chapters` chỉ có
`owns_work(work_id)`, trong khi UPDATE và DELETE đều có thêm `is_admin()`. Hàm
lưu của form **xoá hết chương rồi chèn lại**, và hai bước đó **không nằm trong
một transaction** (đi qua PostgREST là hai request riêng). Khi một admin sửa
truyện do người khác đứng tên: bước xoá chạy được, bước chèn bị RLS chặn →
**truyện mất sạch chương**. Đã xảy ra với `fic-36` của chủ repo; may là nội dung
còn trong form trên trình duyệt nên vá policy (migration 17) rồi bấm Lưu lại là
khôi phục đủ.

Hai điều rút ra, đừng quên:
1. **Xoá-rồi-chèn qua PostgREST không có tính nguyên tử.** Nếu sau này còn dùng
   kiểu này ở chỗ khác, phải tính tới trường hợp bước hai hỏng.
2. Khi thêm policy cho một bảng, **kiểm cả ba lệnh INSERT/UPDATE/DELETE có cùng
   điều kiện không** — lệch một cái là sinh ra đúng loại lỗi trên.

`fetchChapters()` ban đầu quên `select` cột `music`, nên nhạc không bao giờ tới
được trang đọc dù DB có đủ. Triệu chứng: thanh nhạc vẫn hiện tên bài của truyện
mở trước đó.

### Lối vào chế độ sửa truyện

`loadPostForm(idx)` hỗ trợ sửa từ đầu, nhưng ban đầu **không có nút nào gọi nó
với tham số** — `showPage('post')` luôn gọi `loadPostForm()` rỗng, tức luôn mở
form trống. Chức năng sửa chỉ chạy được khi gọi tay từ console, nên trên web coi
như không tồn tại. Chủ repo phát hiện ra.

Giờ nút **✎ Sửa truyện** nằm cạnh Kudos/Bookmark ở cuối trang đọc, chỉ hiện với
admin. Nó đặt `window.__pwEditIdx` rồi mới `showPage('post')`; hook trong
`showPage` đọc số đó, xoá đi, và truyền vào `loadPostForm`. Nhờ vậy nút nav
"Đăng truyện" vẫn mở form trống như cũ.

**Bài học:** viết xong một hàm và test nó bằng console **không có nghĩa là tính
năng đã có trên web**. Phải đi đúng đường người dùng đi.

### Lưu chương: cập nhật đúng chỗ đổi, không còn xoá-rồi-chèn

Bản cũ xoá sạch chương rồi chèn lại — hai request riêng qua PostgREST, không
nguyên tử, và đã làm mất trắng chương một lần. Giờ:

1. Xoá những chương bị gỡ khỏi form (làm trước để giải phóng `position`).
2. Nếu có chương đổi chỗ thì dời tạm cả loạt sang vùng `1000+` — bảng có unique
   `(work_id, position)` nên hai chương hoán vị sẽ đụng nhau ngay giữa chừng.
3. `update` chương đã có, `insert` chương mới.

Form nhớ `chId` và `chPos` trên từng khối chương để biết cái nào cũ, cái nào đổi chỗ.
**`chapters.id` giờ được giữ nguyên qua mỗi lần lưu** — ghi chú cũ nói ngược lại
đã hết hiệu lực, `bookmarks.last_chapter_id` sau này dùng được.

Hỏng giữa chừng thì chỉ là vài chương chưa kịp cập nhật, **không mất nội dung**.

### GitHub Action giữ Supabase không ngủ

`.github/workflows/keep-supabase-awake.yml`, chạy 3 ngày một lần, gọi một request
đếm nhẹ (`Range: 0-0`) tới `/rest/v1/works`. Gói Free tạm dừng project sau ~7 ngày
không ai gọi. Chấp nhận cả `200` lẫn `206` (206 vì có header `Range`).

Key trong workflow là publishable key, vốn đã công khai trong `accounts.js` — không
phải bí mật, không cần đưa vào GitHub Secrets.

**Lưu ý:** GitHub tự tắt workflow theo lịch nếu repo **60 ngày không có hoạt động
nào**. Repo này có Action build `fics.json` chạy mỗi lần sửa fic nên hiếm khi chạm
mốc đó, nhưng nếu bỏ bẵng vài tháng thì phải vào bật lại bằng tay.

### Nhạc liền mạch giữa các chương

Hành vi "chạy tiếp khi cùng bài" trước đây **không phải do code cố ý** — không có
đoạn nào so sánh URL (đã tìm cả lịch sử git). Nó chạy được là do `loadChapter()`
chỉ gọi `playMusic()` khi `music` khai dạng **mảng**; fic khai một object đơn nên
không bao giờ bị dựng lại player.

Vì thế fic khai mảng vẫn restart dù mọi mục cùng một bài — **fic-21, 22, 26, 29** —
và truyện đăng qua form thì luôn restart (không có trong `fics.json`).
Riêng **fic-31** mà chủ repo nêu thì vốn không lỗi, đã đo: giây 38 → 40.

Giờ `playMusic()` nhớ bài đang phát trong `nhacDangPhat = {source, url, start}`:

| Tình huống | Xử lý |
|---|---|
| Cùng `source` + `url`, cùng `start` | Không đụng gì |
| Cùng bài, **khác `start`** | Giữ player, `currentTime = start mới` |
| Khác bài | `stopMusic()` rồi dựng lại |
| Nguồn iframe (YouTube/SoundCloud) khác `start` | Đành dựng lại — không seek được từ ngoài |

`stopMusic()` phải xoá `nhacDangPhat`, không thì lần sau tưởng vẫn đang phát.

### Tạo fandom / ship mới ngay trong form

Không cần migration: policy `fandoms` và `ships` vốn đã là `ALL` với `is_admin()`,
và `authenticated` đã có đủ GRANT — admin **đã** tạo được qua API từ trước, chỉ là
form chưa cho nhập.

Nút **+ Thêm fandom** / **+ Thêm ship** cạnh mỗi ô chọn. `pwSlug()` bỏ dấu tiếng
Việt (kể cả `đ`) rồi rút thành slug — dùng chung cho cả slug của truyện.

Ba lớp chặn nhầm lẫn:
1. Trùng tên (kể cả khác hoa thường) → **chọn cái có sẵn**, không đẻ bản trùng.
2. Hỏi xác nhận kèm chính cái tên sắp tạo, nói rõ **form không sửa/xoá lại được**.
3. Ship mới tự gắn `fandom_id` theo fandom đang chọn, để sidebar xếp đúng nhóm.

Vẫn **không có chỗ sửa/xoá** trong form. Gõ sai thì phải sửa bằng SQL — đúng loại
lỗi đã xảy ra với `Nevuillette/Furina`. Bảng `ships` có `canonical_id` để gộp trùng
nếu cần.

### Trang About sửa được qua web (migration 18)

Bảng `site_content(key, value jsonb, updated_at, updated_by)`. Một hàng khoá
`about` chứa `body_en`, `body_vi`, `music`. Dạng key/value để sau này thêm mục
khác không cần bảng mới; thêm trường mới vào JSON cũng không cần migration.

Đọc công khai, **chỉ admin ghi**, và GRANT theo **cột** nên client không tự đặt
`updated_at` — cột đó do trigger `touch_updated_at` giữ.

Bốn đoạn `about_p1`–`about_p4` trong bảng i18n **giữ nguyên làm dự phòng**: nếu
không gọi được DB thì trang About vẫn hiện đủ nội dung. Hàng `about` được nạp sẵn
đúng nội dung đang hardcode nên sau migration trang không đổi một chữ.

Bio lưu **một khối HTML mỗi ngôn ngữ**, không phải 4 đoạn rời — chủ repo tự thêm
bớt đoạn được. Hiển thị bằng `innerHTML` (giống tóm tắt truyện) vì nội dung vốn
có `<strong>`, `<em>`, và chỉ admin ghi được vào bảng này.

`applyLang()` gọi `repaintAbout()` để bio đổi theo ngôn ngữ. Nhạc trang About lấy
từ `site_content`; hằng `aboutMusic` viết cứng chỉ còn là dự phòng.

**Chữ ký "— ShostaKid" và link AO3 / X vẫn hardcode** — chủ repo chốt để nguyên.
Muốn sửa được thì thêm khoá vào JSON và thêm ô trên form, không cần migration.
## Bước 6 — trang đọc lấy nội dung từ database (cập nhật 2026-08-30)

`loadChapter()` giờ đọc `chapters.content` thay vì `fetch` file `.txt` từ GitHub.
`txtToHtml()`, thanh điều hướng chương, dropdown chọn chương, nhạc, cỡ chữ,
thanh tiến độ và `sk-continue` đều **giữ nguyên không sửa**.

`ensureChapters()` tải **toàn bộ chương của truyện trong một truy vấn** lúc mở
truyện, rồi giữ lại. Mở truyện 5 chương ~370ms; lật chương sau đó **~1ms** vì
không gọi mạng nữa (trước đây mỗi lần lật là một lượt fetch tới GitHub).

### Ba kết quả, ba cách xử lý — đây là chỗ dễ làm sai nhất

`window.fetchChapters()` cố ý phân biệt:

| Trả về | Nghĩa | Trang đọc làm gì |
|---|---|---|
| mảng có phần tử | đọc được | hiện nội dung |
| **mảng rỗng** | DB **gọi được** nhưng không cho đọc (bị hạn chế / còn draft) | hiện "Coming soon", **KHÔNG lùi `.txt`** |
| `null` | không gọi được DB (project ngủ) | lùi về `.txt` như site cũ |

**Đừng gộp hai trường hợp "rỗng" và "null" làm một.** Gộp lại là mỗi lần
`is_restricted` chặn thì frontend lại đi lấy đúng nội dung đó từ GitHub — tự tay
mở lại cái cửa vừa đóng. Đã test: mở thẳng truyện bị hạn chế ra "Coming soon",
không có request nào tới `raw.githubusercontent.com`.

### Hạn giờ 4 giây

supabase-js tự thử lại vài lần trước khi chịu thua, mất tới **~7 giây** — người
đọc phải nhìn chữ "Loading" suốt thời gian đó khi project ngủ. Nên `fetchChapters`
tự đặt hạn 4 giây rồi trả `null`. Đo thật: DB chết → lùi `.txt` sau ~4,7 giây.

Đánh đổi: mạng chỉ chậm (không chết) mà quá 4 giây thì cũng lùi `.txt`. Nội dung
giống hệt nhau nên vô hại — trừ đúng một trường hợp: truyện bị hạn chế **và** mạng
chậm thì có thể lộ qua `.txt`. Chấp nhận được vì chủ repo đã chốt giữ file `.txt`.

### Vẫn lấy từ fics.json

Danh sách chương, tên chương và **nhạc** vẫn đọc từ `fics.json`, không phải DB.
Cột `chapters.music` có dữ liệu nhưng chưa dùng — để dành cho bước chuyển nhạc
sang Supabase Storage. Ba nguồn đang khớp nhau nên không có mâu thuẫn.

### Đã vá luôn

`loadChapter` cũ dùng biến `previews` mà **không chỗ nào khai báo** — nhánh đó
chưa từng chạy nên chưa lộ, nhưng chạm vào là `ReferenceError`. Đã bỏ.


### Bẫy chạy đua ở "Đọc tiếp" — đã vá, đừng làm hỏng lại

`resumeReading()` gọi `openFic()` (bên trong đã chạy `loadChapter(i,0)`) rồi gọi
tiếp `loadChapter(i, n)` ngay — **hai lượt cùng lúc cho cùng một truyện**.

Bản đầu dùng bộ đếm `chapterSeq` để chống chạy đua, và nó làm lượt sau huỷ lượt
trước. Lượt trước nhận `null`, hiểu nhầm thành "không gọi được DB", rồi đi lấy
file `.txt` — nghĩa là **đường "Đọc tiếp" âm thầm bỏ qua DB và bỏ qua luôn
`is_restricted`**. Đã bắt được vì thấy có request tới `raw.githubusercontent.com`
trong lúc nội dung rõ ràng đã lấy từ DB.

Cách sửa: `ensureChapters()` giữ nguyên **promise** theo từng truyện, hai lượt
cùng truyện dùng chung một lượt gọi. Chống vẽ đè khi lật truyện thì kiểm
`chapterFic !== ficIdx` **sau** khi await, ngay trước lúc render.
### Bẫy đã gặp

- **`updateChapterNav()` thay hẳn thanh chương trên bằng `<select id="ch-select">`**,
  nên `ch-label-top` trong template của `openFic()` biến mất ngay sau đó. Muốn đọc
  nhãn chương thì dùng `ch-label-bot`, đừng tìm `ch-label-top`.
- **Pane trình duyệt bị ẩn thì `setTimeout` bị bóp xuống tối thiểu 1 giây.** Đo
  hiệu năng bằng vòng lặp polling sẽ ra toàn số ~1000ms giả. Đo bằng cách `await`
  thẳng hàm cần đo.

### Việc tiếp theo

- Trang "Bookmark của tôi": `bookmarks` có sẵn `note`, `is_private`, `is_rec`,
  `last_chapter_id` nhưng giao diện chưa dùng.
- Bình luận: trả lời lồng nhau (`parent_id`), sửa bình luận, bình luận theo chương
  (`chapter_id`) — schema có chỗ rồi, chưa làm giao diện.
- Kiểm duyệt: `comments.is_deleted` chưa ai dùng. Nếu làm xoá mềm thì **phải sửa
  `comment_count_trg`**, vì trigger hiện chỉ đếm INSERT/DELETE.
- Chuyển nhạc/ảnh từ GitHub Releases sang Supabase Storage. Cột `chapters.music`
  đã có dữ liệu nhưng frontend chưa dùng — vẫn lấy nhạc từ `fics.json`.
  Bucket `avatars` làm mẫu được.
- `const REPO` (12/2026) = `'content/chapters/'` trong `assets/js/app.js`; trước đó trỏ raw content
  sang `lavaknight2017-rgb/...` (tài khoản cá nhân của chủ repo).
  Đường dẫn này chỉ dùng ở nhánh dự phòng khi DB không gọi được.
- **`is_restricted` vẫn hở một đường:** file `.txt` nằm công khai trên GitHub
  (ở cả hai repo), nên ai gõ thẳng raw URL vẫn đọc được. Chủ repo **đã chốt giữ
  file `.txt` làm dự phòng**, chấp nhận đánh đổi này. Muốn bịt thì phải xoá file —
  và lưu ý `git rm` chưa đủ, commit cũ vẫn phục vụ được nội dung, phải viết lại
  lịch sử ở cả hai repo.

---

## Đợt chỉnh giao diện (cập nhật 2026-08-31)

Năm phần A–E, **chỉ đổi thẩm mỹ, không đổi logic**. Ràng buộc chủ repo đặt ra:
"Giữ nguyên toàn bộ chức năng đã có (filter, search, kudos, bookmark, comment,
music player...)". Ba commit: `8d786df` (C), `cb688bc` (D), `644ec30` (E),
phần A+B nằm ở `cd1f733`.

### A — sắp xếp truyện

`worksSort` ('new' | 'old'), mặc định mới trước, nhớ trong `localStorage['sk-sort']`.
`sortedWorks()` xếp theo `date`, thiếu `date` thì lùi về thứ tự gốc (`idx`).
Đổi thứ tự phải gọi lại cả `renderWorks()`, `buildSidebar()` **và** `applyFilters()` —
bỏ sót `applyFilters()` là các thẻ vừa dựng lại mất trạng thái lọc đang bật.

### B — bố cục Works

`.works-layout` căng 1360px và căn giữa; `#works-grid` hai cột từ 1100px trở lên.

### C, E — hai token màu cho chữ chức năng

`--ui` và `--ui-head` tách riêng khỏi `--ink2`/`--ink3`. Chủ trương: chữ **chức
năng** (nav, nút, nhãn, tiêu đề mục, chữ gợi ý) dùng hai token này cho đậm và dễ
đọc; chữ **nội dung** (tóm tắt truyện, tagline) giữ `--ink2`/`--ink3` nét mảnh.

| token | nền sáng | nền tối |
|---|---|---|
| `--ui` | `#6B5B42` | `#A89878` |
| `--ui-head` | `#836717` | `#C9A84C` |

**Bẫy khi đo tương phản — đọc trước khi sửa màu:**

- **Nền phải tính theo xếp chồng alpha, không lấy màu nền đầu tiên gặp.** Nút
  filter đang chọn có `background:rgba(184,151,42,0.06)`. Hàm dò nền nào thấy
  "không trong suốt" là dừng sẽ coi lớp gold 6% đó là nền đặc và cho ra 1.73 —
  sai hoàn toàn (thật ra 4.31). Phải trộn từng lớp có alpha xuống tới nền trang.
- **Cùng một token cho kết quả khác nhau trên các nền khác nhau.** `#8A6E1A`
  đạt 4.54 trên `--cream` nhưng chỉ 4.31 dưới lớp gold 6% và 4.15 trên `--cream2`
  (hộp chương, avatar). Vì thế `--ui-head` phải là `#836717`.
- **Đổi `data-theme` bằng JS không kích hoạt tính lại style ngay.** `getComputedStyle`
  trả màu cũ trong khi biến CSS đã là màu mới. Phải tải lại trang cho mỗi theme.
- **Quét theo danh sách selector là bỏ lọt.** Lần đầu quét ~13 selector thì báo
  sạch; quét mọi phần tử có chữ thì lòi ra cảnh báo nội dung ở nền tối chỉ 2.55.
  Cách quét đúng: duyệt `.page.active *`, bỏ phần tử có con, bỏ hoa văn trang trí,
  và nới ngưỡng xuống 3.0 cho chữ ≥24px (hoặc ≥18.66px + đậm ≥700).

Hai chỗ cố ý để dưới ngưỡng: chữ "Kid" vàng trong logo, và `.hero-tagline`.

### D — thanh nav ba cụm

Logo trái / Home-Works-About giữa / khu cá nhân phải. Chưa đăng nhập: nút
`.nav-signin`. Đã đăng nhập: `#nav-me` chứa avatar `#nav-avatar` mở `#nav-menu`
(My Profile / My Bookmarks / Post chỉ admin / Log Out).

- **Đừng bao giờ trỏ mục nav bằng `nth-child`.** Trước đây sáu chỗ trong code
  trỏ `.nav-links a:nth-child(2)` để lấy Works — dời mục cá nhân ra chỗ khác là
  gãy hết. Nay mỗi mục có `data-page` và code trỏ `[data-page="works"]`.
- `.nav-signin` nằm **ngoài** `.nav-links` nhưng vẫn nhận `.active`, nên
  `showPage()` phải xoá active trên cả `.nav-links a, .nav-signin`.
- `showPage()` gọi `window.closeNavMenu()` để menu không nằm lại khi chuyển trang.
- Các mục trong menu gọi `showPage(p)` **không truyền `this`** — chúng không phải
  mục nav nên không có gì để làm sáng.
- **Bẫy `goBack()` (đã sửa):** nó đọc `prevPage` *sau* khi `showPage()` đã gán
  `prevPage = currentPage` (lúc đó là `'reading'`), nên điều kiện `prevPage==='works'`
  không bao giờ đúng và nav luôn sáng Home. Phải chốt đích **trước** khi gọi `showPage`.

### E — form đăng/sửa truyện

`.form-wrap` (760px) thay `.auth-wrap` bị đè inline; `.sub-heading` cho tiêu đề
trong form; `.mini-btn` / `.mini-btn.danger` cho nút phụ, thay việc mượn
`.comment-reply` / `.comment-del`; `.form-actions` tách nút Lưu.

- **Số chương đếm bằng CSS counter, không bằng JS.** `#pw-chapters{counter-reset:ch}`
  + `.pw-ch{counter-increment:ch}` + `.pw-ch::before{content:"Chapter " counter(ch)}`.
  Xoá chương giữa là tự đánh lại số. Bản tiếng Việt qua `[data-lang="vi"]`.
  Nếu sau này thêm chức năng kéo thả đổi thứ tự chương thì số vẫn tự đúng.
- **Không đo được số chương đã vẽ bằng `getComputedStyle(el,'::before').content`** —
  Chrome trả về nguyên chuỗi `"Chapter " counter(ch)` chưa tính. Muốn xác nhận thì
  kiểm `counter-reset`/`counter-increment` và hộp `::before` có kích thước.

---

## Đợt gọn giao diện điện thoại (cập nhật 2026-09-05)

Chỉ CSS + đồng bộ trạng thái nút lọc, **không đụng backend, không migration**.
Chốt của chủ repo: gập cả hai mục trang chủ, **mặc định đóng cả hai**; tên tiếng
Anh bỏ chữ "My"; **thanh nav giữ nguyên như cũ** (bản thử phóng to vùng bấm bị
chê "hơi bị to quá") — đừng tự ý sửa lại nav.

### Trang chủ: hai mục thành thẻ gập

DOM dựng **một kiểu duy nhất cho mọi khổ màn hình** (`.home-dau` = đầu thẻ,
`.home-than` = thân), rồi để CSS quyết định:

- Điện thoại: đầu thẻ có viền + nền, kèm số lượng `(4)` và tên truyện mới nhất
  làm dòng nếm thử; thân đóng, bấm mới mở (`.home-col.mo`).
- Máy tính (`min-width:769px`): lột sạch viền/nền/padding, trả `margin-bottom`
  về 2.5rem và bật lại gạch `::after` → **giống hệt bản cũ**, `pointer-events:none`
  nên không bấm nhầm. Đã đo lại: hai cột, gạch 343px, thân luôn mở.

Làm một DOM chung như vậy để xoay máy không phải dựng lại gì. Đừng tách thành
hai nhánh markup.

Kết quả đo ở 320/360/390/768px: nút "Xem tất cả truyện" kết thúc ở 659–697px,
tức **nằm trọn trong màn hình đầu** (trước đây phải cuộn qua 4 thẻ truyện).

### Trang Works: dải fandom ra ngoài bảng gập

`#mobile-fandom-list` chuyển từ trong `#mobile-filter-panel` ra ngoài, thành
`.mobile-fandom-dai` cuộn ngang, luôn hiện. Bảng gập giờ chỉ còn mục Ship.

**Bẫy bố cục:** `.works-layout` có `align-items:flex-start` (cần cho sidebar máy
tính). Khi media query xoay nó thành `flex-direction:column` thì flex-start là
trục **ngang**, nên `.works-main` co giãn theo **max-content**. Dải cuộn ngang có
max-content ~819px → kéo cả trang Works rộng 835px và sinh cuộn ngang trên máy
390px. Vá bằng `.works-main{width:100%}` trong media query. **Đừng bỏ dòng đó.**

### Ba lỗi có sẵn lòi ra khi dải fandom hết bị che

Cả ba đã nằm trong code từ trước, chỉ không ai thấy vì dải fandom bị giấu trong
bảng gập. Đã sửa cùng đợt này:

1. **`applyFilters()` gán `card.style.display='block'`** — mà thẻ truyện là
   `.fic-card-bia` (`display:flex`) để ảnh bìa nằm cạnh phần chữ. Gán `block` là
   đè mất, bìa rơi xuống nằm **trên** chữ. Chỉ trang Works dính; trang chủ không
   chạy qua `applyFilters()` nên vẫn đúng — đó là lý do hai trang trông khác nhau.
   Đổi thành `''`. `searchFics()` cũ cũng vậy.
2. **`toggleAccordion()` xoá `active` của cả `.mobile-pill` trần** ở dòng "clear
   ship filters" **sau** khi vừa đặt active cho pill fandom → chọn fandom trên
   sidebar máy tính thì pill fandom trên điện thoại không bao giờ sáng. Đã giới
   hạn thành `.ship-btn, #mobile-ship-list .mobile-pill`. Chỗ bấm nhãn ship trên
   thẻ truyện cũng cùng lỗi, sửa y vậy.
3. **So chữ `textContent.trim()==='All'`** để nhận pill "Tất cả" — sai ngay khi
   trang đang ở tiếng Việt. Giờ nhận bằng `id="mobile-all-pill"`.

Nhánh "đóng accordion → về All" trước đây còn gỡ `active` khỏi cả pill All, nên
không pill nào sáng dù đang lọc All. Đã cho All sáng lại.

### Các mục gọn khác

- Thẻ truyện trên điện thoại: padding 1rem, tóm tắt **và** cảnh báo kẹp 2 dòng
  (`-webkit-line-clamp`). Trung bình **399px → 189px**/thẻ, một màn hình thấy 3 thẻ
  thay vì 2. Có fic khai cảnh báo dài 5 dòng, một mình nó đội thẻ lên 285px —
  đó là lý do phải kẹp cả cảnh báo chứ không riêng tóm tắt.
- Hero điện thoại rút còn `2.2rem 1.2rem 1.8rem`, hoa văn ♩ nhỏ lại.
- Vùng bấm: pill fandom và nút Filter `min-height:44px` (chỉ tăng padding thì ra
  ~31px, chưa đủ).
- `.chapter-nav` trên trang đọc cho xuống hàng được và ô chọn chương co lại —
  trước đó tên chương dài đẩy nút Next ra ngoài 21px, sinh cuộn ngang cả trang.
  Lỗi này **có từ trước**, đã đối chiếu với bản chưa sửa.

### Bẫy khi đo

- **`resize_window` của pane trình duyệt không bám** sau khi trang tự điều hướng;
  `innerWidth` vẫn trả 800 dù báo đã đặt 390. Cách đo tin được: nhét một
  `<iframe>` **cùng origin** rộng đúng 390px rồi đo bên trong nó.
- **Transition không chạy khi pane bị ẩn.** `getComputedStyle(...).transform` của
  mũi tên trả `matrix(1,0,0,1,0,0)` mãi, dễ tưởng CSS sai. Tắt tạm `transition`
  rồi đo lại thì ra đúng `matrix(-1,0,0,-1,0,0)`.

---

## Bước 0 của đợt đổi giao diện đĩa than (cập nhật 2026-09-24)

Khảo sát bản thiết kế mới (Claude Design) lòi ra bốn lỗi dữ liệu. Đã sửa trước
khi đụng giao diện, vì giao diện mới dựa vào đúng mấy cột này.

### Form đăng bài từng ghi đè ngày đăng (commit `f9d6e58`)

Mỗi lần bấm Lưu, `published_at` của truyện **và mọi chương** bị ghi bằng giờ hiện
tại. 26 truyện đã mang ngày 05/09 theo cách đó; mục "mới nhất" gần như vô nghĩa.
Dấu hiệu nhận ra: `published_at` trùng từng giây với `updated_at`.

Giờ `pwPublishedAt` giữ ngày gốc: chỉ lần đầu đăng mới lấy giờ hiện tại, chuyển
về nháp cũng giữ ngày. Mỗi chương giữ ngày riêng qua `dataset.chPubAt`.
Kèm hai lỗi cùng khối: chương vừa chèn nay được ghi ngược `id` vào form (trước
đó Lưu lần hai là chèn trùng vị trí), và nhóm Opus mới lấy `thu_tu` = lớn nhất + 10
(trước đó DB điền mặc định 100, trùng Suite III).

**Cách test form mà không ghi DB:** chép `index.html` thành bản tạm, chèn vào đầu
`<head>` một đoạn bọc `window.fetch` — lệnh ghi tới `/rest/v1/` trả kết quả giả
(nhớ trả **object** khi header `Accept` có `pgrst.object`, vì `.single()` cần thế),
lệnh đọc đi thật bằng khoá anon, và một phiên đăng nhập giả trong localStorage.
supabase-js giữ tham chiếu `fetch` **lúc tạo client**, nên phải bọc trước khi
module chạy. Xong nhớ xoá bản tạm và key `sb-*` trong localStorage.

### Migration 26 — `works.word_count` do trigger giữ

`chapters_sync_word_count` → `sync_work_word_count()` (SECURITY DEFINER, đã
revoke PUBLIC) cộng `word_count` các chương **published** mỗi khi chương thêm/
sửa/xoá/đổi trạng thái. `authenticated` bị revoke `UPDATE (word_count)` — cột này
giờ như `kudos_count`, client không ghi được.

**Phải ở DB, đừng cộng ở giao diện:** khách chưa đăng nhập không đọc được chương
của truyện Members only (RLS), nên cộng từ chương là ra 0 cho đúng mấy truyện đó.
Đã thấy thật khi chụp dữ liệu bằng khoá anon cho bản mẫu.

Đã test bằng khối `DO ... raise exception` (tự huỷ) dưới quyền admin: sửa chương
+100, thêm chương +50, chuyển nháp thì trừ ra, xoá thì giữ — đều đúng.

### Migration 27 — sửa dữ liệu

- `published_at` fic-0 → fic-35 lấy lại từ `fics/*.yaml` (00:00 UTC).
- fic-36, 37, 42, 43, 50 (đăng qua web, bị ghi đè) lấy `created_at` — chủ repo
  xác nhận tạo truyện là đăng luôn. Từ 15 ngày khác nhau lên 41.
- 9 truyện tiếng Việt đăng qua web mang `language='en'` → `'vi'`. Nguyên nhân: form
  **không có ô chọn ngôn ngữ**, luôn lấy mặc định. Chưa thêm ô đó — lỗi sẽ lặp lại
  với truyện tiếng Việt mới cho tới khi thêm.
- Suite IV · Scherzo: `thu_tu` 100 → 110, `name_vi` = tên tiếng Anh.

Còn treo: mô tả EN/VI của Suite IV (chủ repo viết), fic-46 Overture chưa thuộc
nhóm Opus nào. Slug `suite-iv-scherzo` lệch khuôn `opus-suite-N` — cố ý để nguyên;
giao diện nhận suite bằng **tên** ("Suite IV · …"), không bằng slug.

---

## Giao diện đĩa than — Home / Works / Opus (cập nhật 2026-09-24)

Dựng lại ba trang theo bản thiết kế Claude Design mà chủ repo đã duyệt (file bàn
giao `ShostaKid-redesign-handoff.md`, không nằm trong repo). Mỗi truyện là một
**bìa đĩa**; thông tin truyện là **liner notes**; Opus là **bàn xoay** chọn thể nhạc.
Trang đọc, tài khoản, Post, Request, Members, Bookmark, nav **không đổi**.

### Ai làm gì

- **Script cổ điển** dựng cả ba trang: `renderHome()`, `renderWorks()`,
  `renderOpus()`, gom trong `veLaiDiaThan()`. Mọi thứ dựng bằng `dtEl()`
  (createElement); tóm tắt/phụ đề có HTML thì bóc chữ bằng `chuTron()` (DOMParser —
  không chạy script, không tải ảnh). Class mới đều mang tiền tố `dt-`.
- **Module Supabase**: `fetchWorksFromDB()` lấy thêm `id, language, word_count,
  work_tags(tags(slug,type)), chapters(position,status,music)` và nạp bảng nhóm
  rồi gọi `window.datNhomOpus()`. `loadOpus(napLai)` chỉ còn nạp bảng nhóm;
  `window.dtNutSuaNhom()` gắn nút ✎ sửa/xoá nhóm (chỉ admin) vào danh sách của
  nhóm đang chọn; `window.dtLuuTruyen()` + `window.skDaLuu` cho nút ✦.
- `applyLang()` gọi `veLaiDiaThan()` — chữ lấy từ `t()` lúc dựng nên đổi ngôn ngữ
  là phải dựng lại. `renderAllWorks()` giờ chỉ gọi `applyLang()`.
- `makeCardEl()` (thẻ cũ) **vẫn giữ** — trang Bookmark còn dùng.

### Dữ liệu — đừng lấy sai nguồn

- **Số chữ lấy từ `works.word_count`** (trigger migration 26 giữ). Đừng cộng từ
  `chapters`: khách chưa đăng nhập nhận mảng chương RỖNG cho truyện Members only.
- Số chương và tên nhạc thì chỉ có từ `chapters` → với truyện Members only, khách
  không thấy hai dòng đó. Code tự ẩn khi `nch`/`music` trống, không hiện "0".
- Nhánh dự phòng `fics.json` không có nhóm Opus/số chữ/ngôn ngữ: bìa hiện
  "Overture", các dòng tương ứng tự ẩn.

### Nhóm Opus và icon

- `datNhomOpus()` sắp theo `thu_tu`; **suite nhận ra bằng TÊN** (`Suite IV · …`),
  không bằng slug. Số "Op." = vị trí trong các nhóm không phải suite → thêm một
  thể mới xen giữa là số của các thể sau dời theo.
- Icon nhóm: bảng `ICON_NHOM` theo slug. Nhóm không có trong bảng (kể cả nhóm tạo
  sau) lần lượt lấy `ICON_DU_PHONG` = khoá Fa, khoá Đô, nốt nhạc, khoá Sol — bộ
  nhạc cụ đã dùng hết cho 13 nhóm.
- **Riêng nhóm Concerto** (`iconCua()`): nhận nhạc cụ trong tên truyện — chỉ 4 cái
  chủ repo chốt: viola, violin, cello, piano (→ grand piano). **Viola xét trước
  violin.** Nhóm khác luôn lấy icon của nhóm, kể cả khi tên có chữ "violin"
  (Violin concerto in C♯ minor nằm ở Suite II nên vẫn là tuba — đúng ý chủ repo).
- Sprite `<symbol id="ic-…">` nằm đầu `<body>`. Nguồn game-icons.net, **CC BY 3.0 —
  phải giữ dòng ghi nguồn** (`dt_credit`, cuối danh sách trang Opus). Tự vẽ thêm
  (09/2026): `c-clef`, `f-clef`, `note`, `viola` (= violin thu nhỏ + khoá Đô —
  khoá riêng của viola, để phân biệt được với violin).
- Bàn trên điện thoại chứa được ~15–17 nhóm trước khi icon chồng nhau; hiện 13.

### Bẫy đã gặp

- **Trang đang ẩn thì đo bề ngang ra 0.** `vuaBanXoay()` (thu bàn xoay theo khổ)
  phải gọi lại trong `showPage('opus')`, không thì điện thoại hiện đĩa 640px tràn.
- **Khối `.dt-rotor` vuông, xoay 45° là đường chéo thò ra ngoài** → cuộn ngang.
  `.dt-tt-box` dùng `overflow-x:clip` (chỉ xén ngang; xén cả dọc là mất bóng đĩa).
- **Kim đọc tô bằng `style="fill:var(--gold)"`**, không đọc màu bằng
  `getComputedStyle` lúc dựng — ngay sau khi đổi `data-theme` nó có thể trả màu cũ.
- **Transition không chạy khi pane trình duyệt bị ẩn**: đo kích thước icon trên
  đĩa phải tắt transition trước, không thì ra số giữa chừng.
- `renderAllWorks()` đặt lại `WS.chon`/`homeChon`: trang vẽ trước bằng `fics.json`
  rồi mới thay bằng DB, giữ lựa chọn cũ là khung liner nằm ở sai truyện.
- Qua mốc 768px (xoay máy) thì `veLaiDiaThan()` — số đĩa trên kệ (12/10) và cách
  bấm bìa (chọn / mở bảng trượt) khác nhau giữa hai khổ.
- Nền tối: rãnh đĩa `#1A1510` gần trùng nền `#16120D`, đĩa tàng hình → thêm viền
  vàng mờ `[data-theme="dark"] .dt-rec`. Không có trong bản thiết kế gốc.
- Chữ trên bìa Others (nền kem) dùng `#7A5F14`, không phải `#836717` của bản thiết
  kế (4.35, dưới ngưỡng). `--gold-dark` nền tối đổi `#A07830` → `#D4B86A`.

### Đã gỡ

Sidebar accordion + dải pill + bảng lọc điện thoại của Works, hai thẻ gập của Home
(đảo lại quyết định 05/09 — bản thiết kế ghi "không còn phần nào gập mặc định"),
banner "Continue reading" (thay bằng thẻ "Where you left off"), thẻ Opus xổ xuống +
hoa văn `HOA_VAN`, nền hoa văn `gothic-bg` của Home/Works. ~390 dòng CSS chết đã xoá.
Lọc theo **ship** vẫn giữ: hàng chip ship hiện sau khi chọn một fandom.

### Form Post: ô "Written in Vietnamese" (`pw-lang-vi`)

Ghi `works.language` = `'vi'`/`'en'`. Trước đây form không có ô này nên truyện
tiếng Việt đăng qua web luôn mang `'en'` (9 truyện đã sửa ở migration 27).

### Lưu ý khi đọc `updated_at`

Migration 26 và 27 chạm `updated_at` của **cả 52 truyện** (trigger `works_touch`).
Mẹo cũ "`published_at` trùng từng giây với `updated_at` ⇒ bị form ghi đè" không
còn dùng được cho dữ liệu trước 24/09.

### Sửa sau lần đầu lên web (24/09)

- **Chữ "null" ở hàng lọc Works** (và ẩn cả ở khung liner Home): `el.append(a,
  dk ? b : null)` — `append()` đổi `null` thành chữ "null". Mọi chỗ gắn con có
  điều kiện giờ đi qua `ganCon(el, …)`, hàm này bỏ qua null/undefined/false.
  **Đừng gọi `.append()` với biểu thức có thể ra null.** (`dtEl()` thì an toàn.)
- **Ô đếm Works ở trang About đứng ở "—"**: `renderWorks()` cũ tự cập nhật
  `#stat-works`, bản viết lại quên. Giờ nằm trong `veLaiDiaThan()`.
- **Trang Bookmark theo kiểu đĩa than**: `window.dtVeBookmark(rows, thongBao,
  boLuu)` ở script cổ điển dựng kệ + khung liner (máy tính) / bảng trượt (điện
  thoại), dưới mỗi bìa có ngày lưu + nút Bỏ lưu — nút nằm NGOÀI nút bìa (không
  lồng button trong button). Module `loadBookmarks()` chỉ nạp rồi giao cho hàm đó.
  Bỏ lưu bằng ✦ trên khung liner khi đang ở trang Bookmark thì nạp lại danh sách.
  `makeCardEl()` và toàn bộ CSS `.fic-card` đã gỡ (không còn trang nào dùng);
  `oBia()` + `.fic-bia` / `.bia-trong` giữ lại cho ô xem trước ảnh bìa ở form Post.
- **`[object Object]` ở ô báo lỗi** (lỗi có từ trước): `raw(text)` trả object
  `{i18n:false, text}`. `pwSay`/`abSay`/`msg` hiểu object đó, còn `rqSay` và
  `opusSay` gán thẳng vào `textContent`. Đã cho hai hàm này hiểu `raw()`. Lộ ra
  khi test trang Request bằng phiên giả (API trả 401) — ngoài đời sẽ lộ khi mất
  mạng hoặc phiên hết hạn.

**Cách quét toàn trang đã dùng** (làm lại được): bản sao `index.html` chèn đoạn
chặn lệnh ghi + phiên admin giả (xem "Cách test form mà không ghi DB") + trả sẵn
danh sách bookmark mẫu; mở trong iframe cùng origin ở 1440 / 390 / 320px, EN/VI,
sáng/tối; `showPage()` lần lượt mọi trang và `openFic()`; với mỗi trang kiểm
`innerText` không có `null|undefined|NaN|[object `, không phần tử nào tràn quá bề
ngang, và bắt `error` / `unhandledrejection`. Kèm kiểm tĩnh: mọi id JS gọi đều có
trong HTML, mọi `onclick` trỏ tới hàm còn tồn tại, mọi khoá i18n đang dùng đều có
ở cả EN lẫn VI. Xong nhớ xoá bản sao và key `sb-*` trong localStorage.

---

## Vùng Commission + cổng hai cửa (cập nhật 2026-09-29)

Trang ToS cho khách đặt viết là **một trang riêng**, không nằm trong SPA:
`commissions.html` + `commissions.css` + `commissions.js` (nạp bằng `?v=`, sửa thì
tăng số như các file khác). Không dùng `app.js`/`accounts.js`, không đụng Supabase.
Nội dung ToS và bảng giá **hard-code trong HTML** — sửa giá là sửa file, không có form.
Chỗ chưa điền hiện dạng `.ph` (chữ vàng nghiêng, gạch chấm): `[100k]`, `[1 hoặc 2]`,
`[5% giá trị đơn]`, danh sách thể loại nhận, phụ thu ẩn tên.

- Dùng chung khoá `localStorage` `sk-theme` với web chính; trang chỉ có tiếng Việt.
- Nhạc: `<audio loop>` nguồn GitHub Releases (Rossini). Trang riêng nên không có
  intro để mở khoá phát — cú bấm/phím đầu tiên bất kỳ sẽ bật nhạc; bấm Pause thì
  không tự phát lại.
- **Giao diện "tiệm đĩa" (30/09/2026)**: mái hiên → hero cỡ lớn → tủ kệ gồm 4 kệ (Bảng giá, Quy trình,
  Điều khoản, Sample) → quầy liên hệ + sàn lát sọc. Theo bản thiết kế Claude Design
  `Commissions · record-shop shelves`. Mỗi kệ = một hàng **đĩa** (`.cm-disc`) đứng trên **thanh gỗ
  bảng tên** (`.cm-plank`). Màu gỗ/mái hiên là biến `--plank-*`, `--awn-*`, `--back` (có bản tối).
- **Điều khoản là 5 đĩa bấm chọn** (`button.cm-disc.term`, `aria-pressed`), đọc từng mục ở "quầy đọc"
  (`.cm-desk`). **Chữ ToS nằm trong 5 `<div class="cm-panel" id="tos-N">` của HTML** — không hard-code
  trong JS. `<html>` có class `js` (bật ở `<head>`) thì mới ẩn 4 panel còn lại; **tắt JS thì cả 5 mục
  hiện nối nhau** (đã test). Mũi tên ←/→ chuyển đĩa; link `#tos-N` chọn đúng đĩa rồi cuộn tới quầy.
- **Điện thoại (≤820px)**: mỗi kệ là dải cuộn ngang (`scroll-snap`), đĩa nhỏ lại (172/156px; riêng kệ
  Quy trình 188px vì tấm bảng có 3 dòng chữ). Máy tính vừa/nhỏ: kích thước đĩa và khe co theo bề ngang
  tủ bằng container query (`cqw`, trong `@supports`) để một kệ luôn nằm trên một hàng.
- **Mục lục giữ nguyên chức năng** nhưng đổi chỗ theo bề ngang: ≥1700px là cột trôi bên trái, 821–1699px
  là dải ngang dính dưới thanh trên, ≤820px ẩn (như trước). Scroll-spy đọc 5 mốc `prices / process /
  terms / samples / contact`; mục `tos-N` chỉ sáng khi đang ở kệ Điều khoản và đúng đĩa đang chọn.
- **4 sample là hard-code trong HTML** (tên, phụ đề, số chữ) — chủ repo xác nhận dùng thật. Số chữ không
  tự cập nhật; muốn đổi thì sửa `commissions.html`. Nút "Xem trong kệ truyện" vẫn dẫn `#works?ship=Others`.
- **Icon**: 10 `<symbol>` (flute, violin, cello, grand-piano, clarinet, triangle, accordion, piano-keys,
  tuba, harp) **chép từ sprite của `index.html`** vào đầu `<body>` của `commissions.html` — hai trang
  riêng nên không dùng chung được. **CC BY 3.0: dòng ghi nguồn ở `footer.cm-foot` phải giữ.**
- Chữ trên bìa đĩa sáng dùng `--cover-ink:#7A5F14` (không phải `#836717` của bản thiết kế — 4.35, dưới
  ngưỡng); chữ trên nền vàng (huy hiệu SAMPLE, bảng tên sàn) dùng `--badge-ink`, không phải `--on-head`.
- Bản thiết kế **chỉ có desktop 1440px**; bố cục điện thoại, mục lục, thanh nhạc là phần tự thêm.
- Mock lặp lại một lỗi có sẵn: hàng giá "Từ 2500W – 4000W" chồng lên "1000W – 3000W". **Chưa sửa** vì
  đó là bảng giá của chủ repo, không phải việc của giao diện.

**Màn chào** trong `#intro` của `index.html`: chỉ có `<div id="wk-root">`, mọi thứ do
`welcome.js` dựng (nạp sau `app.js`, dùng lại hàm toàn cục: `enterSite`, `showPage`,
`openFic`, `resumeReading`, `toggleLang`, `toggleTheme`, `t`, `worksData`). **Một bảng mục
`ITEMS`, hai bộ vẽ**, chọn bằng `matchMedia('(hover:hover) and (pointer:fine) and
(min-width:1024px)')` và dựng lại khi điều kiện đổi (xoay máy, kéo cửa sổ):
- **A — dàn nhạc (PC).** Sân khấu cố định 1440×900 (bảng toạ độ `LA`, lấy từ bản thiết kế
  Claude Design), JS thu phóng cả sân khấu theo cửa sổ (`fitA`, biến `--s`); chữ mô tả có
  sàn `max(13px, 10.5px/--s)` để laptop nhỏ (~1366×650, scale 0,72) vẫn đọc được. Rê chuột
  vào một bè thì bè sáng, các bè khác mờ, hiện mô tả; **bấm MỘT lần là vào**. Ghế (elip mờ)
  sinh tự động từ cỡ icon (rộng 0,84×, thấp hơn icon 0,9×).
- **B — cây đàn piano (điện thoại, tablet, máy cảm ứng).** Co giãn theo bề ngang, không
  thu phóng. **Hai bước:** chạm phím = chọn (kêu nốt, hiện mô tả trên giá nhạc), rồi bấm
  Enter (hoặc chạm lại đúng phím). Phím đen dùng được ở đây (Resume, Members, EN/VI,
  Theme, Surprise); dưới 640px phím chỉ hiện icon, tên hiện trên giá nhạc.
- Màn chào **theo theme của web** (sáng/tối, biến `--o-*` trong `#wk-root`), không còn luôn tối.
- Mục: Home, Works, Opus, Notes, In rehearsal, About, Commissions, Profile (đã đăng nhập;
  khách thì nhãn "Sign in" và đi trang đăng nhập), Resume, Members, Surprise. **Notes và
  In rehearsal chưa có trang: `soon:true` → mờ, "Coming soon".** Muốn bật thì bỏ `soon` và
  thêm `go` vào mục đó trong `ITEMS` — không phải sửa gì ở hai bộ vẽ.
- Resume mờ nếu không có `sk-continue`; Members mờ nếu chưa đăng nhập. Trạng thái đăng
  nhập về muộn (accounts.js async) nên `capNhat()` chạy lại mỗi 0,8s khi intro còn hiện;
  panel của B chỉ dựng lại khi nội dung đổi (không thì nút Enter bị thay giữa lúc bấm).
- Phím gõ: A S D F G H J K (Home…Profile), Q Resume, W Members, L Surprise. Dàn nhạc = vào
  luôn; piano = chọn phím. Nốt WebAudio (triangle, gain 0,14) chỉ ở piano.
- Resume và Members không có trong bản thiết kế A; đã đặt viola ×2 (góc dưới trái) và tuba
  ×2 (góc dưới phải). Bục Home dời lên (top 670) vì bản thiết kế để nhãn tràn khỏi khung.
- Icon `ic-drum` (trống định âm) thêm vào sprite từ bản thiết kế, cùng nguồn game-icons.
- Chữ trong bảng i18n `wk_n_*` (tên), `wk_d_*` (mô tả) và vài khoá `wk_*`; `applyLang()`
  gọi `window.veLaiChao()`.
- Bẫy khi test: `innerWidth` = 0 khi pane trình duyệt bị ẩn → nhận nhầm là điện thoại.
  Đặt kích thước cửa sổ trước khi đo.

Nút `#nav-zone` cạnh Sign In là lối sang commission; ở 320px `.nav-utils` tự xuống hàng
thứ ba (nav cao 106px) — chấp nhận.

**Chuyển trang mượt web chính ↔ Commission**: hai bên đều khai `@view-transition
{navigation:auto}` (style.css và commissions.css — **phải khớp nhau**, thiếu một bên là
không hiệu lực) nên trình duyệt mới trộn mờ hai trang thay vì nháy trắng; trình duyệt
cũ thì như cũ. Thêm `<link rel="prefetch">` hai chiều để bấm là tức thì. Link "Read" từ
Commission thêm `?vao=1`: web chính bỏ qua màn chào, hiện `#site` ngay (`transition:none`,
không mờ dần 0,8s), rồi mở khoá nhạc ở cú bấm/phím đầu tiên.
Đổi `?v=` của `style.css`/`app.js` thì nhớ sửa cả hai `prefetch` trong `commissions.html`; ngược lại đổi `?v=` của `commissions.css`/`.js` thì sửa hai `prefetch` ở đầu `index.html`.

**Link sâu `#works?ship=Ship`**: `moTheoHash()` đặt `WS.ships` rồi mở Works. Ship đang
lọc mà không có trong danh sách chip (như `Others`, vốn bị ẩn) vẫn hiện thành chip để
bấm bỏ lọc. Trang Commission dẫn sample tới `#works?ship=Others`.

**Chưa làm (treo):** dải tempo Presto/Andante/Largo (Welcome C) thay hàng lọc độ dài ở
Works — đã dựng thử, chờ chủ repo quyết. Bộ lọc độ dài hiện có (`doDai`, `WS.len`)
giữ nguyên.

---

## Notes · The Listening Room (cập nhật 2026-10-01)

Tab mới `#page-notes`, nav nằm sau Opus (trước Rehearsal / About). Mục `notes` trong bảng `ITEMS` của `welcome.js` (màn chào: dàn nhạc trên PC, piano trên điện thoại) đã bỏ `soon` và có `go`; trên điện thoại bấm phím rồi bấm "Enter →".
Theo bản thiết kế Claude Design `Notes & Listening Room · the chamber` (desktop) và `· phone (tap a note)`.
Mỗi note là một bài viết ngắn về **một bản nhạc**, gắn với 0..n truyện dùng nó (hoặc không gắn, nếu chỉ là nhạc hay
muốn chia sẻ). **Chỉ lên bàn 4 note một lúc**, xoay tua thủ công.

**Phạm vi đã chốt (30/09):** làm Pha 1 (backend) + Pha 2 (giao diện desktop + điện thoại). Pha 3 (công cụ viết note, 01/10) cũng đã làm — xem mục "Công cụ viết note" bên dưới. **Không có Kudos / Comments** trên note (bảng hiện có gắn cứng `work_id`; gắn thêm
`note_id` sẽ đụng trigger đếm, giới hạn tần suất và policy — không đáng cho v1). **Note rời khỏi bàn không có chỗ lưu trữ
nào** — để dành cho một đợt nâng cấp khác.

### Backend (migration 29)

- `notes(id, slug, title, piece, composer, opus, short_name, source, url, start_s, icon, sleeve, body, quote, cues jsonb,
  language, status, programme_slot, published_at, created_at, updated_at)`.
  - `source` chỉ nhận `github | musopen | archive | soundcloud`; `url` phải `https://`; `sleeve` là mã màu `#RRGGBB`;
    `icon` là tên symbol trong sprite (`ic-<icon>` của `index.html`).
  - **`programme_slot` 1..4 + unique index một phần** → DB tự giữ tối đa 4 note trên bàn. Check `notes_slot_needs_published`:
    muốn lên bàn thì phải `status='published'`.
  - `body` là văn bản thường, đoạn cách nhau bằng dòng trống; `cues` là `[{"t": giây, "text": "..."}]`, tối đa 12.
    Frontend dựng bằng `textContent` và tự kiểm lại hình dạng `cues` (jsonb do người viết, đừng tin kiểu).
  - `published_at` do trigger `notes_set_published_at` điền lần đầu thành published; `updated_at` do `touch_updated_at`.
- `note_works(note_id, work_id)` — "Plays in" lấy tên + phụ đề fic từ `works` (nên không lưu nhãn riêng).
- RLS: ai cũng đọc được note đã `published` (admin đọc cả nháp), chỉ admin ghi. GRANT **theo cột** cho `authenticated`
  (không cấp `published_at` / `created_at` / `updated_at`). `note_works` chỉ đọc được khi note đọc được.
- Dữ liệu: **4 note mẫu ở trạng thái `draft`, KHÔNG lên bàn** (`placeholder-libertango`, `-clair-de-lune`, `-symphony-14`,
  `-mendelssohn-violin-concerto`; chữ là placeholder trong ngoặc vuông như bản thiết kế). Khách thấy trang trống ("The room
  is being set up"); **admin đăng nhập vào Notes thấy chúng ở chế độ xem trước** khi bàn đang trống. Đưa một note lên bàn:

  ```sql
  update public.notes set status = 'published', programme_slot = 1 where slug = '...';
  ```
  Đổi chỗ / thay note thì gỡ slot cũ (`programme_slot = null`) rồi gán lại — unique index sẽ báo lỗi nếu slot đang có người.

### Frontend

- `notes.js` (script cổ điển, nạp sau `welcome.js`; dùng lại `dtEl/ganCon/dtIcon/t/laVi/laDienThoai/openFic/stopMusic`).
  Dữ liệu qua `window.fetchNotesFromDB()` trong `accounts.js` (trả `{rows, preview}` hoặc `null`). Hook trong `showPage()`:
  `ntVao()` / `ntRoi()`; `applyLang()` gọi `veLaiNotes()`; `paintProfile()` gọi `ntLamMoi()` vì vai admin về muộn.
- CSS cuối `style.css`, tiền tố `nt-`, biến `--nt-*` (có bản tối) lấy đúng bảng PAL của thiết kế. Chữ i18n là `nt_*` ở cả EN và VI.
- **Âm thanh: một `<audio>` riêng của phòng nghe**, tách khỏi trình phát toàn cục của `app.js`. Vào phòng thì `showPage` đã
  `stopMusic()`; bấm phát thì gọi `stopMusic()` lần nữa; rời trang thì `ntRoi()` tạm dừng. Hai bên không bao giờ chồng tiếng.
- **Chỉ nguồn mp3 trực tiếp (github / musopen / archive) có thanh thời gian + cue.** SoundCloud là iframe, không seek / không
  lấy được độ dài → hiện link "Listen on SoundCloud ↗", nút phát bị khoá, cue không bấm được. Độ dài lấy từ
  `audio.duration` lúc `loadedmetadata` (DB không lưu); nhạc bắt đầu ở `start_s`.
- **Điện thoại (≤768px):** danh sách → chạm một note thì tờ note (`.nt-paper`, `position:fixed`) trượt vào từ phải; thanh phát
  nhỏ `.nt-mini` gắn vào **`<body>`** (không nằm trong `.page`: `.page` có animation `transform`, làm `position:fixed` lệch
  trong 0,5s đầu). Tờ note đóng thì `inert` + `visibility:hidden` để không focus được. Esc / nút ‹ đóng; `html.nt-lock` khoá cuộn nền.
- "Read the fic with this playing →" mở **fic liên kết đầu tiên** (`openFic`) và để nhạc của chính fic đó phát; phòng nghe tạm dừng.
- Nút Kudos / Comments và câu "New notes go up from the Post form…" trong bản thiết kế **không đưa vào** (xem phạm vi trên).

### Bẫy đã gặp

- **`position:fixed` vẫn bị kẹt trong ngữ cảnh xếp chồng của cha.** `.nt-lower` (`position:relative; z-index:2`) khiến tờ note
  `z-index:120` không vượt được thanh nav (`z-index:100`) — nút ‹ bị nav che. Trên điện thoại `.nt-lower` phải là `position:static;z-index:auto`.
- **Thêm mục nav làm nav một hàng tràn ngang ở 769–899px** (năm mục: 74px; sáu mục khi có Rehearsal: 58px ở 769px). Media query
  `769–940px` thu padding/gap/letter-spacing/cỡ chữ của nav. Thêm mục nav nào nữa cũng phải đo lại các khổ này (đo từ 769px).
- **Server thử không hỗ trợ `Range` thì `audio.currentTime = x` bị đặt lại 0** — test tua cue ra "hỏng" dù code đúng. GitHub
  Releases có Range (nhạc fic đã dùng `start` tới 1248 giây). Test cục bộ phải dùng server có Range.
- Sprite `ic-*` đã đủ cho các icon của thiết kế (accordion, grand-piano, trombone, violin).
- `fetchNotesFromDB` không đọc được khi module Supabase không tải (CDN bị chặn) → trang hiện "The room could not be reached",
  không trắng, không lỗi console.

### Việc tiếp theo (chưa làm)

- Nội dung song ngữ cho note (hiện mỗi note một ngôn ngữ, cột `language`; giao diện thì đổi EN/VI bình thường).
- Lưu trữ note cũ (không có ở v1).

---

## Works: bìa trên khuông nhạc + chọn nhịp đọc (kệ gỗ 30/09 → khuông nhạc 01/10/2026)

Trang Works dựng theo hai bản thiết kế Claude Design (ban đầu "record-shop shelves", từ 01/10 là "sleeves on a staff"; và "Not sure what
to read?"). Chỉ frontend (`renderWorks()` trong `app.js` + khối cuối `style.css`), không đụng DB.

**Bìa trưng trên khuông nhạc (01/10/2026, thay kệ gỗ).** Theo bản thiết kế "Works · sleeves on a staff, no shelf".
Mỗi hàng bìa là một **dòng nhạc** (`.dt-sys`): 5 dòng kẻ chạy SAU các bìa (chỉ lộ ở khe giữa và quanh khoá Sol), khoá Sol
(`ic-g-clef`) bên trái, vạch đầu, vạch kép cuối, và **vạch giữa chỉ khi 4 cột** (2 ô | 2 ô; 3 và 2 cột không có vạch giữa).
Chú thích (tên, phụ đề, fandom · số chữ) nằm dưới từng bìa. Không còn ván/trụ/"Shelf I" — các khoá i18n `dt_ke*`
còn nằm trong bảng chữ nhưng không ai dùng nữa (chủ repo dặn giữ nguyên mọi chữ "shelf", kể cả `dt_on_shelf`, `dt_show_all`).
Bản thiết kế có biến thể "strings" (4 dây G/D/A/E): **đã bỏ**, chỉ làm khuông.
- `dtBiaKe()` = bìa (nút, `aria-label` = tên truyện, giữ class `dt-card` + `data-idx` để `danhDauChon`, `chonNgauNhien` và CSS đĩa
  trượt dùng chung), `dtCapKe()` = chú thích (ra khỏi thứ tự Tab, `aria-hidden`). Khuông là trang trí thuần (`aria-hidden`).
- **Cỡ bìa `--sz` tính bằng container query** (`.dt-pt{container-type:inline-size}`; `--sz` đặt trên `.dt-sys`, KHÔNG đặt trên chính
  `.dt-pt`: `cqw` luôn quy về container tổ tiên, đặt trên container thì ra sai). `--sz = (100cqw − lp − rp − (cot−1)·gap)/cot`; 5 dòng kẻ
  ở 0/25/50/75/100% chiều cao bìa; khoá Sol, vị trí 3 loại vạch đều tính theo `--sz`. `--cot` do JS đặt (`soCotKe()`: ≥1280px 4 cột,
  ≥1024px 3, còn lại 2) nên CSS không cần khớp mốc; qua mốc thì `renderWorks()` dựng lại.
- **Khoá Sol:** svg trong suốt rộng `1,1667·sz`, lệch trái `−0,3667·sz` (lòng khoá rơi vào vùng `--lp`, phần trong suốt thò ra lề trái và bị
  `.dt-sys{overflow-x:clip}` cắt — vô hại). Đặt dương là khoá nằm lọt sau bìa đầu, chỉ lộ hai mẩu ở trên/dưới. Điện thoại: `--ck:.78 --cl:-.23`.
- Đĩa trượt ra khi chọn thò ~25% bìa: cột cuối bị cắt ở mép dòng nhạc. Chọn bìa không còn nhấc lên 8px (bản thiết kế không có).
- Cỡ chữ trên bìa theo bản thiết kế (nhãn 9px, tên thể 11,5px, icon 37%) **chỉ ≥769px, chỉ trong `.dt-pt`**; Home/Bookmark không đổi.
- Điện thoại (bản thiết kế không có, tự làm): 2 cột, `--lp:46px --rp:12px --gap:14px`, khoá Sol nhỏ lại, vạch cuối mảnh hơn; bảng trượt giữ nguyên.
- Giữ nguyên ô tìm kiếm và hàng ship (bản thiết kế bỏ nhưng chủ repo dặn giữ). Home (`dt-grid3/4`) và Bookmark (`dt-grid-shelf`) vẫn dùng lưới thẻ.
- Test: dữ liệu dự phòng `fics.json` **không có số chữ** nên `doDai()` ra null — "Surprise me" báo hết truyện. Muốn test máy nhịp phải gán
  `worksData[i].words` rồi `renderWorks()`. Khi đếm bìa đang chọn phải giới hạn `#dt-works .dt-card.dt-on` (Home ẩn cũng có `.dt-card.dt-on`).

**Nhịp đọc.** Hàng lọc độ dài đổi nhãn: Any tempo / Presto · under 8 min / Andante · 8–20 min /
Largo · 20+ min. **Không đổi logic lọc**: vẫn `doDai()` (Miniature <2000, Chamber ≤5000, Symphonic
chữ) — 8 và 20 phút chính là 2000 và 5000 chữ với tốc độ **250 chữ/phút** (`phutDoc()`), dùng cho
mọi ngôn ngữ. Liner notes có thêm "about N min" (cả trên Home).
- Nút nét đứt "Not sure what to read?" mở `#dt-tp` (`dungTempo/veTempo/moTempo/dongTempo`): hộp
  thoại có `role="dialog"`, khoá Tab, Esc đóng, trả focus về nút mở. Máy nhịp SVG lắc 10 nhịp rồi
  dừng (`TEMPO[].dur` = 60/bpm giây). Điện thoại: bảng trượt từ dưới lên, máy nhịp thu nhỏ.
- "Surprise me" = `chonNgauNhien(id, loaiTru)`: chọn ngẫu nhiên trong truyện đúng nhịp, **loại truyện
  Members only kể cả khi đã đăng nhập**, xoá tìm kiếm/ship/fandom, mở hết kệ nếu truyện rơi ngoài
  12 (10 trên điện thoại) truyện đầu, cuộn tới bìa; điện thoại thì mở luôn bảng trượt.
- Dải "Picked for you · Andante · 8 to 20 min" + "↻ Another" hiện trên liner của đúng truyện vừa
  được chọn hộ (`WS.via`/`WS.viaIdx`); tự tắt khi bấm truyện khác. `dtLiner(w, co, {via:true})` chỉ
  hiện dải khi gọi từ Works (bảng trượt kiểm `currentPage === 'works'`).
- "Just filter the shelf" chỉ đặt `WS.len` rồi vẽ lại.
- Bản thiết kế không có bản điện thoại: phần kệ 2 cột và bảng trượt chọn nhịp do mình tự làm.

---

## Trang In rehearsal — bản thảo đang viết (cập nhật 2026-09-30)

Tab công khai liệt kê các tác phẩm **đang viết** (chỉ tên/ý tưởng, không có nội dung), dựng theo bản thiết kế
"In rehearsal · the composer's desk" (giấy nhạc, khuông 4 ô nhịp = 4 giai đoạn). Chủ repo nhập bằng nút Edit
ngay trên trang, không phải qua form Post.

**Nơi lưu = `site_content`, khoá `rehearsal`, giá trị `{ items: [...] }`. KHÔNG dùng `works` draft**, và không
có migration nào. Lý do (đã kiểm DB 30/09/2026: `works` 56 published / 0 draft, `chapters` 92 published / 0 draft,
không có bảng draft/idea nào):
- Muốn khách đọc được draft phải sửa policy SELECT của `works` — đúng bất biến `can_read_work()` + policy `works`
  phải trùng khít (từng rò rỉ một lần), kéo theo `chapters`, `work_tags`, `comments`, `kudos`.
- Mỗi hàng `works` bị trigger `auto_assign_legacy_id` cấp một số `fic-N`, mà web định tuyến truyện theo vị trí số này.
- `works` bắt buộc `author_id`/`slug`/`title` và có nhiều bộ đếm, trigger; giai đoạn/ngày ra mắt lại không có cột nào.
Chuyển sang bảng riêng sau này là dễ (dữ liệu chỉ là một mảng).

Mỗi mục: `{ id, form (slug nhóm Opus), title, working (tên làm việc), hook (một dòng giới thiệu), fandom,
stage 1–4 (Tuning/Rehearsing/Dress rehearsal/Premiere), premiere ('YYYY-MM-DD' hoặc '') }`. **Chữ do chủ web nhập
hiển thị nguyên văn (tiếng Anh), không dịch**; chỉ chữ giao diện (tiêu đề, nút…) có EN/VI (`rh_*`).
- Đọc: `window.fetchRehearsal()` (accounts.js) → mảng, `[]` nếu chưa có hàng, `null` nếu không gọi được DB.
  Ghi: `window.saveRehearsal(items)` — **UPDATE trước, không có hàng nào mới INSERT**, không dùng `upsert`: ON CONFLICT
  DO UPDATE ghi cả cột `key`, mà `authenticated` chỉ được UPDATE `(value, updated_by)` (INSERT thì có `key, value, updated_by`).
  Ghi CẢ MẢNG một lần: hai phiên sửa cùng lúc thì lần sau đè lần trước; không có lịch sử/hoàn tác (chủ repo chốt không cần).
- Quyền ghi thật do RLS (`site_content: chi admin ghi`). Nút Edit chỉ là lớp giao diện, dựa vào `window.skLaAdmin`
  (accounts.js đặt trong `paintProfile()` và xoá trong `paintNav()` khi đăng xuất, rồi gọi `veLaiRehearsal()`).
- `rehearsal.js` (script thường, nạp sau `app.js`): `loadRehearsal()` gọi khi `showPage('rehearsal')`, `renderRehearsal()`,
  bộ soạn (thêm / sửa / xoá / ↑↓, Save ghi cả mảng). Icon và tên thể loại lấy từ `NHOM`/`ICON_NHOM` như trang Opus; nhóm bị
  xoá/đổi tên thì lùi về khoá Sol, không vỡ. Khuông nhạc là SVG co giãn (toạ độ gốc 660×80 từ bản thiết kế).
- Ô "Next premiere": mục giai đoạn IV có ngày sớm nhất từ hôm nay trở đi (không có ngày thì mục IV đầu tiên).

**Lối vào:** mục nav "Rehearsal" (`data-page="rehearsal"`, giữa Opus và About) và bè "In rehearsal" trên màn chào (phím G ở
dàn nhạc PC; phím trắng thứ 5 ở piano điện thoại/tablet — chọn rồi Enter). **Điện thoại (≤768px) KHÔNG có mục trong nav**
(ẩn bằng CSS) nhưng vào được từ màn chào; vào thẳng `#rehearsal` cũng được. Bản thiết kế không có bản điện thoại nên phần
co lại là mình tự làm.
- Thanh nav máy tính dùng lưới `1fr auto 1fr` để cụm link nằm chính giữa (flex space-between làm nó lệch trái vì cụm phải
  rộng hơn logo). Khổ 769–1100px có quy tắc co lề/khoảng cách riêng — thêm mục nav nữa là phải kiểm lại khổ này (đã từng tràn 68px ở 800px).
- Không có ánh vàng (radial-gradient) sau tiêu đề trang; chỉ còn vạch quét mờ.

Test không ghi DB thật: dùng khung chặn lệnh ghi đã ghi ở "Cách test form mà không ghi DB" (chèn shim `fetch` vào `<head>`
của bản sao `index.html`), sau đó xoá bản sao và khoá `sb-*` trong localStorage.

### Công cụ viết note (Pha 3, 01/10)

Trang riêng `#page-notes-admin` ("Notes desk"), **chỉ admin**. Vào từ trang Notes: nút **+ New note** / **✎ Manage notes**
trên đầu trang, và **✎ Edit this note** cạnh nút "Read the fic" (các nút này chỉ hiện khi `window.skLaAdmin`). Không có mục nav riêng.
Không đổi backend (không migration): mọi thứ dựa trên bảng + quyền của migration 29.

- **`notes-admin.js`** (script cổ điển, giao diện) + **các hàm DB ở cuối `accounts.js`**: `fetchNotesAdmin`, `fetchTrackChoices`,
  `saveNote`, `deleteNote`, `setNoteSlot`, `noteSlug`. Cùng khuôn với Rehearsal: giao diện ở script thường, chạm DB ở module.
- **Bàn làm việc** liệt kê mọi note (nháp lẫn đã đăng); mỗi dòng có ô chọn vị trí trên bàn (1–4 / không trên bàn) và nút Sửa.
  Nháp thì ô vị trí bị khoá (DB cũng chặn: `notes_slot_needs_published`).
- **Form soạn**: tên bản, nhạc sĩ, opus, nhãn đĩa, tiêu đề note, ngôn ngữ; link nhạc (+ chọn lại từ nhạc đã dùng ở fic — lấy từ
  `chapters.music`, bỏ trùng theo URL) và giờ bắt đầu; icon (lấy từ sprite `ic-*` đang có) + màu bìa kèm ô xem trước; chữ,
  câu trích; danh sách cue (tối đa 12, giờ `m:ss`/giây); fic liên quan (hộp tick có ô lọc); trạng thái + vị trí trên bàn.
- **Nguồn nhạc tự suy ra từ link** (`doiNguon`): github.com / *.githubusercontent.com, musopen.org, archive.org, soundcloud.com;
  link không phải https hoặc host lạ thì không lưu. Ô "Source" chỉ hiển thị, không tự chọn.
- **Đổi chỗ trên bàn**: slot đang có note khác thì hỏi xác nhận, rồi **gỡ note kia xuống trước** (unique index không cho trùng) rồi mới
  gán; nếu bước gán hỏng thì trả note kia về chỗ cũ. Hai bước này không nguyên tử (hai request) — hỏng giữa chừng tệ nhất là một note
  tạm rời bàn, không mất nội dung.
- **Liên kết fic lưu bằng so khớp** (xoá cái bị gỡ, chèn cái mới), không xoá-rồi-chèn — cùng bài học với chương truyện.
- `slug` sinh một lần lúc tạo (`noteSlug` = `pwSlug(piece)` + 6 số cuối timestamp), sửa note thì giữ nguyên.
- Lưu/xoá xong gọi `ntInvalidar()` để trang Notes nạp lại lần sau; form đang soạn dở **không bị dựng lại** khi đổi ngôn ngữ (khỏi mất chữ).
- Dựng 100% bằng `createElement` / `.value` / `textContent`; chữ giao diện là `nta_*` (EN + VI).

**Đã kiểm:** luồng giao diện đầy đủ (tạo, báo lỗi từng ô, sửa, đổi chỗ, xoá, sửa từ trang Notes) với DB giả trong bộ nhớ; và 11 thao tác thật
trên DB bằng role `authenticated` giả admin trong giao dịch tự huỷ (chèn đúng các cột được cấp, `published_at` tự điền, slot trùng bị chặn,
nháp không lên bàn được, url http bị chặn, không ghi được `published_at`, xoá kéo theo `note_works`, 13 cue bị chặn, người thường bị chặn).
**Chưa kiểm được qua supabase-js thật** (sandbox chặn CDN và Supabase) — lần đầu dùng trên bản deploy nên lưu thử một note nháp.

---

## Nav hamburger, Chamber, icon, vào thẳng web, nhạc trên iOS (cập nhật 2026-10-03)

- **Tab "Notes" đổi tên thành "Chamber"** (chỉ chữ hiển thị: `nav_notes`, `wk_n_notes`, `nt_eyebrow` ở cả EN lẫn VI). Id trang vẫn là `notes`
  (`#notes`, `showPage('notes')`, `notes.js`, bảng `notes`) — đừng đổi, nhiều chỗ bám vào.
- **Nav điện thoại (≤768px) là hamburger**, như trang Commission: thanh trên chỉ còn logo + nút ☰ (`#nav-burger`); `.nav-links` và
  `.nav-utils` nằm trong `<div class="nav-panel" id="nav-panel">`, thả xuống đè lên nội dung khi `nav.open`. Trên máy tính `.nav-panel{display:contents}`
  nên lưới `1fr auto 1fr` của nav không đổi (ba con của lưới vẫn là logo / links / utils). Menu tài khoản (avatar) trải thành danh sách ngay trong panel
  (avatar bị ẩn, dấu chấm `co-cham` của avatar cũng ẩn — dấu chấm trên từng mục menu vẫn còn). Mục Rehearsal vẫn KHÔNG có trong nav điện thoại.
  Đóng panel: bấm mục (qua `showPage()` → `dongNavDt()`), bấm ra ngoài, Esc, hoặc qua 769px. **Không còn nav hai hàng / 106px** — các ghi chú cũ ở trên
  về chuyện đó hết hiệu lực. Thêm mục nav nữa thì điện thoại không phải lo chỗ, chỉ cần đo lại khổ 769–1100px.
- **Logo "ShostaKid" là link về Home**: trên web chính là `<a class="nav-logo" href="#home">` gọi `showPage('home')`; trên trang Commission là
  `index.html?vao=1#home` (vào thẳng, không qua màn chào).
- **Icon web**: `favicon.svg` (chữ S nét liền, đầu trên là nốt tròn, vàng trên nền nâu đen) + `apple-touch-icon.png` (180px, vẽ bằng System.Drawing từ cùng
  đường cong — iOS không nhận SVG cho icon màn hình chính, và bo góc để iOS tự cắt nên nền phủ kín). Khai ở `<head>` của cả `index.html` và `commissions.html`.
- **Màn chào chỉ dành cho cửa chính** (`boQuaChao()` trong `app.js`): chỉ link gốc không hash, `#home` và `#works` mới thấy màn chào. Mọi link sâu — `#fic-N`, `#about`,
  `#notes`, `#rehearsal`…, hay có tham số như `#works?ship=Others` — và `?vao=1` bỏ qua màn chào, vào thẳng. Nhạc của link sâu được cất lại (`nhacChoBam`) và phát ở
  cú **click** hoặc phím đầu tiên (trước đây là `pointerdown`: iOS không coi `pointerdown`/`touchstart` là thao tác người dùng cho âm thanh).
- **Nhạc trên iOS** — nguyên nhân: GitHub Releases phục vụ file dưới dạng `Content-Type: application/octet-stream` + `Content-Disposition: attachment`,
  đường dẫn sau chuyển hướng không có đuôi `.mp3`, và **không có header CORS**. Chrome/Android tự dò nội dung nên phát được; WebKit (mọi trình duyệt iOS) thì không
  phát được nếu chỉ có `audio.src`. Cách sửa không cần dời nhạc: khai `<source src type="audio/mpeg">` (đã thử trên iPad với trang Commission, chạy).
  Dùng chung ở `datNguonAm(audio, url)` / `taoAudio(url)` trong `app.js` (loại file suy từ đuôi URL, mặc định mp3) — trình phát chính, About, và `nap1()` của phòng nghe (`notes.js`).
  **Đừng quay lại `audio.src = url` cho nguồn github.** Không dùng được `fetch → blob` vì thiếu CORS.
  `phatAudio()` bắt `play()` bị chặn và đặt lại nhãn Play (trước đây `.catch(()=>{})` nuốt lỗi, thanh nhạc vẫn hiện "Pause").
  **Còn một lỗ trên iOS chưa vá:** nhạc của truyện đăng qua web / fic khai nhạc dạng mảng được `loadChapter()` gọi **sau `await` mạng**, ngoài thao tác bấm — iOS có thể chặn.
  Muốn vá triệt để thì dùng một `<audio>` cố định, mở khoá ở cú bấm đầu và chỉ đổi nguồn. (Với link dẫn thẳng, tấm rèm bên dưới đã lo việc này.)

---

## Tấm rèm cho link dẫn thẳng + chương mới đẩy truyện lên + trạng thái hoàn thành (cập nhật 2026-10-07)

### Tấm rèm (`dungRem()` trong `app.js`, CSS `#man` đầu `style.css`)

Link sâu (`boQuaChao()`: mọi hash trừ gốc/`#home`/`#works`) không thấy màn podium, nhưng trình duyệt chỉ cho phát nhạc sau một thao tác —
trước đây link fic im lặng tới khi người đọc tình cờ bấm đâu đó. Giờ link sâu hiện **tấm rèm nhung** ("ShostaKid presents" + tên truyện/trang +
tên chương nếu truyện nhiều chương). Chạm / Enter / Space = kéo rèm **và** phát nhạc ngay trong cú chạm đó.
- Rèm ghi "Tuning…" và **không nhận chạm** cho tới khi sẵn sàng: đã có `nhacChoBam`, hoặc (link fic) chương đã vẽ xong mà không có nhạc,
  hoặc (link khác) đã định tuyến xong, hoặc quá 4 giây. Lý do: truyện đăng qua web chỉ biết nhạc sau khi tải chương — chạm sớm thì lệnh phát
  về sau nằm ngoài thao tác, iOS chặn.
- `?vao=1` (nút Read của trang Commission, về Home không nhạc) **không có rèm**, giữ cách mở khoá ở cú click/phím đầu tiên như cũ.
- Truyện Members only mở bằng link khi chưa đăng nhập: không có chương → rèm sẵn sàng ngay, kéo rèm thấy thông báo khoá (đúng).

### Chương mới đẩy truyện lên (không migration)

- `fetchWorksFromDB()` lấy thêm `is_complete` và `chapters.published_at`. Với mỗi truyện tính `newMv = {pos, at}` = chương published có
  `position > 1` ra **muộn hơn ngày ra mắt quá 12 giờ**, lấy cái muộn nhất; `updated` = `newMv.at` hoặc ngày ra mắt.
- `theoMoiNhat` (New arrivals ở Home + thứ tự "Newest" ở Works) xếp theo `updated || date`. Form Post vốn giữ ngày gốc của chương cũ và
  đóng dấu giờ hiện tại cho chương mới chèn → thêm chương là truyện tự lên đầu, sửa chữ thì không.
- **Băng rôn chéo "New"** (góc trái trên bìa; góc phải là Members only) khi `newMv` trong **14 ngày** (`NGAY_MOI`). Liner notes thêm flag
  "New movement", dòng "Updated · 3 Oct 2026 · Mvt. III"; khung liner ở Home ghi "New movement · ngày" thay cho ngày ra mắt.
- Hạn chế đã biết: khách chưa đăng nhập nhận mảng chương rỗng với truyện Members only → truyện đó với họ chỉ xếp theo ngày ra mắt, không có băng rôn.
  Muốn sửa phải thêm cột do trigger giữ (migration) — chưa làm vì chỉ 2–3 truyện.
- Nhánh dự phòng `fics.json` không có `updated`/`newMv`/`complete` → không băng rôn, không trạng thái, xếp theo ngày ra mắt như cũ.

**Dữ liệu cần sửa một lần (chủ repo tự chạy — lệnh ghi DB của Claude bị chặn ở tầng quyền):** 57 chương của 33 truyện mang `published_at` =
05/09/2026 (dấu vết lỗi form cũ ghi đè ngày). Chưa sửa thì các truyện đó bị coi là "cập nhật 05/09" và xếp sai trong Newest:

```sql
update public.chapters c set published_at = w.published_at
from public.works w
where w.id = c.work_id and c.published_at::date = '2026-09-05' and w.published_at < '2026-09-05';
```

### Trạng thái Complete / In progress

Cột `works.is_complete` có sẵn từ migration 2 (mặc định `false`, `authenticated` đã có quyền UPDATE) — chỉ thiếu ô trên form. Nay form Post có
ô **"Complete — no more movements planned"** (`pw-complete`). Hiển thị: dòng "Status" trong liner notes và đuôi chú thích dưới bìa ở Works.
**Chủ repo chốt: mọi truyện mặc định In progress (kể cả truyện 1 chương), tự tick dần trong form.**

---

## Works trên máy tính: "the Score terminal" (cập nhật 2026-10-18)

Theo bản thiết kế Claude Design "Works · the Score terminal (cards cover style, status, faint instrument)". **Chỉ cho máy tính
(≥1280px, `laScorePC()`)** — dưới 1280px `renderWorks()` vẫn dựng kệ khuông nhạc ở mục trên (chủ repo chốt: chưa làm bản tablet/điện thoại).
Qua mốc 1280px thì listener `matchMedia` có sẵn gọi lại `renderWorks()`.

- **`score.js`** (script cổ điển, nạp ngay sau `app.js`): `renderScore(goc)`; `renderWorks()` đầu hàm chuyển sang đây khi là PC.
  Dùng chung với kệ cũ: `WS` (thêm `WS.mv`), `khopLoc()` (lọc nhịp/tìm/ship, không gồm fandom) và `sapXepWorks()` — tách từ `locWorks()`.
- **Mỗi fandom là một "movement"** (Movement I…VI). Số La Mã **cố định theo `fandoms.sort_order`** (`fetchWorksFromDB` nạp thêm bảng
  `fandoms` rồi gọi `datThuTuFandom`), không theo số truyện; dự phòng là thứ tự khoá của `MAU_BIA`, Others luôn cuối. Bản tiếng Việt gọi là
  **"Phần"**, không dùng "Chương" (đã là chương truyện).
- Ba cột: movement (tên, "Mostly Andante · N works", thanh tỉ lệ Presto/Andante/Largo) · movement đang mở (số La Mã viền mờ, dòng giới thiệu,
  thống kê, chip ship, thẻ truyện) · "On the turntable" = `dtLiner()` thêm dòng "Movement N · fandom". **Không có mục "Tutti" và không có dòng
  thời gian No. 01…** (chủ repo bỏ). Thứ tự chỉ Newest / Longest.
- **Chia trang 6 thẻ** (`MOI_TRANG`), nút ‹ 1 2 … ›; đổi movement / bộ lọc / thứ tự về trang 1; "Surprise me" lật tới trang có truyện được chọn
  (`scoreDenChon()`). **Cột movement và bàn xoay `position:sticky`** dưới thanh nav (`--sc-top`), tự cuộn bên trong nếu cao hơn màn hình
  (bàn xoay ~920–990px: màn 900px có thanh cuộn nhỏ). Cả hai do chủ repo chọn sau khi so trên server cục bộ (bản thiết kế để mọi thẻ nối nhau).
- Đổi bộ lọc (tìm, nhịp) mà movement đang mở hết truyện khớp → tự chuyển sang movement đầu tiên còn khớp; bấm thẳng một movement thì không tự nhảy.
- Link `#works?ship=Others` (trang Commission): mở movement chứa ship đó; riêng "Others" chỉ mở movement Others, không lọc thêm.
- **Icon nhạc cụ mờ làm nền thẻ chỉ nghiêng −14° với violin, viola, flute, clarinet, trombone, tuba** (`NGHIENG`); các icon khác để thẳng.
- **Dòng giới thiệu từng movement**: bản mặc định viết sẵn trong `TAG_MAC_DINH` (EN/VI). Admin (`skLaAdmin`) có nút ✎ sửa EN + VI ngay trên trang,
  lưu vào `site_content` khoá **`works_movements`** = `{ taglines: { "<tên fandom>": {en, vi} } }` qua `fetchMovementNotes` / `saveMovementNotes`
  (accounts.js; UPDATE trước rồi INSERT như Rehearsal). Mục nào có trong DB thì đè bản mặc định; để trống cả hai là ẩn dòng. Không migration.
- Lệch khỏi bản thiết kế có chủ ý: chữ nhỏ trên nền vàng dùng `#16120D`; "Movements"/"Movement II" dùng `--ui-head`; nhãn Members only trên bìa ở
  bàn xoay bị ẩn (đè chữ "Op. N"; vẫn có ở hàng cờ). Ngày trên thẻ là ngày ra mắt; nhãn New theo quy tắc 14 ngày (`coChuongMoi`).

---

## URL theo chương + mail báo chương mới (cập nhật 2026-10-20)

### URL theo chương (chỉ frontend)

- `#fic-N` = chương 1, `#fic-N/M` = chương M (đếm từ 1). `urlChuong()` / `datUrlChuong(fic, ch, cach)` trong `app.js`.
- **Chuyển chương trong lúc đọc** (Prev/Next/ô chọn → `denChuong()`) ĐẨY mục lịch sử mới → nút Back quay về chương trước.
- **Vào bằng link** (`moTheoHash`) dùng `openFic(idx, ch, 'replace')` → Back quay về trang trước khi mở truyện.
- `openFic(i, ch = 0, cach = 'push')`; popstate gọi `openFic(…, 'none')`, và nếu đang ở đúng truyện đó thì chỉ đổi chương.
- **`showPage(id, el, cach)`** có thêm tham số lịch sử: mặc định push; `'replace'` khi vào bằng link; **`'none'` trong popstate**. Trước đây
  popstate gọi `showPage()` → pushState → cắt mất đường Forward và Back có thể lặp mãi ở một tab. Đừng gọi `showPage` không có `'none'` từ popstate.
- Link vượt số chương (`#fic-48/9`) → mở chương 1 và sửa URL (`loadChapter`). `resumeReading()` giờ gọi thẳng `openFic(idx, ch)`.
- Không có nút "Copy link chương" (chủ repo không cần). Ô xem trước khi dán link vào Messenger/Facebook vẫn là thẻ chung của web —
  trình đọc link không thấy phần sau `#`; muốn khác phải sinh trang tĩnh cho từng truyện.

### Mail báo chương mới (chỉ thành viên)

- Nút **✉ Email me new movements** cạnh Kudos/Bookmark (`#btn-notify`, accounts.js). Khách bấm → sang trang đăng nhập
  (`sk-return-fic`, như Bookmark). Bảng chưa đọc được (chưa có migration / lỗi) thì nút tự ẩn với thành viên.
- **Migration 30** (đã chạy 23/10/2026; file gốc `supabase/migrations/migration_30_work_subscriptions.sql`): bảng `work_subscriptions(user_id, work_id, unsub_token, created_at)`
  (RLS chỉ thấy/đăng ký/huỷ của mình, đăng ký đòi `can_read_work`; GRANT theo cột — client không đọc được `unsub_token`); cột
  `chapters.notified_at` (mọi chương cũ đặt sẵn = đã báo); `app_private.secrets` thêm `notify_secret`; ba hàm SECURITY DEFINER:
  `notify_pending(secret)` → JSON các chương đã đăng mà `notified_at` null (kèm email + token người nhận), `notify_mark_sent(secret, ids)`,
  `unsubscribe_by_token(token)` (anon gọi được, trả tên truyện). Hai hàm đầu cấp cho anon nhưng đòi mã bí mật — **GitHub không giữ khoá service_role**.
- **Gửi**: `.github/workflows/notify-new-chapters.yml` (15 phút/lần + chạy tay, có tuỳ chọn dry run) → `scripts/notify_new_chapters.py`
  (chỉ thư viện chuẩn Python; Gmail SMTP cổng 465). Gom theo truyện: mỗi người một mail, dẫn tới chương mới sớm nhất (`#fic-N/M`),
  KHÔNG có header `List-Unsubscribe` (làm Gmail xếp vào tab Quảng cáo — bỏ 23/10); mẫu mail viết giọng thư cá nhân. Đánh dấu đã báo sau khi gửi xong một truyện; lỗi đăng nhập Gmail / mất mạng thì chưa đánh dấu → lần sau gửi bù.
  Chưa cài Secrets thì thoát êm. **Log Action là công khai → script không in địa chỉ mail.**
- Chỉ gửi khi chương được đăng **lần đầu** (insert published hoặc draft → published). Sửa chữ chương cũ không đổi `notified_at`.
- Mẫu mail (chỉ tiếng Anh — chủ repo bỏ phần tiếng Việt): `scripts/mail/new_chapter.txt` (dòng đầu `Subject: …`; thay `{{url}}`, `{{unsubscribe}}`,
  `{{title}}`, `{{chapter}}`), tuỳ chọn `new_chapter.html`. Mẫu thiếu `{{unsubscribe}}` thì script tự thêm dòng huỷ.
- Link huỷ: `#unsub=<token>` → `moTheoHash` về Home (không dựng rèm) → `huyNhanMail()` → dải báo `baoTrenDau()`.
- GitHub Secrets cần có: `NOTIFY_SECRET` (= `select encode(value,'hex') from app_private.secrets where name='notify_secret'`),
  `GMAIL_USER`, `GMAIL_APP_PASSWORD` (App Password của Gmail, cần bật xác minh 2 bước). Gmail cá nhân giới hạn ~500 mail/ngày.

---

## Giao diện mới theo tinh thần wienerphilharmoniker.at (cập nhật 2026-10-31)

Đổi toàn bộ giao diện; **logic tải dữ liệu, nhạc, tài khoản không đổi** (chỉ thêm một hàm đọc `fetchProfileData` ở `accounts.js`).

- **`redesign.css`** (nạp SAU `style.css`): gán lại các biến màu cũ (`--cream`, `--gold`, `--ink`…, cả `--nt-*` của Chamber và `--rh-*`
  của Rehearsal) sang bảng màu mới — giấy ngà `#F3F2EE`, chữ than `#232323`, một màu vàng đồng `#A38037`; bản tối `#151513`. Font:
  **Noto Serif Display** (tiêu đề), **Noto Sans** (chữ giao diện, trục `wdth` cho nhãn hẹp), **Noto Serif** (thân truyện) — cả ba đủ dấu
  tiếng Việt. Mọi `font-family` cũ trong `style.css` đã đổi sang `var(--f-display|--f-serif|--f-sans)`; Playfair/Lora/Nunito đã bỏ.
- **`redesign.js`** (nạp ngay sau `app.js`): định nghĩa lại `renderHome` / `renderWorks` / `chonNgauNhien` / `toggleFloatingButtons`,
  và **bọc** `openFic`, `updateChapterNav`, `showPage`, `applyLang`, `saveReadingProgress` bằng `window.X = function(){ gốc(); thêm(); }`.
  Tên mới đều có tiền tố `rd`. Đừng khai báo trùng tên `let/const` với `app.js` (chung phạm vi toàn cục).
- **Màn chào podium/piano đã bỏ** (`welcome.js` và `score.js` không còn được nạp, đã xoá khỏi repo 12/2026; CSS cũ của chúng trong `style.css` và `redesign.css` cũng đã dọn 12/2026, `#intro` giờ là một div rỗng). **Mọi lối vào, kể cả link gốc, đi qua
  tấm rèm `dungRem()`** — rèm chính là cú chạm mở khoá nhạc. Trừ `?vao=1` và `#unsub=` như cũ. Rèm của trang không phải truyện chờ cờ `daDinhTuyen`.
- **Home**: phần đầu tối có khuông nhạc, đang đọc dở, Latest works, **Favorite Children = mọi truyện `featured`, hiện hết một lượt**, dải Opus,
  Most loved, khung Commission.
- **Works**: thẻ truyện kiểu AO3 (đủ thông tin) + dáng Ficbook (nhãn trái, vạch màu fandom); bấm fandom / cặp đôi trên thẻ là lọc. Ô lọc là
  danh sách tự dựng `rdChon()` — `<select>` gốc không theo nền tối. Bỏ giao diện "Score terminal" (kéo theo nút sửa tagline movement).
- **Trang đọc**: đầu trang mới (vụn bánh mì, thông tin, thẻ chọn movement), thẻ "Next movement" cuối chương, nút "Aa" cỡ chữ.
- **Profile**: thẻ đầu + 3 ô số + 3 tab (Continue reading / Bookmarks / Kudos given); form sửa hồ sơ cũ gập sau nút "Account settings".
  "Continue reading" và "Works read" đọc `localStorage['sk-history']` (máy người đọc, giống `sk-continue`), không theo tài khoản.
- **Chamber Radio** (`notes.js`, chỉ thay hàm `ve()`): mỗi note là một "đài" FM (tần số giả rải đều 88.1–105.9); nhóm "Programme notes"
  (có gắn fic) / "Off the record" (chưa gắn fic). Âm thanh, cue, nút admin giữ nguyên.
- Đầu trang: Home ẩn trên máy tính (logo về Home), "In rehearsal", menu More (Commissions, Request a fic), kính lúp, "Sign In" thành biểu tượng.
  Chân trang dựng lại bằng JS (`rdKhung()`), gọi lại mỗi lần đổi ngôn ngữ.
- **Bẫy đã gặp**: phần tử `<nav>` mới nhận nguyên kiểu của thanh điều hướng chính (`nav{…sticky…}` trong `style.css`) — vụn bánh mì, dải
  movement phải dùng `div role="navigation"`. Nút `<button>` cao hơn nội dung thì tự căn giữa dọc → thẻ bìa phải `display:flex;flex-direction:column`.

### Sửa sau lần lên web (31/10/2026)

- **Mốc kết thúc nhạc từng chương** (không migration — `chapters.music` là JSON): form Post / About có ô `.pw-m-end` ("End, seconds").
  `pwMusicRead()` chỉ ghi khoá `end` khi có và lớn hơn `start` (nhạc cũ không có khoá → phép so `JSON.stringify` "chương có khác nhạc
  chung không" vẫn khớp). Trình phát: `gioiHanDoan(audio, start, end)` trong `app.js` — tới `end` thì nhỏ dần, quay về `start`, to dần
  (lặp đoạn tới khi đổi chương); gọi ở cả `playMusic` (kể cả nhánh "cùng bài", vì hai chương cùng bài có thể khác đoạn) và `playMusicDirect`.
  Chỉ nguồn file (github/musopen/archive); YouTube vốn có `&end=`; SoundCloud nhúng thì không chặn cuối được. iOS bỏ qua `audio.volume`
  nên trên iPhone/iPad đoạn lặp nhảy thẳng, không nhỏ dần.
- **Khung thông tin ở đầu trang đọc** (`.rd-ibox`, dựng trong `rdDauDoc()`): theo cách đóng khung AO3 — Archive warning / Form / Fandom /
  Pairing / Tags / Language / Music / Stats (Published, Updated hoặc Completed, Words, Movements n/n hoặc n/?, Kudos, Comments, Bookmarks).
  Rating và Characters không có vì DB chưa có dữ liệu (rating đều `not_rated`). Fandom và cặp đôi bấm được → Works đã lọc.
- Nút phát của thanh nhạc: kích thước cố định, biểu tượng bằng mask SVG, bỏ `transition:all` cũ.

### Rà soát theo repo Impeccable (24/11/2026)

Đối chiếu web với bộ rule của `pbakaus/impeccable` rồi sửa phần lỗi thật; **cố ý giữ** số La Mã, kicker kiểu chương trình hòa nhạc, khuông nhạc, đĩa vinyl (chủ repo chốt).
- **Nền tối trung tính** (`#181818` trang, `#212121` thẻ, `#0F0F0F` dải tối/chân trang, chữ `#ECECEC`), không còn nâu/vàng; thay đồng loạt các màu nâu tối cũ trong `style.css`/`redesign.css`/`commissions.css`. Vàng chỉ là màu nhấn.
- **Đĩa vinyl Chamber** nổi hơn: rãnh sáng hơn nền, viền vàng, vệt sáng; nhãn đĩa có vòng viền.
- Chân trang Chamber ở nền sáng từng bị `#page-notes footer{background:var(--nt-bg)}` (style.css cũ) đổi sang nền kem trong khi chữ thiết kế cho nền đen → đã xoá rule đó.
- `button,input,select,textarea{font-family:inherit}`; `color-scheme`, `accent-color`, `caret-color`, `scrollbar-color` theo theme.
- `prefers-reduced-motion` phủ thêm đĩa quay, thanh sóng nhạc, hiệu ứng mở trang; vùng bấm tối thiểu 24px.
- Chữ chức năng < 11px nâng lên ≥ 11px (sed cả `style.css`, `commissions.css`).
- Dấu gạch dài (—) bỏ khỏi mọi chuỗi giao diện (i18n); còn lại chỉ là chữ "—" làm giá trị trống.
- **Icon nét liền thay ký tự**: sprite `ic-heart/bookmark/mail/moon/sun/pencil/chev-*/diamond/refresh` ở đầu `index.html`, helper `rdIco(ten)` ở `app.js`, class `.rd-ico` (`.on` = tô đặc). Kudos/Bookmark/Notify, nút đổi theme, mũi tên bình luận, nút lưu truyện đều dùng SVG. Dấu ✦ ✦ ✦ ngăn cảnh trong truyện giữ nguyên (ký tự trình bày, không phải icon).
- `commissions.html` dùng Noto như web chính, bảng màu theo cùng token (nền `#F3F2EE`, không còn kem `#FAF7F0`), bỏ blur nền; vẫn giữ mái hiên/ván gỗ.
- Tiêu đề Opus/Rehearsal đứng (không nghiêng), tối đa 88px; wordmark Home tối đa 96px. Profile: ba ô số thành một dòng thống kê.
- Chưa làm (để lại): `404.html`, ảnh chia sẻ `og:image`, trang Privacy/Terms, CI chạy test, tách `app.js`/`accounts.js`/`style.css` quá 1.000 dòng, dọn ~250 dòng CSS chết của màn chào/Score cũ.

---

## Nhạc YouTube (cập nhật 2026-11-28)

Trước đây nhánh YouTube chỉ là một `<iframe>` thô: không tạm dừng được (đổi `src` = nạp lại cả player, mỗi lần là một lượt phát mới), không seek, và **id video phải khai tay**
(form Post chỉ lưu link nên `music.id` luôn trống → `embed/undefined`, tức chọn YouTube ở form là hỏng). Chủ repo đã thử trên Edge/Chrome/Cốc Cốc ẩn danh
(`yt-test.html`): player ẩn 0×0 và 1×1 **không dính quảng cáo**, 200×200 thì dính — nên đổi nhánh này cho khớp bản thử.

- **`YtAudio`** (`app.js`): iframe ẩn 1×1, `opacity:0`, ngoài màn hình, dựng **đồng bộ ngay trong cú bấm** (`autoplay=1`, như nhánh cũ — iOS cần thế),
  rồi gắn `YT.Player` vào chính iframe đó khi IFrame API tải xong (`napYtApi()`, tải lười khi lần đầu cần YouTube). Có giao diện giống `<audio>`:
  `currentTime / duration / volume / paused / play() / pause()` + sự kiện `loadedmetadata / timeupdate / play / pause / ended / error`. Nhờ vậy
  `gioiHanDoan()` (lặp đoạn [start,end], nhỏ dần/to dần), thanh nhạc và **phòng nghe Chamber** (`notes.js`) dùng nó y như `<audio>`.
- Tạm dừng / phát lại qua `pauseVideo()` / `playVideo()` — **không nạp lại iframe**. Hết bài thì quay về `start` và phát tiếp (lặp), cùng bài ở chương sau
  chỉ seek tới `start` mới (không dựng lại, nhạc liền cả buổi đọc). `ytAm` là player đang phát; `amHienTai()` trả `<audio>` hoặc `ytAm`.
- **Id video tách từ link lúc phát** (`ytIdTuUrl`: youtu.be, watch?v=, embed/, shorts/, music.youtube.com, hoặc id trần 11 ký tự), nên DB chỉ cần
  `chapters.music = {"source":"youtube","url":"https://youtu.be/…","start":…,"end":…,"name":…}`. Truyện cũ khai `id` mà không có `url` vẫn chạy
  (`khoaNhac()` dùng `yt:<id>` làm khoá "cùng bài" — trước đó `url` undefined làm hai video khác nhau bị coi là một).
- **Form Post / About**: dán link YouTube vào ô nhạc → ô nguồn tự chuyển sang YouTube (`laLinkYt`), và `pwMusicRead()` ghi `source:'youtube'` dù ô chọn đang để gì.
- **Notes desk**: nguồn suy từ link (`doiNguon`), link YouTube phải là **link một video** (không phải kênh/danh sách). Cần migration 31 (đã chạy 28/11/2026).
  Chamber phát YouTube bằng `YtAudio` dựng sẵn ở trạng thái chưa phát (`autoplay=0`); có thanh thời gian + cue như mp3.
- Lỗi (chặn nhúng 101/150, video không còn 100, API không tải được, không tách được id) → thanh nhạc hiện `yt_err` và nút Play; chương đó nên **đổi nguồn về GitHub Releases**.
  Trình duyệt chặn tự phát → thanh nhạc về trạng thái tạm dừng, bấm Play (một cú bấm thật) là phát.
- **Rủi ro cần biết:** điều khoản API của YouTube yêu cầu player nhúng ≥ 200×200 và không được ẩn. Ẩn player đi ngược điều khoản đó; video có thể bị chặn nhúng bất cứ lúc nào.
  Quảng cáo phụ thuộc video / vùng / tài khoản người nghe nên kết quả test không đảm bảo mãi.
- Chưa kiểm với YouTube thật trong môi trường dev (không tải được player); đã kiểm toàn bộ logic với IFrame API giả lập (tạm dừng, phát lại, lặp đoạn, hết bài, chặn nhúng,
  chặn tự phát, cùng bài khác mốc, Chamber). `yt-test.html` (trang thử nội bộ, không link từ đâu) đã xoá khỏi repo 12/2026; xem lại trong lịch sử git nếu cần.

---

## Gợi ý nhạc từ Releases trong các ô link nhạc (cập nhật 2026-12-24)

`assets/js/track-picker.js` (script cổ điển, nạp sau `notes-admin.js`; CSS `.tp-*` trong `style.css`, chữ `tp_*`). Bấm vào ô link nhạc ở form Post
(chung + từng chương), About hoặc Notes desk (`.pw-m-url`, `#nta-url`) là hiện danh sách file nhạc trong GitHub Releases, **mới tải lên xếp trước**, gõ để lọc.

- Lấy từ `api.github.com/repos/ShostaKid/ShostaKid.github.io/releases` (công khai, có CORS, không cần khoá, 60 lượt/giờ/IP), giữ 60 giây. Lọc theo đuôi file nên
  release ảnh (`Image`) không lẫn vào. Không tải được thì báo và vẫn dán link như cũ.
- Tên gợi ý: đã dùng ở truyện nào thì lấy lại tên cũ (`fetchTrackChoices`), chưa thì `docTen()` dọn từ tên file (đuôi `_0_896` = đoạn cắt tính bằng giây → độ dài).
- Chọn bản mới thay bản đang có link thì **thay tên và xoá Start/End** (thuộc về bản cũ); ô chưa có link thì tên tự gõ được giữ.
- Ô link là `type="text"` (bàn phím `url` trên điện thoại khó gõ dấu cách). Chữ đang tìm dở mà rời ô thì **trả lại link cũ**, không để lọt vào `chapters.music`.
- Nghe sự kiện ở `document` vì ô nhạc của chương được chép bằng `innerHTML` lúc chạy.

---

## Lấy fic từ repo viết vào form Post (cập nhật 2026-12-24)

Nút **"Lấy từ repo"** ở đầu form Post (cả fic) và ở từng khối chương (một file). Chỉ **điền ô**, không tự lưu; không có migration.

- **Edge Function `writing-repo`** (`supabase/functions/writing-repo/`) là cầu nối chỉ đọc tới repo viết (private). Khoá GitHub ở secret
  `WRITING_REPO_TOKEN` (fine-grained, một repo, Contents: Read-only) — hết hạn thì tạo lại và thay secret, không phải deploy lại.
- **Tên repo viết và tên nhánh KHÔNG được commit** (repo web công khai): chúng nằm trong `config.ts`, đã gitignore, mẫu là `config.example.ts`.
  Muốn deploy lại thì lấy `config.ts` đang chạy bằng `get_edge_function` trước. Đổi nhánh request cũng là sửa file đó rồi deploy.
- Deploy với **`verify_jwt = false`** vì project ký JWT bằng ES256; hàm tự kiểm bằng cách gọi `is_admin()` với token của người gọi. Đừng bỏ bước đó.
  Hàm chỉ trả file `.txt` trong các thư mục khai ở `ROOTS`.
- **`assets/js/writing-repo.js`** được `accounts.js` import với `?v=` riêng: sửa nó thì tăng số trong câu `import` **và** số của `accounts.js` ở `index.html`.
  - Mỗi thư mục là một fic; số chương lấy từ mảnh tên file đầu tiên khác nhau giữa các file (`SQ9-III_…`, `ch2_…`, `…_2_…`).
  - Dòng đậm căn giữa ở đầu file thành tên truyện / tên chương và **bị bỏ khỏi bài**; dòng nhịp in nghiêng giữ lại (đúng thói quen của các truyện đã đăng).
  - Hai nhánh có cùng fic giống hệt (so sha) thì hiện một lần; khác nội dung thì hiện cả hai kèm nhãn nhánh.
- **Truyện đã lưu thì không cho đổ cả fic**: thay hết khối chương là mất `chId`, lúc Lưu sẽ xoá các chương đã đăng. Chỉ lấy lại từng chương.
- Nguồn của chương (`dataset.repo`) chỉ nhớ trong lúc form còn mở; mở lại để sửa thì nút ở chương hiện bảng chọn file.
