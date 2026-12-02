# Claude Agent Instructions - Minimalist Shop Admin

Tài liệu cấu hình và chỉ dẫn dành riêng cho **Claude Code** và **Anthropic Claude**.

---

## 1. Single Source of Truth
Trước khi thực hiện bất kỳ thao tác đọc hoặc chỉnh sửa code nào, bạn **PHẢI** tham khảo tài liệu kiến trúc toàn diện và sơ đồ Mermaid tại:
👉 `ARCHITECTURE.md`

---

## 2. Lệnh Kiểm Tra Bắt Buộc (Commands)
- **Kiểm tra kiểu TypeScript (Lint)**: `npm run lint` (thực thi `tsc --noEmit`)
- **Đóng gói ứng dụng (Build)**: `npm run build` (thực thi `vite build`)
- **Khởi chạy môi trường Dev**: `npm run dev` (chạy trên cổng 3000)

---

## 3. Quy Tắc Bất Di Bất Dịch (Non-Negotiable Rules)
1. **Zero-Flash Auth Guard**:
   - Tất cả các trang HTML đều phải nạp và chạy qua hàm `setupPageWithAuth(...)` từ `/src/js/layout.ts`.
   - Không tự viết logic lắng nghe Firebase Auth thủ công trên từng trang để tránh hiện tượng nháy màn hình khóa (flash lock screen).
   - Thanh điều hướng khi chưa đăng nhập sẽ tự động làm mờ (`opacity-30`) và chặn click (`pointer-events-none`), không hiển thị icon khóa.

2. **Phân Vùng Đa Cửa Hàng (Shop Scoping)**:
   - Dữ liệu `products` và `orders` luôn phải gắn kèm thuộc tính `shopId` của cửa hàng đang đăng nhập.
   - Khi hiển thị danh sách đơn hàng hoặc sản phẩm kho, luôn lọc theo `item.shopId === ctx.shopId`. Tuyệt đối không hiển thị lẫn lộn sản phẩm của shop khác trong cùng một phiên.

3. **Phong Cách Giao Diện (Minimalist UI)**:
   - Sử dụng các class tiện ích của Tailwind CSS v4.
   - Nền sáng trung tính (`bg-neutral-50`), thẻ trắng viền tinh tế (`bg-white rounded-3xl border border-black/5 shadow-[0_8px_32px_rgba(0,0,0,0.04)]`).
   - Ngôn ngữ giao diện: Tiếng Việt chuẩn mực, rõ ràng, gãy gọn.

4. **Kiểm Tra Build Trước Khi Hoàn Tất**:
   - Đảm bảo `npm run lint` và `npm run build` thành công 100% không có lỗi trước khi kết thúc câu trả lời.

5. **Đồng Bộ Tài Liệu Định Kỳ (Documentation Sync)**:
   - Khi có bất kỳ thay đổi nào liên quan đến chức năng, luồng nghiệp vụ hoặc kiến trúc hệ thống, bắt buộc phải cập nhật ngay vào `ARCHITECTURE.md` và đồng bộ tới các file tài liệu AI (`AGENTS.md`, `GEMINI.md`, `.claude/CLAUDE.md`, `.cursor/rules/minimalist-shop.mdc`, `.github/copilot-instructions.md`).

6. **Điều Hướng GitHub Pages (`appUrl`)**:
   - Luôn sử dụng `appUrl(...)` từ `/src/js/layout.ts` cho mọi `href` hoặc `window.location.href` tới các trang HTML nội bộ để đảm bảo hoạt động đúng với cấu hình `base` động trong `vite.config.ts`.
