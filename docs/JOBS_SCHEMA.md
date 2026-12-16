# TalentHub v0.1 — Schema vật lý bảng jobs

Thiết kế đã được duyệt ngày 2026-12-17. Xem [ERD](ERD.md), [schema users](USERS_SCHEMA.md) và [API contract](API_CONTRACT.md).

Bảng dùng MySQL 8, engine `InnoDB` và charset `utf8mb4`. Mỗi dòng là một đợt tuyển. Các đợt có thể trùng tiêu đề và dùng `id` riêng.

## Cột và kiểu dữ liệu

| Cột | Kiểu MySQL | Ràng buộc và mục đích |
|---|---|---|
| `id` | `BIGINT` có dấu | Khóa chính, `AUTO_INCREMENT`. |
| `recruiter_id` | `BIGINT` có dấu | `NOT NULL`, khóa ngoại tới `users.id` với `ON DELETE RESTRICT`. Backend kiểm tra vai trò recruiter và quyền sở hữu. |
| `title` | `VARCHAR(200)` | `NOT NULL`. Bắt buộc ngay khi tạo bản nháp. |
| `description`, `requirements` | `TEXT` | Có thể để trống ở bản nháp. Bắt buộc khi đăng. |
| `required_skills` | `TEXT` | Kỹ năng yêu cầu dạng văn bản, tùy chọn. |
| `location` | `VARCHAR(150)` | Địa điểm dạng văn bản. Có thể để trống ở bản nháp, bắt buộc khi đăng. |
| `experience_level` | `VARCHAR(24)` | Bắt buộc khi đăng. `CHECK` giới hạn `ENTRY_LEVEL`, `MID_LEVEL`, `SENIOR`. |
| `employment_type` | `VARCHAR(24)` | Bắt buộc khi đăng. `CHECK` giới hạn `FULL_TIME`, `PART_TIME`, `CONTRACT`, `INTERNSHIP`. |
| `salary_min`, `salary_max` | `DECIMAL(15,0)` | Lương theo VND/tháng, tùy chọn từng mức. Mức đã nhập phải không âm. Khi có cả hai, `salary_min <= salary_max`. |
| `status` | `VARCHAR(16)` | `NOT NULL`, mặc định `DRAFT`. `CHECK` giới hạn `DRAFT`, `PUBLISHED`, `CLOSED`. |
| `deadline_at` | `DATETIME(6)` | Lưu UTC. Có thể để trống ở bản nháp, bắt buộc khi đăng. |
| `published_at` | `DATETIME(6)` | Lưu UTC. Trống ở bản nháp, ghi khi đăng và giữ thời điểm đăng khi đóng tin. |
| `created_at`, `updated_at` | `DATETIME(6)` | `NOT NULL`. Backend ghi UTC theo quy ước của `users`. |

## Điều kiện đăng tin

- Database kiểm tra các trường bắt buộc có giá trị ở `PUBLISHED` và `CLOSED`, gồm mô tả, yêu cầu, địa điểm, cấp độ, loại việc, hạn nộp và thời điểm đăng. Tiêu đề luôn bắt buộc.
- Backend kiểm tra nội dung đã được điền, hạn nộp còn trong tương lai tại thời điểm đăng và chuyển trạng thái theo `DRAFT → PUBLISHED → CLOSED`. Chỉ chủ tin được sửa nội dung khi ở `DRAFT`.
- Truy vấn công khai chỉ trả tin `PUBLISHED` có `deadline_at` lớn hơn thời điểm truy vấn. Đợt tuyển sau dùng một tin mới, dù cùng chức danh.

## Index ban đầu

| Index | Truy vấn chính |
|---|---|
| Khóa chính `id` | Tra cứu chi tiết tin và tham chiếu từ `applications`. |
| `(recruiter_id, updated_at DESC, id DESC)` | Danh sách tin của recruiter, tin vừa cập nhật hiển thị trước. Tiền tố `recruiter_id` phục vụ khóa ngoại. |
| `(status, published_at DESC, id DESC)` | Danh sách công khai, tin mới đăng hiển thị trước. Điều kiện hạn nộp được lọc khi truy vấn. `id` giúp thứ tự ổn định khi trùng giờ đăng. |

Đánh giá các bộ lọc địa điểm, cấp độ và loại việc bằng `EXPLAIN` khi có dữ liệu.
