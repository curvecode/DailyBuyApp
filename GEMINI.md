# Gemini / Google AI Studio Agent Instructions

Chỉ dẫn tự động dành cho mô hình Gemini khi làm việc trên dự án **Minimalist Shop Admin**.

---

## 1. Nguồn Tham Chiếu Kiến Trúc (Architecture Reference)
Đọc và tuân thủ tuyệt đối các sơ đồ Mermaid và kiến trúc trong:
👉 `ARCHITECTURE.md`

---

## 2. Nguyên Tắc Cốt Lõi (Core Principles)
1. **Zero-Flash Auth Guard**:
   - Sử dụng `setupPageWithAuth(...)` từ `/src/js/layout.ts` cho toàn bộ các trang.
   - Giữ nguyên cơ chế session cache trong `AuthService` (`msa_auth_session_cache_v2`) để khôi phục trạng thái đăng nhập tức thì (0ms), không gây nhấp nháy màn hình khóa khi chuyển tab.
   - Không hiển thị icon ổ khóa ở bottom navigation tabs; chỉ làm mờ (`opacity-30`) và vô hiệu hóa click (`pointer-events-none`).

2. **Bảo Toàn Phạm Vi Shop (Shop Scoping)**:
   - Mọi sản phẩm (`Product`) và đơn hàng (`Order`) bắt buộc phải có trường `shopId`.
   - Lọc dữ liệu chính xác theo `item.shopId === ctx.shopId`. Không hiển thị sản phẩm của shop khác trong phiên của người dùng.

3. **Giao Diện Tối Giản (Minimalist UI)**:
   - Tailwind CSS v4.
   - Nền sáng nhẹ nhàng (`bg-neutral-50`), thẻ trắng bo tròn mềm mại (`rounded-3xl border border-black/5`), không dùng hiệu ứng gradient tím/xanh hay bóng phát sáng lòe loẹt.
   - Toàn bộ giao diện bằng tiếng Việt chuẩn.

4. **Kiểm Thử & Build**:
   - Chạy `npm run lint` và `npm run build` trước khi hoàn thành bất kỳ lượt tương tác nào.

5. **Đồng Bộ Tài Liệu Định Kỳ (Documentation Sync)**:
   - Khi có bất kỳ thay đổi nào liên quan đến chức năng, luồng màn hình hoặc kiến trúc hệ thống, bắt buộc phải cập nhật ngay vào `ARCHITECTURE.md` và đồng bộ tới các file tài liệu AI (`AGENTS.md`, `GEMINI.md`, `.claude/CLAUDE.md`, `.cursor/rules/minimalist-shop.mdc`, `.github/copilot-instructions.md`).

6. **Tương Thích GitHub Pages (`appUrl`)**:
   - Mọi liên kết chuyển trang nội bộ phải dùng `appUrl(...)` từ `/src/js/layout.ts` (dựa trên `import.meta.env.BASE_URL`) để tương thích cả root `/` và subpath `/<repo-name>/` khi deploy qua `.github/workflows/deploy.yml`.
