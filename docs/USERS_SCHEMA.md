# TalentHub v0.1 — Schema vật lý bảng users

Thiết kế đã được duyệt ngày 2026-12-17. Xem [ERD](ERD.md) và [API contract](API_CONTRACT.md).

Bảng dùng MySQL 8, engine `InnoDB` và charset `utf8mb4`. Cả sáu cột đều `NOT NULL`.

| Cột | Kiểu MySQL | Ràng buộc và mục đích |
|---|---|---|
| `id` | `BIGINT` có dấu | Khóa chính, `AUTO_INCREMENT`. Tương ứng với `Long` trong Java. Các khóa ngoại trỏ tới cột này dùng cùng kiểu. |
| `email` | `VARCHAR(254)` | Ràng buộc `UNIQUE` tên `uk_users_email`. Dùng collation `utf8mb4_0900_as_ci` để so sánh email không phân biệt hoa thường. |
| `password_hash` | `VARCHAR(255)` | Lưu chuỗi băm do Spring Security `PasswordEncoder` tạo, gồm tiền tố định dạng nếu encoder sử dụng. |
| `role` | `VARCHAR(16)` | Dùng collation `utf8mb4_0900_bin` để `CHECK` chỉ chấp nhận đúng `CANDIDATE` hoặc `RECRUITER`. |
| `created_at` | `DATETIME(6)` | Thời điểm tạo tài khoản. Backend ghi theo UTC. |
| `updated_at` | `DATETIME(6)` | Backend ghi theo UTC. Khi tạo tài khoản, giá trị bằng `created_at`. Cập nhật khi dữ liệu tài khoản thay đổi. |

## Quy tắc Authentication

- Backend bỏ khoảng trắng ở hai đầu và chuyển email về chữ thường khi đăng ký, đăng nhập và tạo tài khoản recruiter. Nếu hai request đăng ký cùng email đến đồng thời, `uk_users_email` giữ một tài khoản và backend trả `409` cho request trùng.
- Backend gán `CANDIDATE` khi đăng ký công khai. Tài khoản tạo sẵn dành cho recruiter được gán `RECRUITER`.
- Khi đăng nhập, `PasswordEncoder` đối chiếu mật khẩu gửi lên với chuỗi băm đã lưu. `GET /me` trả `id`, `email` và `role`.
