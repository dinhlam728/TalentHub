# TalentHub - Progress and handoff

## Trạng thái hiện tại (2026-12-17)

Project Setup đã qua kiểm tra kỹ thuật trên máy local. Cần review, commit và push trực tiếp lên `main`.

| Hạng mục | Trạng thái |
|---|---|
| Backend | Maven 3.10.2, JDK 25.0.1 và Spring Boot 4.2.0 chạy được. Shell mặc định vẫn trỏ JDK 21 nên phiên kiểm tra đặt `JAVA_HOME` và `PATH` riêng. |
| Frontend | React 19.3.1, TypeScript 6.0.3, Vite 8.4.4, Node.js 22.13.0 và npm 10.9.2 đã qua cài đặt từ lockfile, lint, build và HTTP smoke test. |
| MySQL và môi trường | MySQL 8.0.45, mặc định `localhost:3306/talenthub`. Spring đọc `backend/.env` khi chạy trong `backend/`. Kết nối bằng JDBC và `SELECT 1` thành công. |
| Git và ignore | Xác minh trực tiếp `main` trên GitHub ở `c1207a8`. Commit này có `.gitignore` và `backend/.env`, cả hai rỗng. Không có giá trị từ file `.env` trong lịch sử Git quan sát được. Đã stage việc bỏ theo dõi `backend/.env` và xác nhận hash file local giữ nguyên. |
| Theo dõi mã nguồn | Các file setup của backend và frontend đã được stage trên `main`. |
| Tài liệu | Đã có README ở root, `AGENTS.md`, `docs/PROJECT_SCOPE.md` và nhật ký này. |
| ERD, schema, API | Chưa thiết kế hoặc duyệt thiết kế. |
| Authentication, Job, Profile, Application | Chưa triển khai. |

## Việc tiếp theo

Review và commit các file setup trên `main`, push lên GitHub và xác nhận cả backend lẫn frontend đều hiển thị. Hạng mục kỹ thuật kế tiếp là phác thảo ERD và API contract v0.1, ưu tiên khóa ngoại, ràng buộc một hồ sơ trên mỗi cặp candidate/job và dữ liệu snapshot/audit.

## Quyết định và ràng buộc

- Monorepo gồm `backend/`, `frontend/`, `docs/`. Chỉ tách nhánh cho tính năng hoặc kiểm thử trước khi gộp vào `main`. Tên nhánh mô tả công việc, theo dạng `feature/<tính-năng>` hoặc `test/<nội-dung>`. Dùng Conventional Commits. Developer kiểm soát commit và push.
- Giữ TypeScript theo scaffold hiện có. Backend dùng cổng 8080, Vite dùng cổng 5173. Kết nối MySQL dùng `DB_URL` (có mặc định), `DB_USERNAME` và `DB_PASSWORD`.
- Giữ `ddl-auto: none`. `contextLoads` hiện kiểm tra Spring context với MySQL thật ở môi trường local, cần MySQL để chạy `verify`.

## Session log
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
