# TalentHub v0.1 — ERD

Thiết kế logic đã được duyệt ngày 2026-12-17. Xem schema vật lý của [users](USERS_SCHEMA.md), [jobs](JOBS_SCHEMA.md), [Candidate Profile](CANDIDATE_PROFILE_SCHEMA.md) và [Application Management](APPLICATION_MANAGEMENT_SCHEMA.md), cùng [API contract](API_CONTRACT.md) và [phạm vi](PROJECT_SCOPE.md).

```mermaid
erDiagram
    USERS ||--o| CANDIDATE_PROFILES : has
    USERS ||--o{ JOBS : owns
    USERS ||--o{ APPLICATIONS : submits
    JOBS ||--o{ APPLICATIONS : receives
    CANDIDATE_PROFILES ||--o{ CANDIDATE_SKILLS : selects
    SKILLS ||--o{ CANDIDATE_SKILLS : categorizes
    APPLICATIONS ||--|{ APPLICATION_STATUS_HISTORY : records
    USERS ||--o{ APPLICATION_STATUS_HISTORY : acts
```

## Thực thể và ràng buộc

| Bảng | Dữ liệu và ràng buộc chính |
|---|---|
| `users` | `id`, email chuẩn hóa và duy nhất, `password_hash`, `role` (`CANDIDATE` hoặc `RECRUITER`). Đăng ký công khai tạo candidate. Tài khoản recruiter được tạo sẵn. |
| `candidate_profiles` | `user_id` vừa là khóa chính vừa là khóa ngoại tới `users`. Hồ sơ đủ điều kiện nộp khi có `full_name`, `contact_email` và `professional_title`. Số điện thoại, giới thiệu, kinh nghiệm, học vấn, `cv_url` và `portfolio_url` là tùy chọn. |
| `skills` | Danh mục tạo sẵn, gồm `id` và tên kỹ năng duy nhất. |
| `candidate_skills` | Khóa chính ghép `(profile_id, skill_id)`. `profile_id` trỏ tới `candidate_profiles.user_id` và `skill_id` trỏ tới `skills.id`. Mỗi kỹ năng chỉ xuất hiện một lần trong một hồ sơ. |
| `jobs` | Mỗi `id` là một đợt tuyển. `recruiter_id` xác định chủ tin. Tiêu đề có thể trùng giữa các đợt. Lưu mô tả, yêu cầu, kỹ năng yêu cầu dạng văn bản, địa điểm, cấp độ, loại việc, lương tùy chọn, hạn nộp, trạng thái và thời điểm tạo/cập nhật/đăng. Nếu có cả hai mức lương thì `salary_min <= salary_max`. |
| `applications` | `id`, `job_id`, `candidate_id`, trạng thái, thời điểm nộp và `profile_snapshot` dạng JSON. `UNIQUE(job_id, candidate_id)` giới hạn mỗi ứng viên một đơn trong mỗi đợt tuyển, kể cả sau khi rút đơn hoặc bị từ chối. |
| `application_status_history` | `id`, `application_id`, `actor_id`, `old_status`, `new_status` và `changed_at`. Sự kiện đầu tiên ghi `null → APPLIED`. |

## Vòng đời và quyền truy cập

- **Đợt tuyển.** `DRAFT → PUBLISHED → CLOSED`. Recruiter sửa nội dung tin mình sở hữu khi ở `DRAFT`. Khi đăng, tin cần tiêu đề, mô tả, yêu cầu, địa điểm, cấp độ, loại việc và hạn nộp trong tương lai. Tin đóng hoặc hết hạn dừng nhận đơn mới. Recruiter vẫn xử lý được đơn đã nhận. Khi tuyển lại cùng vị trí, recruiter tạo tin với `jobId` mới.
- **Đơn ứng tuyển.** Recruiter chuyển `APPLIED → SCREENING → INTERVIEW → HIRED`. Từ `APPLIED`, `SCREENING` hoặc `INTERVIEW`, recruiter có thể chuyển sang `REJECTED`, candidate có thể chuyển sang `WITHDRAWN`. Ba trạng thái `HIRED`, `REJECTED` và `WITHDRAWN` là trạng thái cuối. Recruiter chỉ truy cập đơn thuộc tin mình sở hữu. Candidate chỉ truy cập đơn của mình.
- **Snapshot và CV.** Snapshot lưu thông tin hồ sơ, tên kỹ năng và `cvUrl` thực tế gửi khi nộp. Link ở hồ sơ chỉ dùng để điền sẵn. Chỉnh sửa hồ sơ sau đó không đổi snapshot. TalentHub lưu URL, còn file và quyền truy cập do dịch vụ lưu trữ của ứng viên quản lý. Upload file và Cloudinary nằm ngoài phạm vi v0.1.
- **Giao dịch và đồng thời.** Thao tác nộp đơn và đóng tin khóa cùng bản ghi Job. Thao tác đổi trạng thái khóa bản ghi Application rồi kiểm tra lại trạng thái. Lưu đơn hoặc trạng thái mới cùng sự kiện lịch sử trong một giao dịch.
