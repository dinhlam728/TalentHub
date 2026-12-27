# TalentHub — Lộ trình phát triển và ôn tập SBA301

**Duyệt ngày 27/12/2026.** Nền tảng hiện tại là v0.1.1 và ba giai đoạn refactor đã vào `main`. Tiến độ thực tế được ghi trong [PROGRESS.md](PROGRESS.md). Các phiên bản từ v0.2.0 trở đi là kế hoạch.

**Điểm tiếp tục** — Ôn tập trên mã nguồn hiện tại. Khi quay lại phát triển, bắt đầu bằng **v0.2.0 F01 — Clone Job**. Trước khi viết code, chốt quyền sao chép, trạng thái tin nguồn, trường giữ lại và trường đặt lại, API và tiêu chí kiểm thử.

## Phạm vi và thứ tự ưu tiên

TalentHub phục vụ một doanh nghiệp đến hết v1.0.0. [PROJECT_SCOPE.md](PROJECT_SCOPE.md) mô tả phạm vi v0.1. Với các phiên bản sau, dùng lộ trình này thay cho dự kiến cũ ở cuối tài liệu đó. Multi-company và AI được dời sang nhóm nghiên cứu sau v1.0.0.

| Phiên bản | Mục tiêu | Ước tính | Mức ưu tiên |
|---|---|---:|---|
| v0.1.1 | Core ATS và nền tảng để ôn tập | Đã phát hành | Mốc tham chiếu |
| v0.2.0 | Quản lý tuyển dụng nâng cao | 15–22 giờ | Ưu tiên hiện tại |
| v0.3.0 | Trải nghiệm ứng viên và quản lý CV | 16–24 giờ | Ưu tiên hiện tại |
| v0.4.0 | Lịch và đánh giá phỏng vấn | 24–36 giờ | Phát triển tiếp |
| v0.5.0 | Quản lý đề nghị nhận việc | 18–26 giờ | Phát triển tiếp |
| v0.6.0 | Báo cáo tuyển dụng | 12–20 giờ | Hoàn thiện portfolio |
| v1.0.0 | Hoàn thiện và triển khai ATS cho một doanh nghiệp | 20–30 giờ | Hoàn thiện portfolio |

Ước tính gồm thiết kế, đọc hiểu code, review và kiểm thử với AI hỗ trợ. Ưu tiên đến v0.3.0 trong giai đoạn học hiện tại để còn thời gian cho WareMap và TicketFlow. Đánh giá lại khối lượng sau mỗi phiên bản.

Giữ Layered Monolith, Package by Feature, Spring Boot, MySQL và React TypeScript. Tận dụng module sẵn có cho tính năng nhỏ. Khi nghiệp vụ đủ lớn, có thể tách thêm module phỏng vấn, offer và báo cáo. Chọn công nghệ theo nhu cầu thực tế.

## v0.2.0 — Recruitment Management

Giúp Recruiter mở đợt tuyển mới, theo dõi chỉ tiêu và xử lý đơn nhanh hơn.

| ID | Tính năng | Phạm vi | Ưu tiên |
|---|---|---|---|
| F01 | Clone Job | Sao chép nội dung và yêu cầu từ tin mình quản lý. Tạo ID mới ở trạng thái `DRAFT`, đặt lại hạn nộp và thời điểm đăng. Đơn và lịch sử thuộc đợt cũ. | Cao |
| F02 | Headcount | Khai báo chỉ tiêu, đếm đơn `HIRED`, hiển thị tiến độ và cảnh báo khi đạt chỉ tiêu. Recruiter chủ động đóng tin. | Cao |
| F03 | Internal Notes | Thêm, xem, sửa và xóa ghi chú theo đơn. Lưu người tạo và thời gian tạo, cập nhật. Chỉ Recruiter quản lý đơn được truy cập. | Cao |
| F04 | Advanced Application Search | Tìm tên trong snapshot, chọn tin bằng giao diện tìm kiếm, kết hợp trạng thái, khoảng ngày nộp, sắp xếp và phân trang. | Cao |
| F05 | Rejection Reason | Ghi nhận lý do từ chối nội bộ, tách khỏi nội dung Candidate nhìn thấy. | Cao |
| F06 | Job Preview | Xem trước tin nháp theo cách trình bày của trang công khai, giới hạn quyền xem theo chủ tin. | Thấp |

**Tình huống kiểm thử chính** — Ứng viên đã rút đơn hoặc bị từ chối ở tin 101. Nộp lại vào 101 trả `409 ALREADY_APPLIED`. Sao chép thành tin 152, đặt hạn mới và đăng. Cùng ứng viên có thể nhận `201` nếu hồ sơ và CV hợp lệ. Mỗi đợt có lịch sử riêng.

**Cần chốt khi thiết kế** — Trạng thái tin nào cho phép sao chép, cách xử lý tin cũ thiếu chỉ tiêu và trường hợp tuyển vượt chỉ tiêu. Phương án ban đầu cho phép tin cũ để trống chỉ tiêu.

**Thực hành** — CRUD, DTO, quyền sở hữu, JPA Auditing, JPQL, Specification, truy vấn tổng hợp, migration có dữ liệu cũ, `EXPLAIN` cơ bản, form dùng lại và cập nhật cache. Mục tiêu là tự thiết kế được một chức năng có phân quyền, tìm kiếm và phân trang bằng stack hiện tại.

## v0.3.0 — Candidate Experience & CV Management

| ID | Tính năng | Phạm vi | Ưu tiên |
|---|---|---|---|
| F01 | Saved Jobs | Lưu, bỏ lưu và xem danh sách cá nhân. Mỗi cặp ứng viên–tin có tối đa một bản ghi. Giữ tin đã đóng hoặc hết hạn kèm trạng thái. Ứng viên tự quyết định bỏ lưu sau khi nộp. | Cao |
| F02 | CV Upload | Ban đầu nhận PDF tối đa 5 MB, lưu file ở vùng riêng và metadata trong MySQL. Kiểm tra quyền tải xuống. | Cao |
| F03 | CV Management | Quản lý một CV mặc định trong hồ sơ và cho phép thay thế. | Cao |
| F04 | Application CV Snapshot | Giữ đúng tài liệu đã nộp cho từng đơn. Tiếp tục đọc được `cvUrl` của các đơn cũ. | Cao |
| F05 | Change Password | Xác minh mật khẩu hiện tại, đổi mật khẩu và yêu cầu đăng nhập lại. Chốt cách xử lý JWT đã cấp trước khi triển khai. | Trung bình |
| F06 | Applied Job Indicator | Hiển thị dấu hiệu đã nộp đơn cho tin đang xem, kể cả khi đã rút hoặc bị từ chối. | Trung bình |

**Tình huống kiểm thử chính** — Nộp CV A cho đợt 101, đổi CV mặc định sang B rồi nộp đợt 152. Recruiter xem đơn của đợt 101 vẫn mở được A, đơn đợt 152 mở B. Đây là yêu cầu đối với file do TalentHub quản lý. Với link cũ, hệ thống chỉ lưu được URL đã gửi.

**Thực hành** — Entity trung gian có ngày lưu, ràng buộc duy nhất, idempotency, `MultipartFile`, Java File API, FormData, Blob và optimistic update. Học cách xử lý khi ghi file thành công nhưng lưu database thất bại. Bắt đầu với lưu trữ local có kiểm soát quyền.

## v0.4.0 — Interview Management

Một đơn có thể có nhiều buổi phỏng vấn. Recruiter nhập tên từng vòng. Trạng thái đơn phản ánh tiến độ tuyển dụng, trạng thái lịch phản ánh từng cuộc hẹn.

| ID | Tính năng | Ưu tiên |
|---|---|---|
| F01–F04 | Đặt lịch, xác nhận hoặc từ chối lời mời, đổi lịch và hủy lịch | Cao |
| F05 | Ghi nhận kết quả và đánh giá sau phỏng vấn | Cao |
| F06 | Email mời, xác nhận, cập nhật và hủy lịch | Cao |
| F07 | Nhắc lịch qua email | Trung bình |
| F08 | Danh sách lịch theo quyền của Candidate và Recruiter | Cao |

| Trạng thái lịch | Có thể chuyển sang |
|---|---|
| `SCHEDULED` | `CONFIRMED`, `DECLINED`, `CANCELLED`, `COMPLETED`, `NO_SHOW` |
| `CONFIRMED` | `COMPLETED`, `NO_SHOW`, `CANCELLED`. Khi đổi giờ, yêu cầu xác nhận lại. |

- Chỉ đặt lịch cho đơn ở `INTERVIEW`. Hỗ trợ online hoặc trực tiếp. Kiểm tra giờ bắt đầu, kết thúc và giao nhau với lịch đang hiệu lực của cả hai bên trong TalentHub.
- Từ chối một lịch vẫn cho phép ứng viên tiếp tục quy trình. Khi đơn bị rút hoặc từ chối, hủy các lịch chưa diễn ra.
- Ghi nhận `COMPLETED` nếu ứng viên đã tham dự, kể cả khi chưa bấm xác nhận. Dùng `NO_SHOW` cho trường hợp vắng mặt.
- Chỉ đánh giá sau khi hoàn thành buổi phỏng vấn. Ghi nhận chuyên môn, giải quyết vấn đề, giao tiếp, nhận xét và đề xuất. Recruiter quyết định chuyển trạng thái đơn riêng.

**Thực hành** — Xây luồng lịch trước, sau đó tích hợp email bằng Spring Mail và Mailpit. Ôn thời gian, múi giờ, truy vấn khoảng giao nhau, giao dịch nhiều thực thể và state machine. Học sự kiện ứng dụng và tác vụ theo lịch khi triển khai nhắc lịch.

## v0.5.0 — Offer Management

Recruiter tạo đề nghị gồm vị trí, lương, ngày dự kiến bắt đầu, thời hạn phản hồi và nội dung. Chỉ người có quyền trên đơn mới được xem thông tin lương.

| ID | Tính năng |
|---|---|
| F01–F03 | Recruiter soạn, gửi và Candidate xem offer |
| F04–F05 | Candidate sở hữu đơn chấp nhận hoặc từ chối |
| F06–F08 | Recruiter thu hồi, hệ thống xử lý hết hạn và Recruiter xác nhận tuyển |

**Trạng thái offer** — `DRAFT → SENT`, sau đó có thể chuyển sang `ACCEPTED`, `DECLINED`, `EXPIRED` hoặc `REVOKED`. Mỗi đơn có tối đa một offer chờ phản hồi. Khi cần đổi điều khoản đã gửi, thu hồi và tạo offer mới. Chặn chấp nhận sau hạn.

**Luồng đơn dự kiến** — `APPLIED → SCREENING → INTERVIEW → OFFERED → HIRED`. Từ `OFFERED` có thể chuyển sang `OFFER_DECLINED` hoặc `REJECTED`. Giữ các bước từ chối và rút đơn trước giai đoạn offer. Recruiter chỉ xác nhận `HIRED` sau khi ứng viên chấp nhận. Bảo toàn lịch sử `INTERVIEW → HIRED` đã phát sinh ở các phiên bản trước.

**Cần chốt khi thiết kế** — Đồng bộ trạng thái đơn khi offer hết hạn, bị thu hồi, được gửi lại hoặc ứng viên đổi ý sau khi đồng ý. Làm rõ lúc nào kết thúc quy trình và lúc nào có thể gửi offer mới.

**Thực hành** — Phân quyền, `BigDecimal`, giao dịch, rollback, thời hạn phản hồi và kiểm thử hai thao tác đồng thời. Cân nhắc `@Version` khi cần phát hiện cập nhật xung đột.

## v0.6.0 — Reporting & Analytics

Dashboard theo phạm vi Recruiter quản lý, gồm tin đang tuyển, đơn nhận được, đơn đang xử lý, lịch sắp tới, offer chờ phản hồi, số người đã tuyển và tiến độ chỉ tiêu. Cho phép lọc theo thời gian, theo tin và xuất CSV đúng phạm vi quyền.

- **Current Pipeline** đếm đơn theo trạng thái hiện tại.
- **Historical Funnel** đếm số đơn phân biệt từng đi qua mỗi giai đoạn từ lịch sử. Ví dụ, một đơn đã tuyển vẫn được tính ở các vòng trước mà đơn đã trải qua.

| Chỉ số dự kiến | Cách tính |
|---|---|
| Application-to-Hire Rate | Số đơn được tuyển / tổng số đơn trong nhóm theo dõi |
| Interview-to-Offer Rate | Số đơn từng nhận offer / số đơn từng vào phỏng vấn |
| Offer Acceptance Rate | Số offer được chấp nhận / số offer đã được chấp nhận hoặc từ chối |
| Time to Hire | Thời điểm xác nhận tuyển trừ thời điểm ứng tuyển |
| Headcount Progress | Số người đã tuyển / chỉ tiêu tuyển dụng |

**Cần chốt khi thiết kế** — Định nghĩa nhóm đơn theo dõi, khoảng thời gian, mẫu số bằng 0, tin thiếu chỉ tiêu và cách trình bày dữ liệu trước khi có offer.

**Thực hành** — `GROUP BY`, `HAVING`, `CASE WHEN`, `COUNT DISTINCT`, projection, native query khi cần, index và `EXPLAIN`. Đối chiếu kết quả SQL trên bộ dữ liệu nhỏ trước khi vẽ biểu đồ bằng Recharts hoặc xuất CSV.

## v1.0.0 — Hoàn thiện ATS cho một doanh nghiệp

- Hoàn thiện quên và đặt lại mật khẩu, trạng thái tài khoản và quản lý Recruiter ở mức cơ bản nếu cần.
- Rà soát giao diện responsive, trạng thái tải, dữ liệu trống và xử lý lỗi.
- Kiểm thử hồi quy và E2E các luồng chính. Rà soát JWT, quyền sở hữu, tài liệu tải lên và dữ liệu cá nhân.
- Cập nhật ERD, tài liệu API và quy tắc nghiệp vụ. Thực hành đóng gói, triển khai với Dockerfile, Docker Compose, cấu hình môi trường, logging và sao lưu database.

**Sau v1.0.0** — Đánh giá riêng nhu cầu nhiều doanh nghiệp và hỗ trợ tuyển dụng bằng AI với quyết định cuối cùng thuộc về con người. Redis, Kafka, RabbitMQ, Kubernetes, Elasticsearch, microservices, MongoDB và vector database nằm ngoài phạm vi chính.

## Cách tiếp tục từng tính năng

1. Xác định người dùng, vấn đề cần giải quyết, quyền truy cập, luồng chính và ngoại lệ. Chốt tiêu chí nghiệm thu bằng ví dụ cụ thể.
2. Đối chiếu [ERD](ERD.md) và [API contract](API_CONTRACT.md). Trình phương án dữ liệu, API và xử lý dữ liệu cũ để duyệt trước khi code.
3. Ôn kiến thức liên quan, triển khai từng phần nhỏ từ backend đến frontend, kiểm thử quyền, nghiệp vụ và tích hợp.
4. Review code, giải thích quyết định thiết kế và thử tự sửa một yêu cầu nhỏ. Ghi kết quả thực tế và việc tiếp theo vào [PROGRESS.md](PROGRESS.md).

## Tài liệu nghiệp vụ tham khảo

Các tài liệu dưới đây là ví dụ thực tế từ các ATS khác. Quy tắc của TalentHub được quyết định theo phạm vi từng phiên bản.

- [Greenhouse — Sao chép tin](https://support.greenhouse.io/hc/en-us/articles/360025728372-Copy-an-existing-job), [ghi chú riêng tư](https://support.greenhouse.io/hc/en-us/articles/360031123492-Private-candidate-note) và [lọc ứng viên](https://support.greenhouse.io/hc/en-us/articles/4874727408795-Visual-Candidate-Pipeline).
- [Workable — Nhiều đơn ứng tuyển](https://help.workable.com/hc/en-us/articles/115013695147-How-does-Workable-handle-duplicate-and-or-multiple-applications) và [lịch phỏng vấn](https://help.workable.com/hc/en-us/articles/115013135088-Scheduling-events-overview).
- [Greenhouse — Phiếu đánh giá](https://support.greenhouse.io/hc/en-us/articles/4414777492891-Scorecard-overview), [nhắc lịch](https://support.greenhouse.io/hc/en-us/articles/17435302491547-Candidate-interview-reminders) và [xác nhận tuyển sau offer](https://support.greenhouse.io/hc/en-us/articles/200242039-Mark-a-candidate-as-hired-with-offer-approvals).
- [Greenhouse — Trạng thái hiện tại](https://support.greenhouse.io/hc/en-us/articles/204636805-Current-pipeline-per-job) và [lịch sử qua các vòng](https://support.greenhouse.io/hc/en-us/articles/204636795-Pipeline-history-and-pass-through-rates-report).
