# Gateway Zalo — bản cập nhật xử lý file

Nguồn: https://github.com/pegasus3009/fine-zalo-gateway, revision `fbb81e1` (1.1.3). Bản này nâng lên 1.1.4, giữ login/QR, kết nối, owner, quyền và MCP; bổ sung xử lý file trong `pushTick` và trạng thái file trong dữ liệu nick trả về chủ.

Đọc hướng dẫn `../fine-zalo-files/README.md`. Hai thư mục phải giữ cạnh nhau. Compose dùng **build từ nguồn đã sửa**, không dùng image `ghcr.io/pegasus3009/fine-zalo-gateway:latest` cũ. Không gắn Docker socket, không đưa secret/credentials vào container OCR. Giữ nguyên project/volume hiện tại để giữ phiên Zalo và không ghi đè dữ liệu tài khoản.

- Tải CDN thật trên VPS, DNS ghim IP và giới hạn streaming; chỉ xử lý những tin gateway đã nhận cho nick đó, không join nhóm hay mở rộng quyền.
- DOC/DOCX/PDF/OCR Việt/ZIP xử lý tại VPS và trả nguyên gốc + chữ; lỗi/dấu MẬT không đưa bytes/chữ lên FINE.
- Kết quả cuối đi qua webhook ký cũ, cache riêng 1 giờ chống OCR lại khi webhook lỗi, xóa ngay sau FINE xác nhận. File đã xử lý không tự replay.
- Webhook FINE không chờ OCR; gateway xử lý trước khi đẩy. Không tự gửi tin Zalo, không gọi AI trong bộ xử lý file.

Kiểm thử: bộ tải/ZIP/OCR thật trên file tạo thử, chuyển DOC cũ, PDF hỗn hợp và HTTP processor; kiểm gateway adapters bằng fixture theo schema thật của javis-zalo. **Chưa xác minh Docker build trên VPS, tải CDN cần phiên thực tế hoặc gửi/nhận nick thật.** Nếu CDN trả 403 hoặc chuyển hướng, lỗi hiển thị rõ; không lấy cookie gửi qua FINE hay mở allowlist tùy ý.