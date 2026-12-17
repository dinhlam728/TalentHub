# TalentHub v0.1 — Schema vật lý Candidate Profile

Thiết kế đã được duyệt ngày 2026-12-17. Xem [ERD](ERD.md), [schema users](USERS_SCHEMA.md) và [API contract](API_CONTRACT.md).

Ba bảng dùng MySQL 8, engine `InnoDB` và charset `utf8mb4`. Các cột ID dùng `BIGINT` có dấu trong MySQL và ánh xạ sang `Long` trong Java.

## `candidate_profiles`

| Cột | Kiểu MySQL | Ràng buộc và mục đích |
|---|---|---|
| `user_id` | `BIGINT` | Khóa chính đồng thời là khóa ngoại tới `users.id`. Dùng ID tài khoản có sẵn, nên mỗi tài khoản có tối đa một hồ sơ. |
| `full_name` | `VARCHAR(120)` | Họ tên, cho phép `NULL` khi lưu hồ sơ chưa đầy đủ. |
| `contact_email` | `VARCHAR(254)` | Email liên hệ, cho phép `NULL`. |
| `professional_title` | `VARCHAR(120)` | Chức danh, cho phép `NULL` khi lưu hồ sơ chưa đầy đủ. |
| `phone` | `VARCHAR(32)` | Số điện thoại, tùy chọn. |
| `summary`, `experience`, `education` | `TEXT` | Giới thiệu, kinh nghiệm và học vấn, đều tùy chọn. |
| `cv_url`, `portfolio_url` | `VARCHAR(2048)` | Link CV điền sẵn và link portfolio, đều tùy chọn. |
| `created_at`, `updated_at` | `DATETIME(6)` | `NOT NULL`. Backend ghi theo UTC. |

## `skills`

| Cột | Kiểu MySQL | Ràng buộc và mục đích |
|---|---|---|
| `id` | `BIGINT` | Khóa chính, `AUTO_INCREMENT`. |
| `name` | `VARCHAR(100)` | `NOT NULL`, `UNIQUE`. Collation so sánh không phân biệt hoa thường để `Java` và `java` được xem là trùng tên. |

Migration V3 sẽ thêm danh mục kỹ năng ban đầu.

## `candidate_skills`

| Cột | Kiểu MySQL | Ràng buộc và mục đích |
|---|---|---|
| `profile_id` | `BIGINT` | `NOT NULL`, khóa ngoại tới `candidate_profiles.user_id`. |
| `skill_id` | `BIGINT` | `NOT NULL`, khóa ngoại tới `skills.id`. |

Khóa chính ghép `(profile_id, skill_id)` bảo đảm mỗi kỹ năng chỉ xuất hiện một lần trong một hồ sơ và hỗ trợ tra cứu theo hồ sơ. Index riêng trên `skill_id` hỗ trợ khóa ngoại và tra cứu theo kỹ năng.

## Quy tắc lưu và đọc hồ sơ

- Các endpoint hồ sơ và danh mục kỹ năng yêu cầu vai trò `CANDIDATE`. Backend lấy `user_id` từ JWT để truy cập hồ sơ của ứng viên hiện tại.
- `GET /api/v1/me/profile` trả `404` nếu chưa có hồ sơ. `PUT /api/v1/me/profile` tạo hồ sơ lần đầu hoặc thay thế hồ sơ hiện tại.
- `GET /api/v1/skills` trả danh mục kỹ năng để ứng viên chọn. Khi lưu, `skillIds: []` xóa toàn bộ liên kết kỹ năng của hồ sơ. ID kỹ năng không tồn tại trả `400`. Hồ sơ và danh sách kỹ năng được lưu trong cùng giao dịch.
- Ứng viên có thể lưu hồ sơ chưa đầy đủ. Khi nộp đơn, backend yêu cầu họ tên, email liên hệ và chức danh. `cvUrl` từ hồ sơ có thể điền sẵn vào form. Request ứng tuyển vẫn phải gửi `cvUrl` là URL HTTPS hợp lệ.
