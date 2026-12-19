# Phần mềm Quản lý Người bệnh Ngoại trú (EMR v4.0 SQLite) — Bệnh viện Phổi Thanh Hóa

Hệ thống quản lý hồ sơ bệnh án ngoại trú chuyên khoa Phổi (**Lao phổi, COPD, Hen phế quản, Hô hấp tổng quát / Hậu lao**), thiết kế theo phong cách **Giao diện phẳng (Flat UI) màu xanh lá nhạt** dịu mắt, chuẩn môi trường y tế, lưu trữ bền vững bằng cơ sở dữ liệu **SQLite 3** ngay trên máy tính.

## Tính năng nổi bật

1. **Cơ sở dữ liệu SQLite 3 thật (`data/bv_phoi_thanh_hoa.db`) + Nhật ký Hệ thống (Audit Log)**
   - Lưu trữ dài hạn toàn bộ hồ sơ bệnh án ngoại trú (`outpatients`), danh mục nhân sự phân quyền (`staff_accounts`), thùng rác khôi phục và nhật ký hệ thống (`audit_logs`) bằng module `node:sqlite` tích hợp sẵn.
   - Hỗ trợ **tải trực tiếp file `.db` SQLite**, **xuất Excel (`.csv` UTF-8 chuẩn tiếng Việt)** và **sao lưu/phục hồi JSON**.

2. **Hệ thống Tài khoản & Phân quyền chặt chẽ (RBAC)**
   - 4 vai trò rõ ràng: **Quản trị / ĐD Trưởng (`admin`)**, **Bác sĩ Chuyên khoa (`bac_si`)**, **Điều dưỡng Ngoại trú (`dieu_duong`)**, **Tiếp đón & Phân luồng (`tiep_don`)**.
   - **Quản trị viên (`admin`)** có toàn quyền Thêm/Sửa/Khóa/Xóa tài khoản (kèm bàn giao hồ sơ đang phụ trách) và là **vai trò duy nhất được xóa, khôi phục hồ sơ từ Thùng rác hoặc nạp bản sao lưu**.

3. **Tiếp đón, Phân luồng kiểm soát nhiễm khuẩn Lao & Địa chỉ 2 cấp mới (Tỉnh/TP – Xã/Phường)**
   - Áp dụng danh mục địa chỉ hành chính **2 cấp** mới của Việt Nam (**Tỉnh/Thành phố → Xã/Phường**, đã bỏ cấp Huyện), tích hợp sẵn 50 Phường/Xã của Tỉnh Thanh Hóa.
   - Tự động sàng lọc 5 dấu hiệu nghi Lao và điều phối về **PK 01 - Khám Lao (Phân luồng riêng)**.

4. **Trung tâm Quản lý Hồ sơ Bệnh án Ngoại trú (EMR 6+ tab chuyên sâu)**
   - **Chẩn đoán & Phác đồ:** Gợi ý nhanh mã ICD-10 chuyên khoa Phổi (`A15.0`, `J44.1`, `J45.9`...), đơn thuốc ngoại trú, lịch tái khám.
   - **Chăm sóc Điều dưỡng & Tuân thủ:** Theo dõi tỷ lệ tuân thủ thuốc (%), sàng lọc tác dụng phụ thuốc chống Lao/COPD/ICS và bảng kiểm GDSK.
   - **Đánh giá chuyên khoa Phổi:** Lộ trình điều trị **Lao DOTS 6 tháng** (mốc đờm tháng 2, 5, 6), bảng tính điểm **CAT (0–40đ)** cho COPD và **ACT (5–25đ)** cho Hen phế quản.
   - **Cận lâm sàng Phổi:** Soi đờm AFB, GeneXpert MTB/RIF, X-quang ngực, Hô hấp ký (FEV1/FVC), Men gan AST/ALT.
   - **Diễn biến Sinh hiệu:** Biểu đồ đường phẳng theo dõi **SpO₂ (%)** (có ngưỡng cảnh báo 94%) và **Cân nặng (kg)** qua các lần tái khám.

5. **Bộ 5 Biểu mẫu & Phiếu khám in chuẩn Bệnh viện Phổi Thanh Hóa**
   1. Tóm tắt Bệnh án Ngoại trú & Phiếu Theo dõi Sinh hiệu
   2. Phiếu Chỉ định Cận lâm sàng Chuyên khoa Phổi
   3. Phiếu Khám & Cấp thuốc Lao Ngoại trú (DOTS — tự tính gợi ý liều theo cân nặng)
   4. Đơn thuốc Ngoại trú & Kế hoạch Hành động COPD / Hen phế quản (3 vùng Xanh – Vàng – Đỏ)
   5. Giấy Hẹn Tái khám Chuyên khoa Phổi

---

## Xem thử trực tuyến & Cách chạy trên máy tính

### 1. Xem thử nhanh trên Web (GitHub Pages — không cần cài đặt)
👉 **https://khanhtrq.github.io/bvpth/**  
*(Dành để xem thử giao diện, test phân quyền và 5 biểu mẫu in trên mọi máy tính/điện thoại; dữ liệu mẫu lưu độc lập trên trình duyệt của từng người xem.)*

### 2. Chạy thật với Cơ sở dữ liệu SQLite trên Windows (Nhấn đúp chuột)
Yêu cầu: **Node.js 22.5+** (khuyến nghị Node.js 24/26 có sẵn `node:sqlite`).

- **Cách nhanh nhất (Windows):** Tải thư mục dự án về và nhấn đúp chuột vào tệp **`Khoi_Dong_Phan_Mem.bat`**. Phần mềm sẽ tự cài thư viện (nếu lần đầu), chạy SQLite API + giao diện Web và tự mở trình duyệt tại `http://localhost:5173/`.
- **Chạy nhiều máy chung 1 CSDL SQLite trong mạng LAN/Wifi nội bộ Khoa:** Khi khởi động, cửa sổ đen sẽ hiện địa chỉ **`Mang LAN/Wifi : http://192.168.x.x:5173/`**. Các máy khác của Tiếp đón – Điều dưỡng – Bác sĩ cùng mạng nội bộ chỉ cần mở trình duyệt gõ đúng địa chỉ đó để dùng chung dữ liệu theo thời gian thực!
- **Hoặc chạy bằng dòng lệnh:**

```bash
# 1. Cài đặt thư viện
npm install

# 2. Khởi chạy đồng thời SQLite API (cổng 3001) và Giao diện Web LAN (cổng 5173)
npm run dev
```

Mở trình duyệt truy cập: **http://localhost:5173/**

### Tài khoản mẫu (Mật khẩu mặc định: `123`)
| Tên đăng nhập | Họ tên | Vai trò |
| :--- | :--- | :--- |
| `admin` | ĐD. Khánh Trịnh | Quản trị / ĐD Trưởng (Toàn quyền + Xóa/Khôi phục hồ sơ) |
| `dieuduong1` | ĐD. Nguyễn Thị Lan | Điều dưỡng Ngoại trú |
| `dieuduong2` | ĐD. Lê Văn Dũng | Điều dưỡng Ngoại trú |
| `bacsi1` | BS.CKI Nguyễn Văn Hùng | Bác sĩ Chuyên khoa |
| `bacsi2` | BS.CKII Trần Minh Đức | Bác sĩ Chuyên khoa |
| `tiepdon1` | CN. Lê Thị Mai | Tiếp đón & Phân luồng |
