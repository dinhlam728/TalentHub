# TalentHub v0.1 — API contract

Thiết kế đã được duyệt ngày 2026-12-17. Xem [ERD](ERD.md) và [phạm vi](PROJECT_SCOPE.md).

Tiền tố chung là `/api/v1`. API xác định danh tính và vai trò từ token. Quyền truy cập đơn của recruiter được xác định qua chủ sở hữu tin tuyển dụng.

## Endpoint

| Quyền | Endpoint | Hợp đồng |
|---|---|---|
| Công khai | `POST /auth/register`, `POST /auth/login` | Nhận `email`, `password`. Đăng ký tạo tài khoản candidate. Đăng nhập trả JWT. |
| Đã đăng nhập | `GET /me` | Trả `id`, `email`, `role`. Logout xóa token ở client. |
| Công khai | `GET /jobs`, `GET /jobs/{jobId}` | Trả tin `PUBLISHED` còn hạn. Danh sách hỗ trợ tìm kiếm `q` và lọc theo `location`, `experienceLevel`, `employmentType`. |
| Recruiter | `GET /recruiter/jobs`, `POST /recruiter/jobs` | Liệt kê tin mình sở hữu và tạo đợt tuyển mới. Tạo thành công trả `201` cùng `jobId` mới, trạng thái ban đầu `DRAFT`. |
| Recruiter | `GET /recruiter/jobs/{jobId}`, `PATCH /recruiter/jobs/{jobId}` | Xem tin mình sở hữu. Chỉ sửa nội dung khi tin ở `DRAFT`. |
| Recruiter | `POST /recruiter/jobs/{jobId}/publish`, `POST /recruiter/jobs/{jobId}/close` | Đăng hoặc đóng tin mình sở hữu theo vòng đời của đợt tuyển. |
| Candidate | `GET /me/profile`, `PUT /me/profile`, `GET /skills` | Xem hoặc lưu hồ sơ của mình và đọc danh mục kỹ năng. `PUT` nhận thông tin hồ sơ, `skillIds` và `cvUrl` tùy chọn để điền sẵn. |
| Candidate | `POST /jobs/{jobId}/applications` | Nhận `cvUrl` bắt buộc. Tạo thành công trả `201` cùng `id`, `jobId`, `status` là `APPLIED` và `appliedAt`. |
| Candidate | `GET /me/applications`, `GET /me/applications/{applicationId}`, `POST /me/applications/{applicationId}/withdraw` | Liệt kê, xem và rút đơn của mình. Chi tiết trả snapshot và lịch sử. |
| Recruiter | `GET /recruiter/applications`, `GET /recruiter/applications/{applicationId}`, `PATCH /recruiter/applications/{applicationId}/status` | Chỉ truy cập đơn thuộc tin mình sở hữu. Danh sách lọc theo `jobId` và `status`. Chi tiết trả snapshot và lịch sử. `PATCH` nhận `status` đích. |

## Nộp đơn

- Body phải có `cvUrl` là URL HTTPS hợp lệ, kể cả khi hồ sơ đã có link. Client có thể điền sẵn và cho ứng viên chọn link khác. Backend kiểm tra định dạng và lưu đúng link đã gửi vào `profile_snapshot.cvUrl`.
- Candidate cần có họ tên, email liên hệ và chức danh. Tin phải ở `PUBLISHED` và còn hạn để nhận đơn mới.
- Với request hợp lệ, nếu đã có đơn cho cặp `jobId` và candidate hiện tại thì trả `409` với code `ALREADY_APPLIED`, kể cả khi đơn đã ở `WITHDRAWN` hoặc `REJECTED`.
- Ví dụ, nộp lại vào `101` trả `409`. Nộp vào tin `152` có cùng chức danh có thể trả `201` nếu đợt mới còn mở, hồ sơ đủ điều kiện và link CV hợp lệ. Mỗi đơn giữ snapshot và lịch sử riêng.
- `cvUrl` dài tối đa 2.048 ký tự. Thiếu hoặc sai định dạng trả `400 VALIDATION_ERROR` kèm `fieldErrors.cvUrl`. Tin nháp hoặc không tồn tại trả `404 JOB_NOT_FOUND`. Tin đóng hoặc hết hạn trả `409 JOB_NOT_ACCEPTING_APPLICATIONS`. Hồ sơ chưa tồn tại hoặc chưa đủ dữ liệu trả `409 PROFILE_INCOMPLETE`.
- Snapshot giữ các trường hồ sơ và `skills` là danh sách tên kỹ năng tại lúc nộp, cùng `cvUrl` từ request. Sự kiện đầu tiên dùng ID ứng viên làm `actor_id` và cùng thời điểm với `appliedAt`.

## Danh sách và chi tiết đơn

- `GET /me/applications` trả các đơn của ứng viên hiện tại. `GET /recruiter/applications` trả các đơn thuộc tin của recruiter hiện tại và hỗ trợ hai bộ lọc tùy chọn `jobId` và `status`. Nếu không có đơn nào trong phạm vi sở hữu khớp bộ lọc, API trả `200` với `items: []`.
- Mỗi mục danh sách gồm `id`, `jobId`, `jobTitle`, `status` và `appliedAt`. `jobTitle` lấy từ tin tuyển dụng, kể cả khi tin đã đóng hoặc hết hạn. Danh sách Recruiter trả thêm `candidateName` từ `profile_snapshot.fullName` tại thời điểm nộp đơn. Danh sách sắp theo `appliedAt` giảm dần, dùng `id` giảm dần khi trùng thời điểm.
- Hai API chi tiết trả `id`, `jobId`, `jobTitle`, `status`, `appliedAt`, `profileSnapshot` và `history`. `jobTitle` lấy từ tin tuyển dụng, kể cả khi tin đã đóng hoặc hết hạn. Mỗi sự kiện có `id`, `actorId`, `oldStatus`, `newStatus` và `changedAt`. Lịch sử sắp theo `changedAt` rồi `id` tăng dần. Đơn ngoài quyền truy cập hoặc không tồn tại đều trả `404 APPLICATION_NOT_FOUND`. Đơn đã nộp vẫn xem được sau khi tin đóng hoặc hết hạn.

## Rút đơn và chuyển trạng thái

- `POST /me/applications/{applicationId}/withdraw` không cần body. Ứng viên có thể chuyển đơn của mình từ `APPLIED`, `SCREENING` hoặc `INTERVIEW` sang `WITHDRAWN`.
- `PATCH /recruiter/applications/{applicationId}/status` nhận JSON có `status` đích. Recruiter quản lý đơn thuộc tin mình sở hữu và có thể chuyển `APPLIED → SCREENING → INTERVIEW → HIRED` từng bước, hoặc chuyển từ `APPLIED`, `SCREENING`, `INTERVIEW` sang `REJECTED`.
- Cả hai thao tác trả `200` với `id`, `jobId`, `status` đã cập nhật và `appliedAt`. Mỗi lần chuyển thành công thêm một sự kiện lịch sử với người thực hiện và thời điểm thay đổi trong cùng giao dịch. Đơn vẫn có thể được xử lý sau khi tin đóng hoặc hết hạn.
- Đơn không tồn tại hoặc ngoài quyền truy cập trả `404 APPLICATION_NOT_FOUND`. Bước chuyển không hợp lệ trả `409 INVALID_APPLICATION_STATE`, bao gồm thao tác lặp lại và mọi chuyển đổi từ `HIRED`, `REJECTED` hoặc `WITHDRAWN`. Body hợp lệ nhưng thiếu `status` hoặc dùng tên không hợp lệ trả `400 VALIDATION_ERROR` với `fieldErrors.status`.

## Phân trang và lỗi

- Danh sách dùng `page` bắt đầu từ `0` và `size` mặc định `20`, tối đa `100`. Response gồm `items`, `page`, `size`, `totalItems` và `totalPages`. Danh sách tin công khai hỗ trợ `sort` và mặc định hiển thị tin mới đăng trước.
- Response lỗi có `code`, `message` và `fieldErrors` khi lỗi gắn với trường cụ thể.

| HTTP | Khi nào dùng |
|---|---|
| `400` | Dữ liệu request không hợp lệ, gồm thiếu `cvUrl` hoặc URL sai định dạng. |
| `401` | Thiếu token hoặc token không hợp lệ. |
| `403` | Vai trò không được phép gọi endpoint. |
| `404` | Tài nguyên không tồn tại hoặc nằm ngoài quyền truy cập. |
| `409` | Email trùng, đã có đơn cho cùng đợt, hồ sơ chưa đủ điều kiện, tin đã đóng hoặc hết hạn, hoặc chuyển trạng thái sai. |

## Authentication v0.1

- `POST /auth/register` trả `201` với `id`, `email` và `role`. Email được bỏ khoảng trắng ở hai đầu và chuyển về chữ thường. Mật khẩu đăng ký có từ 15 đến 128 ký tự. Email trùng trả `409 EMAIL_ALREADY_REGISTERED`.
- `POST /auth/login` trả `200` với `accessToken`, `tokenType` là `Bearer` và `expiresIn` là `3600` giây. Sai email hoặc mật khẩu đều trả `401 INVALID_CREDENTIALS`.
- `GET /me` nhận header `Authorization: Bearer <accessToken>`. Token hợp lệ trả `200` với `id`, `email` và `role`.
- Backend đọc `JWT_SECRET` từ môi trường hoặc `backend/.env`. Giá trị là Base64 của ít nhất 32 byte ngẫu nhiên. Trong PowerShell có thể tạo bằng `[Convert]::ToBase64String([System.Security.Cryptography.RandomNumberGenerator]::GetBytes(32))`, rồi lưu kết quả trong `backend/.env` trên máy.
- Để tạo tài khoản recruiter ban đầu, đặt cả `RECRUITER_EMAIL` và `RECRUITER_PASSWORD` trước khi khởi động backend. Tài khoản recruiter đã có được giữ nguyên khi khởi động lại. Email trùng với candidate làm khởi động thất bại để bảo toàn vai trò của tài khoản đó.

## Job Management v0.1

- `POST /recruiter/jobs` cần `title`. Có thể nhập thêm `description`, `requirements`, `requiredSkills`, `location`, `experienceLevel`, `employmentType`, `salaryMin`, `salaryMax` và `deadlineAt`. Lương là số nguyên VND/tháng. Hạn nộp nhận thời điểm ISO 8601 có múi giờ.
- `PATCH /recruiter/jobs/{jobId}` nhận các trường cần sửa. Bỏ qua trường để giữ giá trị cũ hoặc gửi `null` để xóa giá trị tùy chọn trong bản nháp. `jobId`, chủ tin và trạng thái do server quản lý.
- Recruiter tạo tin nhận `201`. Sửa, đăng và đóng tin trả `200` cùng dữ liệu tin sau thao tác. Tin nằm ngoài quyền sở hữu trả `404 JOB_NOT_FOUND`. Thao tác sai trạng thái trả `409 INVALID_JOB_STATE`. Đăng tin còn thiếu trường hoặc có hạn nộp không hợp lệ trả `409 JOB_NOT_READY` kèm `fieldErrors`.
- `GET /jobs` dùng `q` để tìm chuỗi trong tiêu đề, mô tả, yêu cầu và kỹ năng. `location` lọc theo chuỗi địa điểm. Cả hai so sánh không phân biệt hoa thường. `experienceLevel` và `employmentType` lọc theo mã chính xác.
- Public sort dùng `sort=publishedAt,desc`, mặc định tin mới đăng trước. Các trường cho phép là `publishedAt`, `deadlineAt` và `title` với chiều `asc` hoặc `desc`. `jobId` làm tiêu chí phụ cùng chiều. Danh sách recruiter mặc định theo `updatedAt` rồi `jobId`, từ mới đến cũ. API trả `400` nếu offset vượt phạm vi JPA hỗ trợ.

## Candidate Profile v0.1

- `GET /me/profile` trả `200` với hồ sơ của ứng viên hiện tại, hoặc `404 PROFILE_NOT_FOUND` khi ứng viên chưa lưu hồ sơ.
- `PUT /me/profile` trả `201` khi tạo lần đầu và `200` khi thay thế hồ sơ. Body nhận `fullName`, `contactEmail`, `professionalTitle`, `phone`, `summary`, `experience`, `education`, `cvUrl`, `portfolioUrl` và `skillIds`. Các trường văn bản tùy chọn, giá trị bỏ qua hoặc để trống sẽ được lưu là `null`. `cvUrl` nếu có phải là HTTPS, còn `portfolioUrl` chấp nhận HTTP hoặc HTTPS.
- `skillIds` là mảng ID dương và bắt buộc có trong `PUT`. Gửi `[]` để bỏ toàn bộ kỹ năng. ID trùng được gộp, ID không tồn tại trả `400 VALIDATION_ERROR` với `fieldErrors.skillIds`. Response hồ sơ trả các trường đã lưu, `skillIds` theo thứ tự tăng dần, `createdAt` và `updatedAt` theo UTC.
- `GET /skills` trả danh mục phân trang với mỗi mục gồm `id` và `name`, sắp theo tên rồi ID. Ứng viên có thể đọc danh mục trước khi tạo hồ sơ.
