# TalentHub v0.1 — Schema vật lý Application Management

Thiết kế đã được duyệt ngày 2026-12-17. Xem [ERD](ERD.md), [API contract](API_CONTRACT.md) và [schema Candidate Profile](CANDIDATE_PROFILE_SCHEMA.md).

Hai bảng dùng MySQL 8, engine `InnoDB` và charset `utf8mb4`. Các ID dùng `BIGINT` có dấu, tương ứng với `Long` trong Java. Tất cả khóa ngoại dùng `ON DELETE RESTRICT` để bảo toàn đơn và lịch sử.

## `applications`

| Cột | Kiểu MySQL | Ràng buộc và mục đích |
|---|---|---|
| `id` | `BIGINT` | Khóa chính, `AUTO_INCREMENT`. |
| `job_id` | `BIGINT` | `NOT NULL`, khóa ngoại tới `jobs.id`. Xác định đợt tuyển. |
| `candidate_id` | `BIGINT` | `NOT NULL`, khóa ngoại tới `users.id`. Backend lấy ID ứng viên từ JWT. |
| `status` | `VARCHAR(16)` | `NOT NULL`, mặc định `APPLIED`. Lưu trạng thái hiện tại của đơn. |
| `applied_at` | `DATETIME(6)` | `NOT NULL`. Thời điểm nộp đơn theo UTC. |
| `profile_snapshot` | `JSON` | `NOT NULL`. `CHECK` yêu cầu giá trị là JSON object. Lưu dữ liệu hồ sơ, tên kỹ năng và link CV HTTPS gửi trong request nộp đơn. |

`UNIQUE (job_id, candidate_id)` giới hạn mỗi ứng viên một đơn trên mỗi đợt tuyển. Nộp lại vào đợt `101` trả `409 ALREADY_APPLIED` với request hợp lệ, kể cả khi đơn trước đã `WITHDRAWN` hoặc `REJECTED`. Nộp vào đợt `152` có thể trả `201` nếu đợt mới còn mở và hồ sơ hợp lệ.

Snapshot được tạo khi nộp và giữ nguyên sau khi ứng viên sửa hồ sơ. Link CV tùy chọn ở hồ sơ dùng để điền sẵn. Backend lưu `cvUrl` thực tế gửi khi nộp vào snapshot.

## `application_status_history`

| Cột | Kiểu MySQL | Ràng buộc và mục đích |
|---|---|---|
| `id` | `BIGINT` | Khóa chính, `AUTO_INCREMENT`. Dùng làm tiêu chí phụ khi trùng thời điểm. |
| `application_id` | `BIGINT` | `NOT NULL`, khóa ngoại tới `applications.id`. |
| `actor_id` | `BIGINT` | `NOT NULL`, khóa ngoại tới `users.id`. Lưu ứng viên hoặc recruiter thực hiện thao tác. |
| `old_status` | `VARCHAR(16)` | Trạng thái trước đó. Cho phép `NULL` cho sự kiện nộp đơn. |
| `new_status` | `VARCHAR(16)` | `NOT NULL`. Trạng thái sau thao tác. Sự kiện đầu tiên có giá trị `APPLIED`. |
| `changed_at` | `DATETIME(6)` | `NOT NULL`. Thời điểm ghi sự kiện theo UTC. |

Các cột trạng thái dùng collation `utf8mb4_0900_bin` và `CHECK` giới hạn sáu mã `APPLIED`, `SCREENING`, `INTERVIEW`, `HIRED`, `REJECTED`, `WITHDRAWN`. Trong lịch sử, `CHECK` yêu cầu `old_status` là `NULL` khi `new_status` là `APPLIED`. Các sự kiện còn lại phải có `old_status` khác `NULL` và khác `new_status`.

Màn hình chi tiết đọc `applications.status` để hiển thị trạng thái hiện tại. Lịch sử đọc `old_status`, `new_status` và `changed_at` để hiển thị từng mốc, ví dụ `NULL → APPLIED` hiển thị “Đã nộp đơn” và `APPLIED → SCREENING` hiển thị “Đã nộp → Đang sàng lọc”.

## Index ban đầu

| Bảng | Index | Mục đích |
|---|---|---|
| `applications` | `(candidate_id, applied_at DESC, id DESC)` | Đọc danh sách đơn của ứng viên, mới nhất trước. |
| `applications` | `(job_id, applied_at DESC, id DESC)` | Đọc danh sách đơn theo đợt tuyển, mới nhất trước. Lọc thêm theo `status` trên tập đơn của đợt. |
| `application_status_history` | `(application_id, changed_at, id)` | Đọc lịch sử một đơn theo thứ tự thời gian ổn định. |
| `application_status_history` | `(actor_id)` | Hỗ trợ khóa ngoại tới tài khoản thực hiện thao tác. |

## Nghiệp vụ và giao dịch

- Candidate chỉ đọc và rút đơn của mình. Recruiter chỉ đọc và xử lý đơn của tin mình sở hữu. Backend kiểm tra quyền và áp dụng quy tắc chuyển trạng thái trong ERD.
- Khi nộp đơn, backend khóa cùng hàng `jobs` mà thao tác đóng tin sử dụng, kiểm tra điều kiện ứng tuyển và ghi đơn cùng sự kiện `NULL → APPLIED` trong một giao dịch.
- Khi chuyển trạng thái, backend khóa hàng `applications`, kiểm tra lại trạng thái và ghi trạng thái mới cùng sự kiện lịch sử trong một giao dịch.
