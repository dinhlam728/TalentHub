# TalentHub

ATS dành cho một doanh nghiệp, xây dựng để ôn tập SBA301 và thực hành nghiệp vụ tuyển dụng. Xem [phạm vi v0.1](docs/PROJECT_SCOPE.md) và [tiến độ](docs/PROGRESS.md).

## Yêu cầu

- JDK 25. Kiểm tra `java -version` và bảo đảm `JAVA_HOME` trỏ tới JDK 25. Backend dùng Spring Boot 4 và Maven Wrapper.
- Node.js 22.13+ trong nhánh 22 LTS, hoặc Node.js 24 LTS. Frontend dùng React, TypeScript, Vite và npm.
- MySQL 8 đang chạy. Tạo database `talenthub` và cấp quyền truy cập cho tài khoản phát triển.

## Backend

Từ thư mục gốc, mở PowerShell và chạy:

```powershell
cd backend
if (!(Test-Path -LiteralPath .env)) { Copy-Item .env.example .env }
```

Điền `DB_USERNAME`, `DB_PASSWORD` trong `.env` và sửa `DB_URL` nếu dùng địa chỉ khác `localhost:3306/talenthub`. Dùng định dạng Java Properties `KEY=value`, giá trị không cần bọc trong dấu nháy. Spring đọc `.env` theo thư mục chạy, vì vậy đặt working directory là `backend/` khi chạy từ IDE. Có thể cấp các biến qua môi trường của tiến trình thay cho file.

```powershell
.\mvnw.cmd -B -ntp verify
.\mvnw.cmd spring-boot:run
```

Backend chạy ở `http://localhost:8080`. Gửi `GET /` với `Accept: application/json` sẽ nhận HTTP 401 từ Spring Security mặc định. Bài test `contextLoads` hiện cần MySQL vì khởi tạo datasource thật. Hibernate đang dùng `ddl-auto: none`.

## Frontend

Từ thư mục gốc, mở một PowerShell khác và chạy:

```powershell
cd frontend
npm.cmd ci
npm.cmd run lint
npm.cmd run build
npm.cmd run dev
```

Mở địa chỉ Vite in ra, mặc định là `http://localhost:5173`. Dùng `npm ci` để cài theo `package-lock.json`.

## Git

Commit phần khởi tạo trực tiếp trên `main`. Chỉ tạo nhánh khi phát triển tính năng hoặc kiểm thử trước khi gộp vào `main`. Tên nhánh chỉ mô tả công việc, ví dụ `feature/authentication` và `test/application-flow`. Đặt tên commit theo Conventional Commits.

Đưa `backend/.env.example` vào Git và giữ `backend/.env` ở máy cục bộ.
