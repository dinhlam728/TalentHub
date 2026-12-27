# TalentHub - Progress and handoff

## Trạng thái hiện tại (2026-12-27)

Đã duyệt [lộ trình v0.2.0 đến v1.0.0](ROADMAP.md). Hiện đang ôn tập SBA301 trên mã nguồn sau refactor. Khi tiếp tục phát triển, bắt đầu với **v0.2.0 F01 — Clone Job** ở bước phân tích nghiệp vụ và đề xuất API. Các tính năng trong lộ trình vẫn ở giai đoạn kế hoạch.

Đã chốt cả ba giai đoạn refactor trên `main` tại `39883a1` sau [PR #24](https://github.com/dinhlam728/TalentHub/pull/24). Các commit triển khai gồm tổ chức package backend (`a0f84f4`), chia module frontend (`1a6233e`) và tách router, layout, providers, route guards (`9ff24ec`). Nội dung của `origin/main` và `origin/dev` khớp tại thời điểm kiểm tra.

Hai [check CI của PR #24](https://github.com/dinhlam728/TalentHub/actions/runs/51825748741) đều đạt. Đợt review trước merge đạt **53/53 test backend**, lint, build, **15/15 Vitest**, **8/8 Playwright** dùng API giả lập và **9/9 nhóm tích hợp** trên Chrome với Spring Boot và MySQL thật. Kiểm tra bổ sung xử lý phiên bị từ chối cũng đạt.

TalentHub **v0.1.1** đã phát hành và chốt trên `main` tại `f37071a` (annotated tag `v0.1.1`, `cfae9ef`), đồng bộ nội dung 100% với `dev` tại `e82bfb8` sau PR #21 (`feature/v0.1-review-fixes → dev`) và PR #22 (`dev → main`). Bản phát hành bao gồm toàn bộ 4 module backend + migration V1–V4, đầy đủ màn hình Guest/Candidate/Recruiter, 14 hạng mục khắc phục sau review (`R01–R11c`), 4 sửa đổi rà soát độc lập (`F01–F04`) và CI tích hợp đủ Maven, ESLint, Vitest, Vite build và Playwright Chromium. Xem chi tiết tại [V0.1_REVIEW_REPORT.md](V0.1_REVIEW_REPORT.md).

Kết quả kiểm chứng mốc `v0.1.1`: **53/53 test backend** (JDK 25.0.1, MySQL 8.0), **15/15 Vitest**, **4/4 Playwright**, `eslint`, `tsc -b && vite build` (entry JS **398,10 kB** / gzip **128,15 kB**, không cảnh báo > 500 kB), và CI PR #21 đạt xanh trước khi merge. Tag `v0.1.0` (`d4a750c`) được giữ nguyên làm mốc phát hành đầu tiên.

| Hạng mục | Trạng thái |
|---|---|
| Backend | Maven 3.10.2, JDK 25.0.1 và Spring Boot 4.2.0 chạy được. Shell mặc định vẫn trỏ JDK 21 nên phiên kiểm tra đặt `JAVA_HOME` và `PATH` riêng. |
| Frontend | React 19.3.1, TypeScript 6.0.3 và Vite 8.4.4. Sau refactor, bundle đầu vào đo được `397,38 kB` (`127,90 kB` gzip). CI dùng Node.js 22 và chạy 15 test Vitest, 8 test Playwright. |
| MySQL và môi trường | MySQL 8.0.45, mặc định `localhost:3306/talenthub`. Spring đọc `backend/.env` khi chạy trong `backend/`. Kết nối bằng JDBC và `SELECT 1` thành công. |
| Git và ignore | `origin/main` (`39883a1`, PR #24) và `origin/dev` (`0530377`, PR #23) cùng nội dung tại mốc refactor. Tag `v0.1.0` trỏ `d4a750c`, tag `v0.1.1` trỏ `f37071a`. `backend/.env` được ignore. |
| Theo dõi mã nguồn | `backend/` và `frontend/` đều có trên GitHub, gồm Maven Wrapper, npm lockfile và `backend/.env.example`. Các thư mục build và `node_modules/` được ignore. |
| Tài liệu | README tiếng Anh đã lên `main`. Đã lưu [ERD](ERD.md), [API contract](API_CONTRACT.md) và 4 tài liệu schema vật lý trong `docs/`. |
| ERD, schema, API | ERD logic, API contract v0.1 và schema vật lý của [users](USERS_SCHEMA.md), [jobs](JOBS_SCHEMA.md), [candidate profile](CANDIDATE_PROFILE_SCHEMA.md), [application management](APPLICATION_MANAGEMENT_SCHEMA.md) đã duyệt và kiểm chứng migration V1–V4 trên MySQL tạm. |
| Authentication | Backend và Frontend hoàn tất (đã vào `dev` và `main`). `GET /me` dùng chung Axios interceptor cho `Bearer` và tự xóa phiên khi `401`. |
| Job Management | Backend và frontend đã vào `main`. Recruiter tạo, sửa, đăng và đóng tin. Guest tìm kiếm, lọc, phân trang và xem tin công khai. |
| Candidate Profile | Backend và frontend đã vào `main`. Candidate quản lý hồ sơ, link CV và kỹ năng tại `/candidate/profile`. |
| Application Management | Backend và frontend đã vào `main`. Candidate nộp, theo dõi và rút đơn. Recruiter lọc, đọc snapshot và lịch sử, rồi chuyển trạng thái theo quyền sở hữu. |

## Việc tiếp theo

Ưu tiên ôn tập và phát triển đến v0.3.0 để cân đối thời gian cho WareMap và TicketFlow. Dùng [ROADMAP.md](ROADMAP.md) cho các phiên bản sau v0.1 thay cho dự kiến cũ ở cuối [PROJECT_SCOPE.md](PROJECT_SCOPE.md).

- [x] Tách bundle theo trang (`R10`) và kiểm tra phục hồi khi tải trang lỗi (`F03`). Chưa đo thời gian tải trên mạng di động giả lập.
- [x] Sửa `R01–R11c` và `F01–F04`, tích hợp Vitest + Playwright vào CI, merge PR #21 (`dev`) và PR #22 (`main`), gắn và push annotated tag `v0.1.1`.
- [x] Giai đoạn 1 — Tổ chức lại package backend theo module và phân lớp, kiểm tra 21 endpoint và chạy lại bộ test backend.
- [x] Giai đoạn 2 — Chia bốn module frontend theo trách nhiệm và kiểm tra lại lint, build, Vitest, Playwright.
- [x] Giai đoạn 3 — Tách router, layout, providers và route guards. Bổ sung bốn test Playwright về điều hướng và phiên đăng nhập.
- [x] Review ba giai đoạn và kiểm tra tích hợp bản build frontend với backend thật trên MySQL tạm.
- [x] Merge [PR #23](https://github.com/dinhlam728/TalentHub/pull/23) vào `dev` và [PR #24](https://github.com/dinhlam728/TalentHub/pull/24) vào `main`. Xác nhận cả hai check CI của PR #24 đạt và nội dung hai nhánh đồng nhất.
- [ ] Ôn tập tổng hợp kiến thức SBA301 & kiến trúc TalentHub v0.1.1 (JWT/RBAC, JPA Specification, `@MapsId`/`@ManyToMany`, Pessimistic Lock + `UNIQUE`, TanStack Query + Zustand + RHF/Zod, code-splitting & Playwright).
- [x] Duyệt và lưu kế hoạch phát triển đến v1.0.0, gồm ghi chú nội bộ tại v0.2.0 F03.
- [ ] Khi quay lại phát triển, trình phương án Clone Job để duyệt. Xác định trạng thái tin nguồn, quyền sở hữu, trường được sao chép, trường đặt lại và kiểm thử đợt tuyển mới.
- [ ] Bảo trì tùy chọn gồm sửa ví dụ PowerShell 5.1 tạo `JWT_SECRET` trong `docs/API_CONTRACT.md` và xem xét dọn các nhánh `feature/*` cũ đã merge.

## Quyết định và ràng buộc

- Monorepo gồm `backend/`, `frontend/`, `docs/`. Chỉ tách nhánh cho tính năng hoặc kiểm thử trước khi gộp vào `main`. Tên nhánh mô tả công việc, theo dạng `feature/<tính-năng>` hoặc `test/<nội-dung>`. Dùng Conventional Commits. Developer kiểm soát commit và push.
- Giữ TypeScript theo scaffold hiện có. Backend dùng cổng 8080, Vite dùng cổng 5173. Kết nối MySQL dùng `DB_URL` (có mặc định), `DB_USERNAME` và `DB_PASSWORD`.
- Giữ `ddl-auto: none`. `contextLoads` hiện kiểm tra Spring context với MySQL thật ở môi trường local, cần MySQL để chạy `verify`.
- Backend dùng `com.talenthub.modules` cho `auth`, `job`, `profile` và `application`. Mỗi module chia `controller`, `dto`, `entity`, `repository` và `service`. JWT nằm trong `auth.security`, bộ lọc JPA trong `job.specification`. Cấu hình toàn ứng dụng ở `config`, mã dùng chung ở `common`. Frontend dùng `src/app/`, `src/modules/` và `src/shared/`.

## Session log
### 2026-12-27 - Duyệt lộ trình sau v0.1.1

- Tạo `docs/ROADMAP.md` và cập nhật `docs/PROGRESS.md`. Ưu tiên quản lý tuyển dụng và CV, sau đó đến phỏng vấn, offer, báo cáo và hoàn thiện ATS cho một doanh nghiệp. Đánh giá lại multi-company và AI sau v1.0.0.
- Kiến thức ôn trước khi làm Clone Job gồm vòng đời entity, quyền sở hữu và ràng buộc duy nhất theo cặp ứng viên–đợt tuyển. Cần duyệt trạng thái tin nguồn được phép sao chép khi thiết kế F01.
- Phạm vi phiên này là tài liệu. Chưa triển khai tính năng hay chạy build và test ứng dụng.

### 2026-12-26 - Chốt ba giai đoạn refactor trên main

- Xác nhận PR #24 đã merge vào `main` tại `39883a1`. So cây Git của `origin/main` với `origin/dev` tại `0530377` và thấy khớp. `main` local đã đồng bộ tại commit merge.
- Xác minh hai job `Backend tests` và `Frontend lint and build` của PR #24 đều thành công. Phiên chốt dựa trên kết quả GitHub Actions và đợt kiểm thử tích hợp đã ghi bên dưới. Cập nhật `docs/PROGRESS.md`.
- Ôn tập cách đối chiếu nội dung hai nhánh dù SHA commit khác nhau và cách xác định kết quả CI theo từng PR. Bước tiếp theo là ôn tập SBA301 trên mã nguồn sau refactor.

### 2026-12-26 - Review ba giai đoạn và kiểm thử tích hợp

- Chỉ cập nhật `docs/PROGRESS.md`. Đối chiếu cả file chưa được Git theo dõi với `e82bfb8`. Backend giữ 21 chữ ký endpoint và cấu trúc 26 Java record sau khi quy đổi tên DTO. Đã rà soát phân quyền, truy vấn JPQL, giao dịch và kiểm tra offset qua `PageRequests`. Frontend giữ 16 đường dẫn và 10 component tải động trong router. Đã đối chiếu nội dung modules, shared, thứ tự providers, menu và route guards. Không phát hiện lỗi chặn trong phạm vi review.
- Trong `backend/`, chạy `.\mvnw.cmd -o -B -ntp clean verify` bằng JDK 25.0.1 với MySQL 8.0 tạm. Flyway V1–V4 thành công, 53/53 test đạt, không bỏ qua. Trong `frontend/`, `npm.cmd run lint`, `npm.cmd test` (15/15) và `npm.cmd run test:browser` (build và 8/8 Playwright với API giả lập) đều đạt. JS đầu vào 397,38 kB, gzip 127,90 kB.
- Chạy script Playwright tạm trên Chrome với Vite preview trỏ tới JAR vừa build và MySQL tạm. Đạt 9/9 nhóm, gọi đủ 21 endpoint, không ghi nhận lỗi JavaScript trên trang. Dùng giao diện cho luồng chính và gọi API qua trình duyệt để kiểm tra thêm các phản hồi lỗi. Đã kiểm tra đăng ký, đăng nhập, phân quyền, tạo và sửa nháp, đăng tin, tìm kiếm, hồ sơ, kỹ năng, link CV, snapshot, danh sách, bộ lọc, chuyển trạng thái và rút đơn.
- Đối chiếu ba đợt của lần chạy đầy đủ trong MySQL. Mỗi đợt có một đơn, lần lượt kết thúc ở `WITHDRAWN`, `REJECTED`, `HIRED`. Đủ 9 sự kiện đúng thứ tự và vai trò. Nộp lại sau rút hoặc từ chối trả 409, nộp đợt mới trả 201. Tin đóng ẩn khỏi trang công khai, vẫn xử lý được đơn cũ. Đơn người khác trả 404. Cả năm danh sách trả 400 khi offset vượt giới hạn. Kiểm tra bổ sung xác nhận `/me` trả 401 thì frontend xóa phiên và về `/login`.
- Đã dừng JAR, preview và container tạm. Kịch bản tích hợp thật chưa lưu vào repo hoặc CI. Điểm bảo trì có sẵn là `CandidateProfile.toResponse()` và `ApplicationService` cùng phụ thuộc `ProfileResponse`. Khi đổi API hồ sơ cần kiểm tra lại snapshot. Chưa thay đổi cách ánh xạ dữ liệu trong đợt review này.
- Ôn tập sự khác nhau giữa route guard và quyền truy cập phía server, cách kiểm tra snapshot độc lập với hồ sơ hiện tại và cách đối chiếu lịch sử sau giao dịch. Tiếp theo là developer duyệt diff và quyết định tạo PR.

### 2026-12-26 - Giai đoạn 3, tách cấu trúc ứng dụng React

- Trong `frontend/src/app/`, `App.tsx` gọi `useCurrentAccount` một lần và xử lý trạng thái chờ, lỗi và thử lại. `layouts/AppLayout.tsx` hiển thị khung trang và menu. `router/AppRouter.tsx` giữ 16 đường dẫn (kể cả `*`), 10 import động và `PageBoundary` theo pathname. Đã đối chiếu danh sách đường dẫn và import động với bản trước khi tách.
- `guards/RouteGuards.tsx` dùng `RequireGuest` cho đăng nhập, đăng ký và `RequireRole` cho hai nhóm vai trò. Tách trang chủ Candidate vào `pages/CandidateHomePage.tsx`. `providers/AppProviders.tsx` bọc TanStack Query và BrowserRouter. `frontend/src/main.tsx` vẫn cấu hình Axios trước khi render. Giữ nguyên CSS, API và quy tắc nghiệp vụ.
- Thêm `frontend/tests/routing.browser.ts`. Bốn test đều đạt trước và sau khi tách, bao phủ khách, sai vai trò, chuyển hướng khi đã đăng nhập, đăng xuất và thử lại sau lỗi `/me`. Lần chạy trước refactor cần dừng Vite preview sau khi các test kết thúc. Lần chạy đầy đủ sau refactor tự đóng preview bình thường.
- Trong `frontend/`, `npm.cmd run lint` đạt, `npm.cmd test` đạt 15/15 Vitest, `npm.cmd run build` thành công (JS đầu vào 397,38 kB, gzip 127,90 kB), `.\node_modules\.bin\playwright.cmd test` đạt 8/8 trên Chrome. Playwright dùng API giả lập. Chưa chạy lại toàn luồng với backend thật trong giai đoạn này.
- Ôn tập thứ tự provider, cách `Outlet` hiển thị route con sau khi kiểm tra vai trò và cách `key={pathname}` đặt lại trạng thái lỗi khi đổi trang. Bước tiếp theo là review cả ba giai đoạn và kiểm tra tích hợp.

### 2026-12-26 - Giai đoạn 2, refactor cấu trúc frontend

- Trong `frontend/src/modules/{auth,jobs,profile,applications}/`, tách `api`, `hooks`, `pages`, `components`, `schemas`, `types`, `constants` và `utils` theo nhu cầu từng module. Store phiên và test nằm cùng nhau trong `auth/stores/`. Tách `ProfileForm.tsx` và `SkillPicker.tsx` khỏi `CandidateProfilePage.tsx`.
- Chuyển các hàm ngày giờ sang `frontend/src/shared/utils/dateTime.ts` để Jobs và Applications dùng chung. Cập nhật import trong `src/app/App.tsx` và `src/main.tsx`. Giữ nguyên route, JSX, CSS, quy tắc validation, payload API và query key. Không thay đổi backend trong giai đoạn này.
- Trong `frontend/`, `npm.cmd test` đạt 15/15 Vitest. `npm.cmd run test:browser` chạy thành công `npm run build` (TypeScript và Vite, JS đầu vào 397,20 kB, gzip 127,97 kB) và 4/4 Playwright trên Chrome. `npm.cmd run lint` đạt khi chạy riêng. Lần đầu ESLint gặp `ENOENT` khi Playwright đang tạo lại `test-results/`, nên chạy hai lệnh này lần lượt.
- Kiểm tra bổ sung bằng Playwright trên bản build tại `/candidate/profile` đạt các bước tải hồ sơ, chọn thêm kỹ năng, chặn link CV HTTP, lưu link HTTPS và tải lại. Đây là kiểm tra thủ công bằng script tạm. Các kiểm tra trình duyệt dùng API giả lập, chưa chạy lại toàn luồng với backend thật.
- Ôn tập cách tách schema Zod và kiểu dữ liệu khỏi form, phân biệt hook truy vấn với hàm gọi API và giữ lazy import khi chuyển file. Tiếp theo là review thay đổi trên `dev`.

### 2026-12-26 - Giai đoạn 1, refactor package backend

- Chuyển từ `main` sang `dev` sau khi đối chiếu hai commit có cùng nội dung. Giữ các chỉnh sửa tài liệu v0.1.1 có sẵn khi chuyển nhánh.
- Trong `backend/src/main/java/com/talenthub/`, chuyển bốn tính năng vào `modules/`, tách DTO request, response và projection. Chuyển `SecurityConfig` vào `config/`, `ApiError` và `PageResponse` vào `common/dto/`. Tách `PublicJobController` và `RecruiterJobController`, dùng chung `common/validation/PageRequests` để kiểm tra giới hạn offset cho các danh sách.
- Cập nhật tên class trong các truy vấn JPQL của `JobApplicationRepository` và chuyển package test theo module trong `backend/src/test/java/com/talenthub/`. Đối chiếu trước và sau cho thấy 21 endpoint khớp phương thức, đường dẫn và tham số. Cả 26 record giữ nguyên trường và annotation trên trường. API contract, cấu hình phân quyền, quy tắc nghiệp vụ và migration V1–V4 được giữ nguyên.
- Chạy `./mvnw.cmd -o -B -ntp clean verify` trong `backend/` với JDK 25.0.1 và MySQL 8.0 tạm. Flyway áp dụng đủ 4 migration. Maven build thành công, 53 test đạt, 0 lỗi, 0 bỏ qua. Đã dừng và dọn container tạm. Phạm vi kiểm thử lần này là backend.
- Ôn tập cách Spring quét các package dưới `com.talenthub`, phạm vi truy cập Java khi tách DTO và tên lớp đầy đủ trong JPQL `select new`. Bước tiếp theo là review diff giai đoạn 1 trước khi tổ chức lại frontend.

### 2026-12-19 - Phát hành TalentHub v0.1.1 (merge dev/main và tag v0.1.1)

- PR #21 (`feature/v0.1-review-fixes` → `dev`) đã pass toàn bộ check CI (gồm Maven 53 tests, ESLint, Vitest 15 tests, Vite build và Playwright Chromium 4 tests) và merge vào `dev` tại `e82bfb8`.
- PR #22 (`dev` → `main`) đã merge vào `main` tại `f37071a`. Đối chiếu `git diff origin/dev origin/main` rỗng (hai nhánh khớp nội dung 100%).
- Đã đồng bộ `main` và `dev` local khớp `origin`, tạo và push annotated tag `v0.1.1` (`TalentHub v0.1.1`, tag object `cfae9ef` trỏ `f37071a`). Tag `v0.1.0` (`d4a750c`) giữ nguyên.
- Cập nhật `docs/PROGRESS.md` và `docs/V0.1_REVIEW_REPORT.md` để ghi nhận trạng thái chốt `v0.1.1` cho Codex và phiên sau (chỉ thay đổi tài liệu, chưa commit vì `main`/`dev` bật bảo vệ nhánh và đang tạm chốt ở `v0.1.1`).
- Quyết định tiếp theo: tạm dừng mở rộng tính năng ở mốc `v0.1.1`, chuyển sang ôn tập tổng hợp SBA301 trước khi ưu tiên thời gian cho WareMap và TicketFlow.
- Ôn tập: vai trò của `git fetch`, `git pull --ff-only`, annotated tag (`git tag -a`) so với lightweight tag, và lý do phải đẩy tag tường minh (`git push origin v0.1.1`).

### 2026-12-19 - Sửa F01–F04 sau rà soát độc lập

- `frontend/src/modules/jobs/RecruiterJobDetailPage.tsx` giữ cảnh báo lưu thất bại khi `409 INVALID_JOB_STATE` khiến form nháp bị gỡ. Lỗi validation thông thường vẫn do form xử lý. Khóa các trường và nút lưu khi đang lưu hoặc đăng tin, chặn đăng trong lúc lưu và xóa lỗi đăng cũ khi bắt đầu sửa.
- `frontend/src/app/App.tsx` và `PageBoundary.tsx` giữ thanh điều hướng, hiển thị nút tải lại khi trang lỗi và đặt lại trạng thái lỗi khi đổi đường dẫn. `App.css` cho phép tiêu đề tin trong phần phụ xuống dòng ở màn hình nhỏ.
- Bổ sung `@playwright/test` trong `frontend/package.json` và lockfile, `frontend/playwright.config.ts` (dùng Chromium cố định khi `CI=true`, giữ Chrome cài sẵn ở local, bật `forbidOnly` trên CI), `frontend/tests/review-fixes.browser.ts` và bỏ qua `test-results/` trong `frontend/.gitignore`. Đã tích hợp hai bước `npx playwright install --with-deps chromium` và `npx playwright test` vào job `frontend` trong `.github/workflows/ci.yml`.
- Backend chạy `./mvnw.cmd -o -B -ntp clean verify` với JDK 25, MySQL 8.0 tạm, Flyway V1–V4. Đạt 53/53, không lỗi hoặc bỏ qua. Không sửa backend, schema hay API.
- Frontend chạy lại `npm.cmd run lint`, `npm.cmd test` (15/15) và `npm.cmd run test:browser` (build đạt `398,10 kB` / `128,15 kB` gzip, 4/4 Playwright pass). Đã kiểm tra xung đột lưu, phản hồi đăng chậm, tải lại sau lỗi 404 của chunk và tiêu đề 100 ký tự liền ở 360 px.
- Chạy riêng kịch bản E2E tạm bằng Playwright với Chrome headless, Vite preview, JAR vừa build và MySQL 8.0 mới. Đạt 7/7 nhóm gồm quản lý tin, tìm kiếm và phân trang, tài khoản và hồ sơ, snapshot và rút đơn, lọc và xử lý đơn, quyền sở hữu và đổi phiên, xung đột lưu thật và kiểm tra 360 px. Không có ngoại lệ JavaScript chưa xử lý. SQL xác nhận 4 đơn, 9 sự kiện, không trùng cặp ứng viên–tin hoặc sai người thực hiện. Kịch bản toàn luồng này không nằm trong bộ 4 test giả lập.
- Ôn tập cách chọn component giữ thông báo khi form bị gỡ, dùng `fieldset disabled` để tránh chỉnh sửa khi đang gửi, phân biệt trạng thái chờ của `Suspense` với lỗi render do Error Boundary xử lý, và tách browser channel giữa CI (`chromium`) với local (`chrome`).
- Đã commit và push nhánh `feature/v0.1-review-fixes` (chưa merge, giữ nguyên tag `v0.1.0`). Tiếp theo là mở PR vào `dev` và theo dõi các check CI.

### 2026-12-19 - Khắc phục toàn bộ hạng mục review v0.1.0 (R01–R11c)

- Tách nhánh `feature/v0.1-review-fixes` từ tag `v0.1.0` (`d4a750c`, giữ nguyên tag và chưa commit/push).
- **Backend (`R06, R08a, R09, R11b`)**:
  - `ApplicationController.SubmitRequest`: chuẩn hóa `cvUrl` bằng `strip()` (chuỗi trắng thành `null` để `@NotBlank` trả `400 VALIDATION_ERROR`).
  - `ErrorCode` & `GlobalExceptionHandler`: thêm `UNSUPPORTED_MEDIA_TYPE` (`415`) cho `HttpMediaTypeNotSupportedException`.
  - `Skill`: bổ sung `equals`/`hashCode` an toàn với Hibernate proxy (`Hibernate.getClass` + `id != null`).
  - `JobApplicationRepository`, `ApplicationWithJobTitle`, `ApplicationService`, `ApplicationController` và `docs/API_CONTRACT.md`: bổ sung `jobTitle` cho `GET /me/applications/{id}` và `GET /recruiter/applications/{id}` qua `JOIN Job` trong cùng truy vấn (không phát sinh truy vấn phụ, vẫn đọc được sau khi tin đóng).
  - Thêm 8 test hồi quy biên ở `ApplicationSubmissionTests`, `ApplicationReadTests`, `TalenthubApplicationTests`, `RecruiterProvisioningTests`, `ApplicationTransitionTests`, `JobManagementTests`, `CandidateProfileTests` (gồm trim `cvUrl`, `415`, `RecruiterProvisioning`, forged JWT role claim, cạnh tranh `HIRED` vs `REJECTED`, `SCREENING` vs `REJECTED`, `close`+`close`, `edit`+`publish`, và `/skills?page=2147483647`). Lưu ý: `SCREENING` + `REJECTED` đồng thời trên `APPLIED` khi khóa hàng tuần tự hóa `SCREENING` trước sẽ cho hai mã `200` hợp lệ (`APPLIED→SCREENING→REJECTED`), nên test kiểm tra cả hai nhánh hợp lệ này và thêm test `HIRED` vs `REJECTED` từ `INTERVIEW` cho kết quả chắc chắn `200`/`409` với đúng 1 sự kiện mới.
- **Frontend (`R01–R05, R07, R08b, R10, R11a–R11c`)**:
  - `useRecruiterJobs.ts`: đưa session `revision` vào `recruiterJobKeys`, đặt `retry: false` cho list, chặn ghi cache từ mutation cũ sau khi đổi phiên (`cancelQueries` + kiểm tra `revision`), và invalidate khi gặp `INVALID_JOB_STATE`/`JOB_NOT_FOUND`.
  - `shared/api/client.ts`: không gắn `Authorization: Bearer` cho `GET /jobs` và `GET /jobs/{jobId}` (vẫn gắn cho `POST /jobs/{jobId}/applications`, `/me*`, `/skills`, `/recruiter/*`).
  - `shared/pagination/pageParam.ts` & `usePublicJobs.ts`: kẹp `page * size > 2_147_483_647` hoặc chuỗi sai về `0` dùng chung cho Public Jobs, Recruiter Jobs, Applications, Skills; tắt retry ở `usePublicJobs`.
  - `RecruiterJobDetailPage.tsx` & `RecruiterJobsPage.tsx`: tách component trong có `key={jobId}`, ẩn `View applications` ở tin `DRAFT`, xóa `publishFieldErrors` khi nháp chuyển sang dirty, và khóa modal đóng tin lúc đang gửi request.
  - `PublicJobsPage.tsx`, `PublicJobDetailPage.tsx`, `App.css`: đồng bộ `q`/`location` khi đổi dropdown lọc/sort (`R05`), giữ query lọc/trang khi quay lại từ chi tiết (`R11a`), thêm `overflow-wrap: anywhere` chống tràn ngang màn hình nhỏ (`R07`).
  - `ApplicationDetail`, `CandidateApplicationDetailPage.tsx`, `RecruiterApplicationDetailPage.tsx`: hiển thị `jobTitle` từ API chi tiết (`R11b`).
  - Tách `shared/validation/isValidWebUrl.ts` không phụ thuộc `zod`, dùng `React.lazy` + `<Suspense>` trong `App.tsx` và `PublicJobDetailPage.tsx` (`R10`), xóa 5 asset scaffold chưa dùng (`R11c`).
  - Cài `vitest@5.1.2`, thêm 4 file test (`client.test.ts`, `webUrl.test.ts`, `pageParam.test.ts`, `session.test.ts`) và bổ sung bước `npm test` vào `.github/workflows/ci.yml` (`R08b`).
- **Kiểm chứng thực tế**:
  - Backend: `./mvnw.cmd -o -B -ntp verify` (JDK 25.0.1, MySQL 8.0.45 tạm) — **53/53 tests pass, 0 failures, 0 errors, 0 skipped**, build JAR thành công.
  - Frontend: `npm.cmd run lint` (pass), `npm.cmd test` (**4/4 files, 15/15 tests pass**), `npm.cmd run build` (Node.js 22.13.0, pass). Entry JS: **590,60 kB → 397,66 kB** minified (**-32,7%**), **181,81 kB → 128,03 kB** gzip (**-29,6%**); `schemas-*.js` (127,07 kB / 38,25 kB gzip) không tải ở `/jobs`.
  - Trình duyệt (Vite preview bản build `127.0.0.1:4173` + backend JAR `127.0.0.1:8080` + MySQL 8.0 tạm): **7/7 nhóm kiểm thử pass, 0 console error**, gồm kiểm tra chỉ tải 1 JS chunk trên `/jobs`, kẹp `?page=214748365`, lọc kết hợp keyword+dropdown, giữ filter/page khi quay lại, 360 px không tràn ngang, nộp CV có khoảng trắng đầu/cuối (đối chiếu DB xác nhận đã trim), ẩn `View applications` trên `DRAFT`, reset lỗi khi đổi `jobId`, modal đóng tin, và hiển thị `jobTitle` trên cả hai trang chi tiết đơn. Đã dừng tiến trình tạm và xóa container + volume MySQL tạm.
- **Lưu ý / hạn chế**: Chưa đo hiệu năng tải trên mạng di động giả lập; kiểm tra 360 px dùng `boundingBox()` + ảnh chụp vì sandbox trình duyệt tắt `page.evaluate`. Ghi nhận thêm ngoài phạm vi: ví dụ PowerShell tạo `JWT_SECRET` ở `docs/API_CONTRACT.md` dòng 62 (`[RandomNumberGenerator]::GetBytes(32)`) chỉ chạy trên PowerShell 7+/.NET 6+, lỗi trên Windows PowerShell 5.1.
- **Điểm ôn tập**:
  - Khóa ghi `PESSIMISTIC_WRITE` tuần tự hóa hai giao dịch hợp lệ liên tiếp (`APPLIED → SCREENING → REJECTED`) khác với hai chuyển trạng thái loại trừ lẫn nhau (`HIRED` vs `REJECTED`).
  - Tách hàm thuần không phụ thuộc thư viện lớn (`isValidWebUrl` tách khỏi `zod`) giúp code-splitting ở mức route thực sự cắt được dependency khỏi bundle đầu vào.
  - Gắn `revision` phiên vào cả query key lẫn guard trong `onSuccess`/`onSettled` ngăn mutation đang bay ghi đè cache của tài khoản mới.
  - Dùng custom Axios `adapter` trong Vitest kiểm thử trực tiếp request/response interceptor mà không cần mock toàn bộ module hay dựng HTTP server.

### 2026-12-18 - Chốt TalentHub v0.1 trên main

- GitHub xác nhận PR #19 đã merge tại `49af7c0`. Đồng bộ `main` local đến đúng commit bằng fast-forward. Đối chiếu toàn bộ nội dung của `origin/main` và `origin/dev` tại `56a2c8c` cho kết quả giống nhau. So với `5051b49` đã nghiệm thu, chỉ `docs/PROGRESS.md` thay đổi.
- Chạy lại `./mvnw.cmd -o -B -ntp clean verify` trên `main` với JDK 25.0.1 và MySQL 8.0.45 tạm. Flyway áp dụng V1–V4, 45/45 test pass, 0 lỗi và 0 bỏ qua. Đã dọn container tạm.
- Chạy lại `npm.cmd run lint` và `npm.cmd run build` trên `main` với Node.js 22.13.0. Cả hai đạt. Bundle JS sau minify là 590,60 kB. Kết quả Chrome và kiểm tra SQL toàn luồng được ghi ở mục nghiệm thu bên dưới. Phạm vi kiểm thử trình duyệt dùng Chrome headless với dữ liệu mẫu.
- Cập nhật `docs/PROGRESS.md` để ghi mốc v0.1 và lưu việc tối ưu bundle cho phiên sau. `git diff --check` đạt. Ôn tập cách đối chiếu nội dung commit sau merge với commit đã qua CI và cách tách kết quả nghiệm thu khỏi kiểm tra sau merge.

### 2026-12-18 - Kiểm thử toàn luồng v0.1 trên dev

- Xác nhận PR #17 đã vào `origin/dev` tại `5051b49`. Tạo nhánh local `test/v0.1-acceptance` tại đúng commit này. Chỉ cập nhật `docs/PROGRESS.md`.
- Backend chạy `./mvnw.cmd -o -B -ntp clean verify` với JDK 25.0.1 và MySQL 8.0.45 mới. 45 test pass, 0 lỗi, 0 bỏ qua. Bao phủ JWT, các quy tắc nghiệp vụ, nộp trùng đồng thời, đóng tin đồng thời với nộp đơn, rút và từ chối đồng thời, rollback khi ghi lịch sử thất bại.
- Frontend chạy `npm.cmd ci --offline --no-audit --no-fund`, `npm.cmd run lint` và `npm.cmd run build` với Node.js 22.13.0. Cả ba đạt. Vite vẫn cảnh báo bundle JS 590,60 kB sau minify. Backend test còn cảnh báo tương thích tương lai từ Lombok và Mockito.
- Chrome headless chạy qua Vite preview, backend JAR vừa build và một MySQL tạm khác. 7/7 nhóm kiểm thử đạt, gồm tạo/sửa/đăng/đóng tin, tìm kiếm/lọc/sắp xếp/phân trang công khai, đăng ký/đăng nhập/đăng xuất, hoàn thiện hồ sơ và kỹ năng, nộp CV HTTPS, theo dõi/rút đơn, xử lý đến Hired hoặc Rejected, và kiểm tra quyền với hai Candidate và hai Recruiter. Kiểm tra nộp lại cùng đợt sau rút hoặc từ chối bị chặn, cùng ứng viên có thể nộp vào đợt mới. Không có ngoại lệ JavaScript chưa xử lý.
- SQL trên dữ liệu kiểm thử xác nhận Flyway V1–V4, 4 đơn và 9 sự kiện, 0 cặp ứng viên–tin trùng, 0 sai lệch trong các đối chiếu trạng thái và người thực hiện. Snapshot giữ đúng tên và CV lúc nộp sau khi sửa hồ sơ. Hibernate ghi nhận truy vấn danh sách lấy tiêu đề qua JOIN có giới hạn trang. Kiểm tra cache qua danh sách có lọc tải lại sau khi chuyển trạng thái và không giữ dữ liệu tài khoản cũ khi đổi phiên.
- Đã dọn hai môi trường MySQL tạm và các tiến trình thử. `git diff --check` đạt. Phạm vi kiểm thử trình duyệt là Chrome headless với dữ liệu mẫu. Ghi chú nội bộ là mục tùy chọn chưa triển khai.
- Ôn tập cách đối chiếu API với dữ liệu SQL, kiểm thử tiến trình tuyển dụng từ giao diện đến audit và kiểm tra cache khi đổi phiên.

### 2026-12-18 - Quản lý đơn của Recruiter

- Tách nhánh local `feature/frontend-recruiter-applications` từ `origin/dev` tại `8f2a500`. Thêm hai route Recruiter trong `frontend/src/app/App.tsx` và liên kết View applications trong `modules/jobs/RecruiterJobDetailPage.tsx`. Trong `frontend/src/modules/applications/`, thêm hai trang Recruiter, API và hooks riêng, dùng lại `ApplicationSnapshot.tsx` và tách `ApplicationHistory.tsx`, `ApplicationPagination.tsx` để hai vai trò cùng dùng.
- Danh sách lấy tên ứng viên từ snapshot do API trả về. Bộ lọc mã tin và trạng thái nằm trong URL, đổi bộ lọc về trang đầu, quay lại từ chi tiết giữ nguyên bộ lọc và trang. Liên kết từ tin tuyển dụng điền sẵn mã tin.
- Hiện nút theo các bước chuyển hiện được phép, yêu cầu xác nhận trước khi gọi PATCH. Sau khi cập nhật hoặc gặp xung đột trạng thái, tải lại chi tiết, lịch sử và đánh dấu danh sách cần tải lại. Backend xác nhận quyền sở hữu và bước chuyển cuối cùng.
- `npm.cmd run lint` và `npm.cmd run build` đều pass. Vite còn cảnh báo bundle JS 590,60 kB sau minify.
- Kiểm thử Chrome headless với backend JAR và MySQL 8.0.45 tạm. Pass phân trang 11 đơn, kết hợp và giữ bộ lọc khi tải lại, mở từ tin đã đóng, đọc snapshot sau khi sửa hồ sơ, hủy xác nhận, luồng Applied → Screening → Interview → Hired và từ chối đơn. Khi Candidate vừa rút đơn, thao tác trên trạng thái cũ trả `409` và lịch sử tải lại. Recruiter khác nhận `404` ở chi tiết, danh sách lọc rỗng. Đã kiểm tra lại phân trang và lịch sử của Candidate sau khi dùng chung component, dọn môi trường thử và chạy `git diff --check`.
- Ôn tập query key theo vai trò, phiên và bộ lọc, cùng cách xử lý dữ liệu đổi giữa lúc mở hộp thoại và lúc gửi yêu cầu. Tiếp theo là review nhánh Recruiter và kiểm thử toàn luồng v0.1.

### 2026-12-18 - My Applications của Candidate

- Tách nhánh local `feature/frontend-candidate-applications` từ `origin/dev` tại `16e995a`. Thêm hai route Candidate trong `frontend/src/app/App.tsx`. Trong `frontend/src/modules/applications/`, thêm `CandidateApplicationsPage.tsx`, `CandidateApplicationDetailPage.tsx`, `ApplicationSnapshot.tsx`, `applicationTypes.ts`, `useCandidateApplications.ts` và mở rộng `candidateApplicationsApi.ts`, `JobApplicationForm.tsx`.
- Danh sách dùng `jobTitle` của API, phân trang 10 đơn và giữ `?page=` khi quay lại từ chi tiết. Chi tiết đọc snapshot và lịch sử của đơn theo API hiện có, dùng ID đơn và ID đợt tuyển do response chi tiết trả về.
- Candidate xác nhận trước khi gửi yêu cầu rút đơn. Sau khi rút thành công hoặc API báo trạng thái đã đổi, cập nhật cache danh sách và chi tiết để tải lại trạng thái và lịch sử. Khi nộp đơn thành công, form có liên kết thẳng tới chi tiết và đánh dấu danh sách cần tải lại.
- `npm.cmd run lint`, `npm.cmd run build` và `git diff --check` đều pass. Vite còn cảnh báo bundle JS 582,26 kB sau minify. Kiểm thử Chrome headless với backend JAR và MySQL 8.0.45 tạm. Kiểm tra Guest và Recruiter, danh sách rỗng, nộp và mở chi tiết, phân trang 11 đơn, tải lại, màn hình 360 px, snapshot sau khi sửa hồ sơ, hủy xác nhận rút, rút đơn của tin đã đóng, đồng bộ danh sách và lịch sử, cùng lỗi `409` khi Recruiter vừa từ chối đơn. Tài khoản Candidate khác nhận trang không tìm thấy khi mở đơn ngoài quyền. Đã dọn môi trường thử.
- Ôn tập phân trang theo URL, giới hạn cache theo phiên và tải lại dữ liệu từ API sau khi có thay đổi trạng thái. Tiếp theo là review nhánh và triển khai giao diện xử lý đơn của Recruiter.

### 2026-12-18 - Form ứng tuyển của Candidate

- Tạo nhánh local `feature/frontend-apply-job` từ `origin/dev` tại `6cf7bc4`. Thay phần chờ trong `frontend/src/modules/jobs/PublicJobDetailPage.tsx`, thêm `modules/applications/{JobApplicationForm.tsx,candidateApplicationsApi.ts}` và tách kiểm tra URL từ `modules/profile/CandidateProfilePage.tsx` sang `shared/validation/webUrl.ts` trong `frontend/src/`. Cập nhật `docs/PROGRESS.md`.
- Chỉ Candidate tải hồ sơ để điền sẵn CV. Hồ sơ thiếu trường có liên kết tới `/candidate/profile`. Link CV khi nộp bắt buộc dùng HTTPS và tối đa 2.048 ký tự. Form chỉ gửi `{ cvUrl }`, khóa nút trong lúc gửi và hiển thị mã đơn khi thành công. Backend quyết định kết quả cuối cùng nếu hồ sơ hoặc tin đã thay đổi.
- Chạy `npm.cmd run lint` và `npm.cmd run build` trong `frontend/` với Node.js 22.13.0, cả hai pass. Vite còn cảnh báo bundle JS 572,88 kB sau minify.
- Kiểm thử Chrome headless qua Vite preview, backend JAR và MySQL 8.0.45 tạm. Đã kiểm tra Guest/Recruiter không có form, hồ sơ chưa tạo hoặc thiếu trường, điền sẵn CV, chặn link trống/HTTP/quá dài và hiển thị lỗi `400` tại trường CV. Xác nhận `201` với link riêng trong snapshot, link hồ sơ giữ nguyên, nộp lại sau khi rút trả `409 ALREADY_APPLIED` và đợt khác trả `201` khi tự nhập CV. Hồ sơ thiếu sau khi mở trang và tin vừa đóng đều trả `409` với thông báo tương ứng.
- Kiểm tra thêm khi TanStack Query tải lại hồ sơ có CV mới, `keepDirtyValues` giữ nguyên link đang sửa trong form. Đã dừng các tiến trình thử và dọn container tạm. `git diff --check` đạt.
- Ôn tập giá trị ban đầu và trường đã sửa trong React Hook Form, xử lý theo mã lỗi nghiệp vụ và phân biệt CV hồ sơ với CV trong snapshot. Khi mở lại trang, đơn trùng được nhận biết lúc gửi qua API. Tiếp theo là danh sách và chi tiết đơn của Candidate.

### 2026-12-18 - Bổ sung dữ liệu hiển thị danh sách đơn

- Tạo nhánh local `feature/application-list-labels` từ `dev` tại `b975eb9`, sau PR #13. Cập nhật `ApplicationController`, `ApplicationService`, `JobApplicationRepository`, hai projection danh sách, `ApplicationReadTests` và `docs/API_CONTRACT.md`.
- Hai danh sách nối bảng `jobs` để lấy `jobTitle`, kể cả tin đã đóng. Chỉ truy vấn Recruiter trích `candidateName` từ `profile_snapshot.fullName` bằng `JSON_VALUE`. Phân quyền, bộ lọc và phân trang tiếp tục xử lý trong truy vấn. Thay đổi chỉ liên quan hai API danh sách và không cần migration.
- Chạy `./mvnw.cmd -o -B -ntp verify` với JDK 25 và MySQL 8.0.45 tạm. 45 test pass, gồm 7 test API đọc đơn. Ca mới kiểm tra tên tiếng Việt có dấu ngoặc kép, tên snapshot sau khi hồ sơ đổi tên, tiêu đề tin đã đóng và Candidate không nhận `candidateName`. Đã dọn container tạm. `git diff --check` đạt.
- Ôn tập projection theo vai trò, trích giá trị từ snapshot JSON và bổ sung trường response mà không phát sinh request theo từng hàng. Bước tiếp theo là review nhánh API trước khi tích hợp giao diện ứng tuyển.

### 2026-12-18 - Frontend Candidate Profile

- Tạo nhánh local `feature/frontend-candidate-profile` từ `dev` tại `c1a21b7` và giữ các cập nhật handoff đang có trong `docs/PROGRESS.md`.
- Thêm `frontend/src/modules/profile/` cho API, hooks và form. Cập nhật `frontend/src/app/App.tsx` để thêm link My profile và route `/candidate/profile` trong `RequireRole` của Candidate.
- `GET /me/profile` với `404 PROFILE_NOT_FOUND` mở form mới. `PUT /me/profile` gửi đầy đủ trường, dùng `null` cho chuỗi trống và `[]` để bỏ hết kỹ năng. Form cho phép lưu hồ sơ chưa hoàn chỉnh, đánh dấu ba trường cần để ứng tuyển và kiểm tra link CV HTTPS khi có giá trị. Danh mục `GET /skills` phân trang qua `skillPage`, lựa chọn vẫn được giữ khi đổi trang.
- `npm.cmd run lint`, `npm.cmd run build` và `git diff --check` đều pass. Build còn cảnh báo bundle JS lớn hơn 500 kB. Kiểm thử Chrome headless qua Vite preview với backend JAR và MySQL 8.0.45 tạm, tạo 30 kỹ năng để có nhiều trang. Đã xác nhận chặn Guest và Recruiter, form mới, lỗi link CV HTTP, chọn qua nhiều trang, tạo `201`, cập nhật `200`, tải lại giữ hồ sơ và xóa hết kỹ năng hoặc link CV. Đã dừng tiến trình và dọn container tạm.
- Ôn tập xử lý `404` nghiệp vụ, giữ lựa chọn qua phân trang và giới hạn cache theo phiên đăng nhập. Bước tiếp theo là review Candidate Profile rồi triển khai giao diện ứng tuyển theo contract.

### 2026-12-18 - Chốt phiên làm việc (handoff)

- Đã hoàn tất và gộp vào `dev` trong phiên:
  - Review, sửa lỗi và smoke test `feature/frontend-authentication` (`3adcf6f`, PR #8 → `main`, PR #9/`#10` đồng bộ `dev` và `main`).
  - Triển khai Axios interceptor và Recruiter Job Management (`5d8808a`, PR #11 → `dev` `3bea27e`).
  - Triển khai Public Jobs (`72275ad`, PR #12 → `dev` `c1a21b7`).
- Đã đồng bộ `dev` local lên `c1a21b7` khớp `origin/dev`. Chỉ cập nhật `docs/PROGRESS.md` (đang ở trạng thái uncommitted trên `dev` local, sẽ mang theo sang nhánh tính năng kế tiếp hoặc mở PR docs tùy developer). Không đổi `PROJECT_SCOPE.md`, `API_CONTRACT.md` hay schema.
- Tác vụ kiểm chứng trong phiên này đã chạy đầy đủ cho từng nhánh trước khi merge; lần chốt handoff này chỉ sửa tài liệu nên không chạy lại build/test.
- Điểm mở cần nhớ cho phiên sau:
  - Quyết định bổ sung `jobTitle`/`candidateName` cho API danh sách đơn để tránh N+1 phía client (chốt trước khi làm UI Application).
  - Các mục tùy chọn v0.1 đang hoãn: Swagger/OpenAPI, internal note, code-splitting bundle frontend và dọn asset mẫu chưa dùng.
- Việc tiếp theo: tách nhánh `feature/frontend-candidate-profile` từ `dev` và triển khai Frontend Candidate Profile.

### 2026-12-18 - Frontend Public Jobs (danh sách và chi tiết tin công khai)

- Đồng bộ `dev` sau khi PR #11 (`3bea27e`) được merge, tách nhánh `feature/frontend-public-jobs`.
- Files thay đổi:
  - `frontend/src/modules/jobs/{publicJobsApi.ts,usePublicJobs.ts,PublicJobsPage.tsx,PublicJobDetailPage.tsx}`: API `GET /jobs` và `GET /jobs/{jobId}`, TanStack Query hooks (`publicJobKeys`, `keepPreviousData` cho danh sách), giao diện tìm kiếm/lọc/sắp xếp/phân trang đồng bộ qua URL search params và trang chi tiết tin công khai.
  - `frontend/src/modules/jobs/useRecruiterJobs.ts`: bổ sung invalidate `publicJobKeys.all` khi Recruiter `publish` hoặc `close` tin để danh sách công khai đồng bộ ngay.
  - `frontend/src/app/{App.tsx,App.css}`: đặt `/jobs` làm trang vào chính (`/` → `/jobs`), thêm route công khai `/jobs` và `/jobs/:jobId`, cập nhật thanh điều hướng header (`Jobs`, `Sign in`/`Register` cho Guest; `My home`/`My jobs` theo vai trò).
- Quyết định UX & kỹ thuật:
  - Toàn bộ filter (`q`, `location`, `experienceLevel`, `employmentType`), `sort` và `page` lưu trên URL (`useSearchParams`), tự động đưa `page` về `0` khi đổi bộ lọc hoặc sắp xếp; form tìm kiếm dùng `FormData` kèm `key` theo giá trị URL để đồng bộ khi nhấn `Clear filters` hoặc Back/Forward mà không cần `useEffect`.
  - Trang chi tiết `/jobs/:jobId` hiển thị khối hành động phù hợp theo vai trò (Guest thấy nút đăng nhập/đăng ký, Candidate thấy thông báo chờ nối luồng nộp đơn, Recruiter thấy liên kết về `My jobs`).
- Kiểm chứng thực tế:
  - `npm.cmd run lint` và `npm.cmd run build` (`tsc -b && vite build`) trong `frontend/` pass (exit 0, Node.js 22.13.0).
  - Seed 4 tin mẫu (2 `PUBLISHED`, 1 `DRAFT`, 1 `CLOSED`) trên MySQL 8.0 tạm + backend JAR (JDK 25) + Vite dev server (`http://localhost:5173`).
  - Browser E2E smoke test: **10/10 kịch bản pass, 0 console error** — `/` chuyển sang `/jobs`, chỉ hiện 2 tin `PUBLISHED` đúng thứ tự mới đăng trước và ẩn `DRAFT`/`CLOSED`; tìm theo từ khóa `"Spring"` + reload giữ URL/input; `Clear filters`; lọc kết hợp `location` + `experienceLevel` + `employmentType`; trạng thái rỗng khi không khớp; đổi sắp xếp `Title (A–Z)` đảo thứ tự; chi tiết `/jobs/1` với callout Guest; truy cập trực tiếp `/jobs/3` (`DRAFT`) và `/jobs/4` (`CLOSED`) đều hiện màn hình `Job posting unavailable`; kiểm tra header và callout theo vai trò Candidate và Recruiter.
  - Đã dừng backend/Vite tạm và xóa container + volume `talenthub-pubjobs-smoke-mysql`.
- Hạn chế / lưu ý:
  - Chưa chạy test tự động tình huống phân trang > 1 trang (>10 tin công khai) và tin `PUBLISHED` hết hạn trên trình duyệt (đã được kiểm chứng ở tầng backend `JobManagementTests`).
- Ôn tập: lưu trạng thái filter/sort/page trong URL (`useSearchParams`), `keepPreviousData` trong TanStack Query để chuyển trang/lọc không chớp trắng, cross-module cache invalidation (`recruiter` mutation invalidate `public` queries), và đồng bộ input tìm kiếm với URL không dùng `useEffect`.

### 2026-12-18 - Frontend Axios interceptor và Recruiter Job Management

- Triển khai trên nhánh `feature/frontend-recruiter-jobs` (tách từ `dev` tại `a53428b`).
- Files thay đổi:
  - `frontend/src/shared/api/client.ts`: thêm `ApiErrorBody`, `PageResponse<T>`, `getApiError` và `configureApiAuth` (Axios request interceptor tự gắn `Authorization: Bearer` cho các request ngoài `/auth/login`, `/auth/register`; response interceptor tự xóa phiên khi nhận `401` trên request có gắn đúng `accessToken` hiện tại).
  - `frontend/src/main.tsx`, `frontend/src/modules/auth/{authApi.ts,useCurrentAccount.ts}`: đăng ký interceptor một lần khi khởi động và bỏ truyền tay `accessToken` trong `getMe`.
  - `frontend/src/modules/jobs/{jobTypes.ts,recruiterJobsApi.ts,useRecruiterJobs.ts,JobForm.tsx,RecruiterJobsPage.tsx,RecruiterJobCreatePage.tsx,RecruiterJobDetailPage.tsx}`: tách API, custom hooks TanStack Query (query keys `['recruiter', 'jobs', ...]`, cập nhật detail cache + invalidate list khi mutate) và UI React Bootstrap.
  - `frontend/src/app/{App.tsx,App.css}`: thêm `RequireRole` dùng `<Outlet />`, điều hướng Recruiter vào `/recruiter/jobs`, bổ sung `/recruiter/jobs/new`, `/recruiter/jobs/:jobId` và thanh điều hướng `My jobs` + email tài khoản.
- Quyết định nghiệp vụ & UX:
  - Phân trang danh sách tin của Recruiter lưu ở URL search params (`?page=`).
  - Form tạo/sửa nháp (RHF + Zod) chuyển trường tùy chọn rỗng sang `null` để `PATCH` có thể xóa giá trị cũ; kiểm tra `salaryMin <= salaryMax` bằng `BigInt` (hỗ trợ tối đa 15 chữ số nguyên VND/tháng) và chuyển đổi qua lại giữa `datetime-local` và ISO 8601 UTC.
  - Khi nháp đang có thay đổi chưa lưu (`isDirty`), nút `Publish job` bị khóa để tránh đăng nhầm phiên bản cũ trên server; khi backend trả `409 JOB_NOT_READY`, hiển thị danh sách trường còn thiếu và gắn lỗi trực tiếp lên form.
  - Hành động `Close` yêu cầu xác nhận qua modal vì không thể mở lại tin trong v0.1; tin `PUBLISHED`/`CLOSED` hiển thị dạng chỉ đọc (có nhãn `Expired` nếu tin `PUBLISHED` quá hạn).
- Kiểm chứng thực tế:
  - `npm.cmd run lint` và `npm.cmd run build` (`tsc -b && vite build`) trong `frontend/` pass (exit 0, Node.js 22.13.0). (Vite có cảnh báo chunk > 500 kB do chưa code-split, chấp nhận trong v0.1.)
  - Browser UI smoke test với backend JAR (JDK 25) trên MySQL 8.0 tạm + Vite dev server (`http://localhost:5173`): **11/11 kịch bản pass, 0 console error** — đăng nhập Recruiter (trạng thái rỗng), validate thiếu tiêu đề và `salaryMin > salaryMax`, tạo nháp, đăng nháp thiếu trường (`409 JOB_NOT_READY`), sửa nháp + xóa `salaryMax` bằng `PATCH` + kiểm tra nút Publish bị khóa khi dirty + reload xác nhận dữ liệu giữ nguyên, publish chuyển sang chỉ đọc, danh sách hiển thị tin và đóng tin qua modal xác nhận, truy cập `/recruiter/jobs/999` (`404`), và Candidate bị chặn truy cập `/recruiter/jobs` lẫn `/recruiter/jobs/new`.
  - Đã dừng backend/Vite tạm và xóa container + volume `talenthub-jobs-smoke-mysql`.
- Hạn chế / lưu ý:
  - Chưa chạy test tự động tình huống phân trang > 1 trang (>10 tin) trên trình duyệt; mới kiểm tra logic đồng bộ `?page=` và trạng thái rỗng ở trang lớn hơn tổng số trang.
  - Chưa code-split bundle frontend (chỉ mới 1 chunk ~540 kB, không ảnh hưởng chức năng v0.1).
- Ôn tập: tránh phụ thuộc vòng giữa `shared/api/client.ts` và `modules/auth/session.ts` bằng hàm cấu hình `configureApiAuth`, chống lỗi xóa nhầm phiên ở response interceptor `401` (với `/auth/login` và request cũ), quản lý query keys + `setQueryData`/`invalidateQueries` trong TanStack Query, và đồng bộ `datetime-local` với `Instant` UTC.

### 2026-12-18 - Frontend nền và Authentication (review & hoàn thiện)

- Triển khai ban đầu bởi Codex trên nhánh `feature/frontend-authentication` (từ `5bd3287`), sau đó review độc lập, smoke test end-to-end và hoàn thiện các lỗi xác minh được.
- Files thay đổi: `frontend/index.html`, `frontend/vite.config.ts`, `frontend/src/main.tsx`, `frontend/src/index.css`, `frontend/src/app/App.tsx`, `frontend/src/app/App.css`, `frontend/src/shared/api/client.ts`, `frontend/src/shared/query/queryClient.ts`, `frontend/src/modules/auth/{authApi.ts,AuthForm.tsx,session.ts,useCurrentAccount.ts}`, `docs/PROGRESS.md`.
- Kiến trúc frontend Auth:
  - Vite proxy `/api` sang `TALENTHUB_API_TARGET` (mặc định `http://localhost:8080`). Axios dùng `baseURL: '/api/v1'`.
  - Zustand (`useSession`) lưu `accessToken` trong `sessionStorage` theo phiên tab; mỗi lần đổi token tăng `revision` và gọi `queryClient.clear()` để xóa toàn bộ cache theo tài khoản.
  - TanStack Query (`useCurrentAccount`) gọi `GET /me` bằng `skipToken` khi chưa có token và tự xóa phiên khi `/me` trả `401`.
  - React Hook Form + Zod (`AuthForm`) kiểm tra email và mật khẩu (15–128 ký tự khi đăng ký), điều hướng đăng ký thành công sang `/login` kèm prefill email. `App.tsx` bảo vệ route `/candidate` và `/recruiter` theo `account.role`.
- Lỗi đã phát hiện và sửa trong quá trình review:
  - `App.tsx`: `<Spinner>` (mặc định render `<div>`) đặt bên trong `<p className="session-status">` gây lỗi React DOM nesting (`<div> cannot be a descendant of <p>`) trên console khi đăng nhập/reload. Đã đổi sang `<div className="session-status" role="status">` cùng `<Spinner as="span" ... />` và khóa nút `Try again` khi `account.isFetching`.
  - `AuthForm.tsx`: bổ sung kiểm tra mật khẩu không chỉ gồm khoảng trắng để khớp `@NotBlank` của backend, và ẩn alert xanh `"Account created"` khi xuất hiện lỗi server mới trên form đăng nhập.
- Kiểm chứng thực tế:
  - `npm.cmd run lint` và `npm.cmd run build` (`tsc -b && vite build`) trong `frontend/` đều pass (exit 0, Node.js 22.13.0) sau khi sửa.
  - Đóng gói backend (`./mvnw.cmd -o -B -ntp -q package -DskipTests`, JDK 25) và chạy JAR với MySQL 8.0 tạm + Vite dev server (`localhost:5173`).
  - API smoke test qua Vite proxy pass: đăng ký (201, chuẩn hóa email), email trùng (409), mật khẩu ngắn (400), sai mật khẩu (401), đăng nhập và `GET /me` cho cả Candidate và Recruiter (200), token hỏng (401).
  - Browser UI smoke test trên `http://localhost:5173`: 11/12 kịch bản đầu pass (redirect `/`, validate client email & mật khẩu <15 ký tự, đăng ký + prefill, trùng email 409, sai mật khẩu 401, đăng nhập Candidate/Recruiter, guard chéo vai trò và `/login`, reload giữ phiên, đăng xuất và chặn truy cập lại) + 3/3 kịch bản kiểm chứng lại sau khi sửa pass với 0 console error (reload `/recruiter`, chặn mật khẩu 15 khoảng trắng trên `/register`, đăng nhập lại Candidate).
  - Đã dừng backend/Vite tạm và xóa container + volume `talenthub-smoke-mysql`.
- Hạn chế / nợ kỹ thuật cần lưu ý:
  - Kịch bản chèn token hỏng vào `sessionStorage` để kiểm tra tự động đăng xuất khi `/me -> 401` bị chặn bởi sandbox trình duyệt (không cho chạy JS eval/DevTools); mới kiểm chứng API `/me -> 401` và đọc luồng `useCurrentAccount.ts`.
  - Chưa cài Axios request/response interceptor trong `shared/api/client.ts` (hiện `getMe` truyền header `Authorization` thủ công). Nên bổ sung trước khi triển khai các API bảo vệ ở module Profile/Jobs/Applications để tránh lặp header và xử lý hết hạn JWT tập trung (nhớ không xóa phiên nhầm khi `/auth/login` trả `401`).
  - Các file asset mẫu (`frontend/public/favicon.svg`, `frontend/public/icons.svg`, `frontend/src/assets/*`) chưa dọn.
- Ôn tập: quy tắc lồng thẻ HTML với React-Bootstrap `<Spinner>` (`as="span"`), đồng bộ ràng buộc client/server (`@NotBlank`), tách client session state (Zustand) khỏi server state (TanStack Query + `queryClient.clear()`), và thiết kế Axios interceptor an toàn trước mã `401` từ `/auth/login`.

### 2026-12-17 - Backend rút đơn và chuyển trạng thái

- Thêm API rút đơn và cập nhật trạng thái trong `ApplicationController`. Cập nhật `ApplicationService`, `JobApplication`, `JobApplicationRepository`, `ApplicationStatusHistory`, `SecurityConfig`, `ErrorCode` và `docs/API_CONTRACT.md`. Thêm `ApplicationTransitionTests`.
- Điều kiện chủ đơn hoặc chủ tin nằm trong truy vấn khóa ghi. Candidate chỉ rút đơn đang xử lý. Recruiter chỉ đi từng bước hoặc từ chối đơn đang xử lý. Đơn ngoài quyền trả `404`, bước chuyển sai trả `409 INVALID_APPLICATION_STATE`.
- Lấy trạng thái cũ sau khi khóa, cập nhật đơn và ghi lịch sử với actor lấy từ JWT trong cùng giao dịch. Cả hai endpoint trả `200` với dữ liệu tóm tắt của đơn sau khi cập nhật.
- Chạy `./mvnw.cmd -o -B -ntp verify` với JDK 25.0.1 trên MySQL 8.0.45 tạm. 44 test pass, gồm 7 test mới và 37 test hồi quy. Khi rút và từ chối đồng thời, một request trả `200`, một request trả `409` và chỉ có một sự kiện mới. Giả lập lỗi lịch sử sau khi flush xác nhận trạng thái được rollback. `git diff --check` đạt, đã dọn container và volume tạm.
- Ôn tập kiểm tra trạng thái sau khi khóa, phân quyền cấp bản ghi và rollback cả trạng thái lẫn lịch sử.

### 2026-12-17 - Backend danh sách và chi tiết đơn

- Thêm bốn API `GET` cho Candidate và Recruiter trong `ApplicationController`, cập nhật `ApplicationService`, repository đơn và lịch sử, `SecurityConfig`, `ErrorCode` và `docs/API_CONTRACT.md`. Thêm `ApplicationReadTests`.
- Truy vấn áp dụng điều kiện chủ đơn hoặc chủ tin ngay trong database. Recruiter lọc thêm theo `jobId` và `status` trước khi phân trang. Danh sách dùng projection chỉ lấy các trường tóm tắt, sắp theo thời điểm nộp rồi ID giảm dần.
- Chi tiết đọc snapshot và lịch sử sau khi tìm được đơn trong phạm vi sở hữu. Đơn ngoài quyền và đơn không tồn tại cùng trả `404 APPLICATION_NOT_FOUND`. Lịch sử sắp theo thời gian rồi ID tăng dần. Đóng tin không làm mất quyền xem đơn đã nộp.
- Chạy `./mvnw.cmd -o -B -ntp verify` với JDK 25.0.1 trên MySQL 8.0.45 tạm. 37 test pass, gồm 6 test API đọc đơn và 31 test hồi quy. Đã kiểm tra phân trang, bộ lọc, dữ liệu snapshot và lịch sử, truy cập chéo tài khoản và tham số không hợp lệ. `git diff --check` đạt, đã dọn container và volume tạm.
- Ôn tập projection khi đọc danh sách, điều kiện sở hữu trong truy vấn và sắp xếp ổn định khi phân trang. Bước tiếp theo là API rút đơn và chuyển trạng thái.

### 2026-12-17 - Backend nộp đơn ứng tuyển

- Thêm module `backend/src/main/java/com/talenthub/application/` và `ApplicationSubmissionTests`. Cập nhật `SecurityConfig`, `ErrorCode`, `JobRepository`, phần đọc tên kỹ năng trong `CandidateProfile` và `docs/API_CONTRACT.md`. Dùng chung kiểm tra URL trong `common/validation/WebUrls.java` với Candidate Profile.
- Endpoint lấy ID ứng viên từ JWT, yêu cầu `cvUrl` HTTPS trong mỗi request, kiểm tra hồ sơ đủ ba trường và tin đã đăng còn hạn. Cùng ứng viên và đợt tuyển trả `409 ALREADY_APPLIED`, kể cả đơn đã rút hoặc bị từ chối.
- Nộp đơn khóa cùng hàng `jobs` với thao tác đóng tin. Lưu JSON snapshot gồm thông tin hồ sơ, tên kỹ năng và `cvUrl` từ request, cùng sự kiện `NULL → APPLIED` trong một giao dịch. Sự kiện dùng ID ứng viên và thời điểm nộp đơn.
- Chạy `./mvnw.cmd -o -B -ntp verify` với JDK 25.0.1 và MySQL 8.0.45 tạm. 31 test pass, gồm 8 test luồng nộp đơn và 23 test hồi quy. Hai lượt nộp đồng thời trả một `201`, một `409` và chỉ ghi một sự kiện. Đã kiểm tra tin đóng đồng thời, snapshot giữ nguyên sau khi sửa hồ sơ, và rollback đơn khi giả lập lỗi ghi lịch sử. Đã dọn container và volume tạm.
- Ôn tập snapshot tại thời điểm nộp, phối hợp giữa khóa ghi và khóa duy nhất, và ranh giới giao dịch giữa `applications` và `application_status_history`.

### 2026-12-17 - Migration V4 cho Application Management

- Thêm `V4__create_application_management_tables.sql` tạo `applications` và `application_status_history` với khóa duy nhất theo ứng viên và đợt tuyển, khóa ngoại `ON DELETE RESTRICT`, index danh sách và lịch sử, cùng `CHECK` cho trạng thái và snapshot JSON dạng object.
- Chạy `./mvnw.cmd -o -B -ntp test '-Dspring.flyway.target=3' '-Dtest=TalenthubApplicationTests#contextLoads'` với JDK 25.0.1 trên MySQL 8.0.45 tạm. Test pass, Flyway dừng ở V3. Thêm tài khoản, tin tuyển dụng, hồ sơ và liên kết kỹ năng mẫu trước khi nâng cấp.
- Chạy `./mvnw.cmd -o -B -ntp verify` trên cùng database. Flyway áp dụng V4 đúng một lần và 23 test backend pass. Kiểm tra SQL xác nhận dữ liệu V3 còn nguyên, từ chối đơn trùng ở đợt `101` khi đơn cũ ở `WITHDRAWN` hoặc `REJECTED`, cho lưu đơn cùng ứng viên ở đợt `152`, và xác nhận các ràng buộc của snapshot, lịch sử, khóa ngoại và index. Đã dọn container và volume tạm.
- Ôn tập kiểm tra nâng cấp có dữ liệu, `UNIQUE` ghép và giới hạn của `CHECK` trên một dòng. Bước tiếp theo là triển khai và kiểm thử luồng nộp đơn ở backend.

### 2026-12-17 - Duyệt schema Application Management

- Lưu bản duyệt trong `docs/APPLICATION_MANAGEMENT_SCHEMA.md`, thêm liên kết từ `docs/ERD.md` và cập nhật `docs/PROGRESS.md`. Nhánh local `feature/application-management` tạo từ `dev` sau khi xác nhận PR #5 đã merge.
- Ghi rõ khóa duy nhất theo đợt và ứng viên, snapshot lúc nộp, danh sách trạng thái hợp lệ, khóa ngoại và index phục vụ danh sách đơn và lịch sử.
- Ôn tập khóa duy nhất ghép, cách hiển thị `old_status` và `new_status`, và vai trò của giao dịch khi ghi lịch sử.
- Kiểm tra liên kết tài liệu và `git diff --check`. Thay đổi lần này chỉ gồm tài liệu nên chưa chạy build hoặc test. Bước tiếp theo là migration V4.

### 2026-12-17 - Backend Candidate Profile

- Thêm module `backend/src/main/java/com/talenthub/profile/` và `CandidateProfileTests`. Cập nhật phân quyền trong `SecurityConfig`, khóa hàng trong `UserAccountRepository`, lỗi `PROFILE_NOT_FOUND` trong `ErrorCode` và chi tiết response trong `docs/API_CONTRACT.md`.
- Lấy ID từ JWT và đối chiếu vai trò Candidate. `PUT` tạo hoặc thay thế toàn bộ hồ sơ, hỗ trợ hồ sơ chưa đầy đủ. Kiểm tra email và URL, gộp ID kỹ năng trùng và trả `400` khi có ID không tồn tại. Danh mục kỹ năng dùng định dạng phân trang chung.
- JPA dùng `@MapsId` để chia sẻ khóa chính với tài khoản và `@ManyToMany` để ghi liên kết kỹ năng trong cùng giao dịch với hồ sơ. Khóa ghi hàng tài khoản giúp tuần tự hóa cả lần lưu đầu tiên. Hai request đồng thời trả một `201`, một `200`, và hồ sơ cuối cùng khớp danh sách kỹ năng của lần lưu thứ hai.
- Chạy `./mvnw.cmd -o -B -ntp verify` với JDK 25.0.1 và MySQL 8.0.45 tạm. 23 test pass, gồm 6 Candidate Profile, 7 Job Management và 10 Authentication. `git diff --check` đạt, đã dọn container và volume tạm.
- Ôn tập `PUT` thay thế toàn bộ, ánh xạ khóa chính dùng chung và lý do khóa hàng tài khoản khi hồ sơ chưa tồn tại. Bước tiếp theo là review Candidate Profile trên nhánh tính năng.

### 2026-12-17 - Migration V3 cho Candidate Profile

- Thêm `V3__create_candidate_profile_tables.sql` tạo `candidate_profiles`, `skills` và `candidate_skills`. Chọn 8 kỹ năng công nghệ làm danh mục ban đầu. `skills.name` dùng collation `utf8mb4_0900_as_ci` để `Java` và `java` trùng nhau nhưng vẫn phân biệt dấu.
- Dùng JDK 25.0.1 và container MySQL 8.0.45 tạm. Chạy `./mvnw.cmd -o -B -ntp test '-Dspring.flyway.target=2' '-Dtest=TalenthubApplicationTests#contextLoads'` để dừng ở V2, xác nhận 1 test pass rồi thêm hai tài khoản và một tin mẫu.
- Trên cùng database, chạy `./mvnw.cmd -o -B -ntp verify`. Flyway áp dụng V3 đúng một lần và 17 test backend pass. Kiểm tra SQL xác nhận dữ liệu mẫu còn nguyên, đủ 8 kỹ năng, index `skill_id` tồn tại, lưu được hồ sơ chưa đầy đủ và MySQL chặn bản ghi trùng hoặc khóa ngoại sai. Đã dọn container và volume tạm.
- Ôn tập `spring.flyway.target`, khóa chính dùng chung, khóa chính ghép và collation của cột `UNIQUE`. Bước tiếp theo là viết và kiểm thử API Candidate Profile.

### 2026-12-17 - Duyệt schema Candidate Profile

- Lưu thiết kế đã duyệt tại `docs/CANDIDATE_PROFILE_SCHEMA.md`, liên kết từ `docs/ERD.md` và cập nhật `docs/PROGRESS.md`.
- Ánh xạ ID `BIGINT` sang `Long`. Dùng khóa chính kiêm khóa ngoại để giới hạn một hồ sơ trên mỗi tài khoản và khóa chính ghép để chống chọn trùng kỹ năng.
- Cho phép lưu hồ sơ chưa đầy đủ. Ba trường hồ sơ bắt buộc khi nộp đơn, và link CV vẫn bắt buộc trong request ứng tuyển.
- Kiểm tra `git diff --check` và liên kết tài liệu. Thay đổi chỉ gồm tài liệu nên chưa chạy build hoặc test. Migration V3 và API còn chờ triển khai.

### 2026-12-17 - Đồng bộ CI vào Job Management

- Gộp `origin/dev` vào `feature/job-management`. Conflict chỉ ở `docs/PROGRESS.md` vì hai nhánh cùng thêm mục vào đầu Session log. Giữ các mục đã có và đưa workflow CI từ `dev` vào nhánh tính năng.
- Kiểm tra lại Maven `verify`, frontend lint và build trong tab Checks của PR #2 trước khi gộp vào `dev`.

### 2026-12-17 - Pull request CI

- Thêm `.github/workflows/ci.yml` trên `test/pr-checks`. GitHub Actions chạy cho PR vào `dev` và `main`.
- Job `Backend tests` chạy Maven `verify` với JDK 25 và MySQL 8.0 tạm. Job `Frontend lint and build` dùng Node.js 22, `npm ci`, lint và build.
- Hai job đã pass trên PR #3. PR #3 đã được merge vào `dev` ở `b3f284f`.
- Ôn tập nhánh đích trong bộ lọc `pull_request`, service container và điều kiện merge theo kết quả CI.

### 2026-12-17 - Backend Job Management

- Thêm module `job` gồm API, service, entity, repository và Specification. Recruiter quản lý tin mình sở hữu qua ID lấy từ JWT. Truy vấn ghi khóa hàng theo `jobId` và chủ tin, rồi service kiểm tra vòng đời và điều kiện đăng. Trả `404` cho tin ngoài quyền sở hữu và `409` khi thao tác sai trạng thái.
- `PATCH` giữ trường bị bỏ qua và cho phép xóa giá trị tùy chọn bằng `null`. API công khai kết hợp predicate trạng thái, hạn nộp và các bộ lọc trước khi phân trang. Thêm `PageResponse`, kiểm tra tham số chung và ghi quy ước sort trong API contract.
- Chạy `./mvnw.cmd -B -ntp verify` với JDK 25 trên MySQL 8.0.45 tạm, sau khi khởi tạo V1 và nâng lên V2. 17 test pass, gồm 7 test Job Management và 10 test Authentication. Ca đăng đồng thời trả một `200` và một `409`. Kiểm tra JDBC tiếp tục xác nhận dữ liệu V1 và ràng buộc V2. Database tạm đã được dọn.
- Thay đổi lần này tập trung vào backend Job Management. Mốc tiếp theo là Candidate Profile. Ôn tập khóa ghi trong giao dịch, truy vấn gắn quyền sở hữu và sắp xếp ổn định khi phân trang.

### 2026-12-17 - Migration V2 cho bảng jobs

- Thêm `backend/src/main/resources/db/migration/V2__create_jobs.sql` theo schema đã duyệt, gồm khóa ngoại recruiter có `ON DELETE RESTRICT`, ràng buộc lương, mã trạng thái và trường bắt buộc khi đăng, cùng hai index ghép.
- Trên MySQL 8.0.45 tạm, chạy `./mvnw.cmd -B -ntp test '-Dspring.flyway.target=1' '-Dtest=TalenthubApplicationTests#contextLoads'` với JDK 25. Test pass và Flyway chỉ áp dụng V1. Sau khi thêm recruiter giả, chạy `./mvnw.cmd -B -ntp verify` để nâng lên V2. Cả 10 test backend pass.
- Kiểm tra JDBC xác nhận dữ liệu recruiter từ V1 còn nguyên, hai index đúng thứ tự cột và chiều sắp xếp. Bản nháp trùng tiêu đề, đăng và đóng tin hợp lệ đều được chấp nhận. MySQL từ chối dữ liệu đăng hoặc đóng thiếu trường, mã enum sai, lương âm hoặc đảo khoảng và khóa ngoại recruiter không hợp lệ. Thử xóa recruiter có tin bị chặn theo `RESTRICT`. Database tạm đã được dọn.
- Thay đổi chỉ gồm migration và nhật ký. Bước tiếp theo khi được yêu cầu là Job Management. Ôn tập nâng cấp schema có dữ liệu và cách khóa ngoại, `CHECK` cùng index ghép hỗ trợ nghiệp vụ.

### 2026-12-17 - Duyệt schema vật lý bảng jobs

- Đã lưu bản duyệt trong `docs/JOBS_SCHEMA.md`, thêm liên kết từ `docs/ERD.md` và cập nhật nhật ký.
- Chốt mỗi đợt tuyển có ID riêng, bản nháp chỉ cần tiêu đề, lương tùy chọn theo VND/tháng, danh sách mã cấp độ và loại việc. Hai index ghép phục vụ danh sách recruiter và danh sách công khai.
- Đã kiểm tra liên kết và `git diff --check`. Thay đổi lần này chỉ gồm tài liệu nên build và test chưa được chạy lại.
- Bước tiếp theo khi được yêu cầu là tạo migration `jobs`. Ôn tập điều kiện đăng tin ở service, ràng buộc dữ liệu ở database và cách chọn thứ tự cột trong index ghép.

### 2026-12-17 - Chuẩn hóa mã lỗi Authentication

- Gom mã lỗi, status và thông báo mặc định vào `common.exception.ErrorCode`. `ApiException` và `GlobalExceptionHandler` dùng bảng mã này để trả JSON theo hợp đồng.
- Chuyển luồng kiểm tra mật khẩu và cấp JWT vào `AuthService.login`. `AuthController` chuyển tiếp request và đặt header `Cache-Control: no-store`.
- Tách `ApiSecurityErrorHandler` vào `common.security`. Handler dùng chung `ApiError` cho lỗi ở security filter và giữ header `WWW-Authenticate` do Spring Security tạo.
- Chạy `./mvnw.cmd -B -ntp clean verify` với JDK 25 trên MySQL tạm. 10 test pass, gồm hai ca hồi quy cho JSON sai định dạng và role bị từ chối. Kiểm thử HTTP qua JAR cũng xác nhận recruiter đăng nhập và gọi được `/me` qua hai lần khởi động. Database tạm đã được dọn. `git diff --check` đạt.
- Bước tiếp theo là review Authentication trước Job Management. Phân trang sẽ được triển khai cùng danh sách Jobs. Ôn tập cách dùng mã lỗi ổn định và cách service điều phối luồng đăng nhập.

### 2026-12-17 - Tách package Authentication và chuyển App

- Sắp xếp các lớp Authentication theo API, service, persistence và security. Chuyển `ApiError` sang `common.api`, dùng `ApiException` và `GlobalExceptionHandler` trong `common.exception`. Spring MVC và security filter cùng trả định dạng `code`, `message` và `fieldErrors` khi có lỗi theo trường.
- Chuyển `App.tsx` và `App.css` vào `frontend/src/app/`. Cập nhật import từ `main.tsx` và đường dẫn tới assets.
- Chạy `./mvnw.cmd -B -ntp clean verify` trên MySQL tạm với JDK 25. 8 test pass, 0 lỗi. Kiểm thử HTTP qua JAR xác nhận recruiter đăng nhập và gọi được `/me` ở lần khởi động đầu và lần khởi động lại. Database tạm đã được dọn.
- `npm.cmd run lint` và `npm.cmd run build` đều pass trong `frontend/`. `git diff --check` đạt.
- Bước tiếp theo là review Authentication trước Job Management. Ôn tập ranh giới package và sự khác nhau giữa xử lý lỗi ở Spring MVC và ở security filter.

### 2026-12-17 - Authentication v0.1

- Đã ánh xạ bảng `users` và triển khai `POST /api/v1/auth/register`, `POST /api/v1/auth/login` và `GET /api/v1/me` trong package `com.talenthub.auth`. Cập nhật `application.yaml`, `backend/.env.example`, bài test backend và [API contract](API_CONTRACT.md).
- Đăng ký chuẩn hóa email, băm mật khẩu bằng PBKDF2-HMAC-SHA256 và chỉ gán `CANDIDATE`. Database chặn email trùng. Đăng nhập cấp JWT HS256 với hạn 1 giờ. Resource Server xác thực token, còn `/me` tra tài khoản theo ID trong claim `sub`.
- Backend cần `JWT_SECRET` chứa Base64 của ít nhất 32 byte ngẫu nhiên. Có thể tạo recruiter ban đầu qua `RECRUITER_EMAIL` và `RECRUITER_PASSWORD`. Chạy lại giữ nguyên tài khoản recruiter đã có.
- Chạy `./mvnw.cmd -B -ntp verify` với JDK 25 và MySQL tạm. 8 test pass, 0 lỗi. Kiểm thử HTTP qua JAR xác nhận recruiter đăng nhập và gọi được `/me` ở lần chạy đầu và sau khi khởi động lại. Database tạm đã được dọn. Lần chạy đầu của bộ test có một assertion header quá chặt vì Spring Security 7.2 thêm metadata. Đã sửa assertion để kiểm tra Bearer và chạy lại thành công.
- Mốc tiếp theo là review Authentication trước Job Management. Ôn tập xác thực stateless qua JWT, xác thực mật khẩu bằng hash và dùng ràng buộc `UNIQUE` để xử lý email trùng đồng thời.

### 2026-12-17 - Migration V1 cho bảng users

- Thêm Flyway starter và module MySQL vào `backend/pom.xml`. Thêm `backend/src/main/resources/db/migration/V1__create_users.sql` đúng schema sáu cột đã duyệt. Hibernate giữ `ddl-auto: none`. Thay đổi chức năng chỉ gồm migration.
- Chạy `./mvnw.cmd -B -ntp verify` rồi `./mvnw.cmd -B -ntp test` với JDK 25 trên cùng một database MySQL tạm. Cả hai lần pass 1 test. Flyway áp dụng V1 lần đầu và báo schema đã cập nhật ở lần sau. Kiểm tra `flyway_schema_history` xác nhận đúng một bản ghi thành công của V1.
- Kiểm tra trực tiếp bằng JDBC xác nhận sinh ID, chấp nhận hai role hợp lệ, chặn email trùng khác hoa thường và chặn `ADMIN` cùng `candidate` viết thường. Database kiểm tra đã được dọn. Database `talenthub` chính không nằm trong lần chạy này.
- Lần thử đầu đặt thêm URL riêng cho Flyway và lỗi kết nối. Lần xác nhận dùng chung datasource Spring Boot như cấu hình ứng dụng. `git diff --check` đạt.
- Bước tiếp theo là Authentication v0.1. Ôn tập lịch sử và checksum của migration, cùng cách collation ảnh hưởng tới `UNIQUE` và `CHECK`.

### 2026-12-17 - Duyệt schema vật lý bảng users

- Đã ghi thiết kế được duyệt vào `docs/USERS_SCHEMA.md`, thêm liên kết trong `docs/ERD.md` và cập nhật nhật ký.
- Chốt khóa chính `BIGINT` có dấu, email duy nhất với collation không phân biệt hoa thường, cột mật khẩu dạng băm, `CHECK` cho hai role và timestamp do backend ghi theo UTC.
- Kiểm tra liên kết tài liệu và `git diff --check`. Đợt này chỉ chỉnh tài liệu nên build và test ứng dụng chưa chạy lại.
- Bước tiếp theo khi được yêu cầu là tạo migration `users` rồi triển khai Authentication. Ôn tập cách collation ảnh hưởng đến `UNIQUE` và vai trò của `CHECK` khi dữ liệu được ghi trực tiếp vào database.

### 2026-12-17 - Duyệt ERD và API contract

- Đã lưu thiết kế đã duyệt trong `docs/ERD.md` và `docs/API_CONTRACT.md`. Đồng bộ quy tắc đã chốt vào `docs/PROJECT_SCOPE.md` và cập nhật nhật ký.
- Mỗi tin đại diện cho một đợt tuyển. Ràng buộc duy nhất theo `(job_id, candidate_id)` giữ một đơn mỗi đợt, kể cả khi ứng viên rút đơn hoặc bị từ chối. Đợt sau dùng `jobId` mới.
- `cvUrl` HTTPS bắt buộc trong request nộp đơn và được lưu trong snapshot. Link CV trên hồ sơ vẫn tùy chọn. v0.1 lưu URL và dùng dịch vụ lưu trữ của ứng viên.
- Kiểm tra tài liệu bằng `git diff --check` và đối chiếu liên kết giữa các file. Đợt này chỉ cập nhật tài liệu nên build và test ứng dụng chưa được chạy lại.
- Bước tiếp theo là chuẩn bị schema `users` và triển khai Authentication khi được yêu cầu. Ôn tập khóa duy nhất ghép, snapshot tại thời điểm nộp và giao dịch ghi lịch sử.

### 2026-12-17 - Kiểm tra cuối Project Setup

- Đối chiếu `git ls-remote origin refs/heads/main` với `git rev-parse HEAD`. Cả hai cùng trỏ `498311f`. Working tree sạch trước khi cập nhật nhật ký này.
- Backend chạy `.\mvnw.cmd -B -ntp verify` với JDK 25.0.1, kết nối MySQL 8.0.45 và pass 1 test `contextLoads`. JAR chạy được và trả HTTP 401 khi gửi `GET /` với `Accept: application/json`.
- Frontend chạy `npm.cmd run lint` và `npm.cmd run build` thành công. Vite trả HTTP 200 cho `/src/main.tsx`.
- Chỉ cập nhật `docs/PROGRESS.md`. Shell mặc định vẫn dùng JDK 21 và `contextLoads` cần MySQL cục bộ. Bước tiếp theo là thiết kế ERD và API contract.
- Ôn tập commit hash để đối chiếu local với remote, và ý nghĩa của HTTP 401 từ Spring Security mặc định khi kiểm tra server.

### 2026-12-17 - Project Setup

- Đã sửa `backend/mvnw.cmd` để xử lý `Target` rỗng trên PowerShell, thêm import `.env` và `DB_URL` trong `backend/src/main/resources/application.yaml`, thêm `backend/.env.example`, `README.md` và cập nhật `docs/PROGRESS.md`. Git index chỉ stage việc bỏ theo dõi `backend/.env`.
- Backend chạy `.\mvnw.cmd --version` với JDK 25. Lệnh `.\mvnw.cmd -B -ntp verify dependency:list '-DincludeScope=runtime'` build JAR thành công, 1 test pass, 0 lỗi. Đã xác minh Spring Security 7.2.0, Hibernate 7.4.15.Final và MySQL Connector/J 26.10.0.
- `java -jar target/talenthub-0.0.1-SNAPSHOT.jar` khởi động Tomcat cổng 8080. `GET /` với `Accept: application/json` trả 401 theo Spring Security mặc định. JDBC probe `SELECT 1` trả `1`.
- Frontend chạy `npm.cmd ci --offline --no-audit --no-fund --loglevel=error` trong thư mục tạm từ manifest và lockfile, cài 316 packages. `npm.cmd ls --depth=0`, `npm.cmd run lint`, `npm.cmd run build` thành công trong `frontend/`. Smoke test Vite trả 200 cho `/` và `/src/main.tsx`.
- `git ls-remote --symref origin HEAD refs/heads/main` xác nhận commit đang công bố. Ignore rules đã kiểm tra cho `.env`, `target/`, `node_modules/`, `dist/` và `.idea/`. `backend/.env.example` có thể stage. Commit và push chờ developer thực hiện.
- Ôn tập: `.gitignore` áp dụng cho file chưa được theo dõi. `git rm --cached` cập nhật index và giữ file local. `JAVA_HOME` quyết định JDK Maven dùng. Spring Config Data có thể đọc file cục bộ theo định dạng Properties và `npm ci` cài đúng lockfile.

### 2026-12-17 - initial handoff
- Done/reported: scope agreed; backend/frontend initialized by developer; root gitignore created; initial main pushed (frontend missing from GitHub screenshot).
- Evidence: prior user reports and screenshot only. No local commands or tests executed in this handoff.
- Blocker: frontend tracking and actual runtime/build state need verification.
- Next: finish setup as described above.
- Learning: monorepo, ignored vs tracked files, environment variables, reproducible builds.

### Session entry template (copy for each completed session)
- Date / task:
- Completed (verified vs reported):
- Files changed:
- Decisions / reasons:
- Checks run and results (or not run):
- Blockers / limitations:
- Next concrete task:
- Learning points (2-4):
