# Instructions for AI Coding Agents (Gemini, Claude, Codex, Copilot, Cursor)

Tài liệu chỉ dẫn tự động dành cho các trợ lý AI khi làm việc trên dự án **Minimalist Shop Admin**.

---

## 1. Nguồn Tham Chiếu Chính (Single Source of Truth)

Trước khi thực hiện bất kỳ thay đổi nào, bạn **PHẢI** đọc tệp:
👉 `ARCHITECTURE.md` (Tài liệu kiến trúc toàn diện của dự án).

---

## 2. Các Quy Tắc Cốt Lõi (Non-Negotiable Rules)

1. **Xác thực & Điều hướng (Zero-Flash Auth Guard)**:
   - Toàn bộ các trang Web phải sử dụng hàm `setupPageWithAuth(...)` từ `/src/js/layout.ts`.
   - Không tự ý tạo logic lắng nghe Firebase Auth thủ công trên từng trang để tránh hiện tượng nháy màn hình khóa (flash lock screen).
   - Các tab dưới thanh điều hướng khi chưa đăng nhập sẽ làm mờ (`opacity-30`) và chặn click (`pointer-events-none`). Không thêm icon ổ khóa vào tab.

2. **Phân vùng dữ liệu đa cửa hàng (Shop Scoping)**:
   - Dữ liệu `products` và `orders` luôn phải gắn kèm thuộc tính `shopId` của cửa hàng đang đăng nhập.
   - Khi hiển thị danh sách đơn hàng hoặc sản phẩm kho, luôn lọc theo `item.shopId === ctx.shopId`. Tuyệt đối không hiển thị lẫn lộn sản phẩm của shop khác trong cùng một phiên.

3. **Phong cách thiết kế Tối giản (Minimalist UI)**:
   - Sử dụng các class tiện ích của Tailwind CSS v4.
   - Nền sáng trung tính (`bg-neutral-50` hoặc `bg-[#FAFAFA]`), thẻ trắng viền tinh tế (`bg-white rounded-3xl border border-black/5 shadow-[0_8px_32px_rgba(0,0,0,0.04)]`).
   - Giữ ngôn ngữ hiển thị là tiếng Việt chuẩn mực, rõ ràng, dễ hiểu.

4. **Kiểm tra tương thích trước khi kết thúc lượt**:
   - Chạy kiểm tra TypeScript `npm run lint` (`tsc --noEmit`).
   - Đảm bảo bản build production `npm run build` (`vite build`) thành công 100%.

5. **Đồng bộ tài liệu bắt buộc (Mandatory Documentation Sync)**:
   - Bất cứ khi nào có thay đổi liên quan đến chức năng, luồng nghiệp vụ, cấu trúc dữ liệu hoặc kiến trúc hệ thống, bạn **BẮT BUỘC** phải cập nhật ngay vào `ARCHITECTURE.md` và đồng bộ vào các tệp chỉ dẫn AI:
     * `ARCHITECTURE.md` (cập nhật nội dung, sơ đồ Mermaid nếu cần)
     * `AGENTS.md`
     * `GEMINI.md`
     * `.claude/CLAUDE.md`
     * `.cursor/rules/minimalist-shop.mdc`
     * `.github/copilot-instructions.md`
   - Tuyệt đối không để tài liệu bị sai lệch hoặc lạc hậu so với code thực tế.

6. **Điều hướng tương thích GitHub Pages (`appUrl`)**:
   - Mọi đường dẫn chuyển trang trong TypeScript (`index.html`, `orders.html`, `stats.html`, `inventory.html`, `settings.html`) phải dùng hàm `appUrl(...)` từ `/src/js/layout.ts`, không hardcode `/orders.html` để tránh gãy link khi deploy lên subpath GitHub Pages (`/<repo-name>/`).
