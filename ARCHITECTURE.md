# Minimalist Shop Admin - Architecture & Technical Documentation

Tài liệu thiết kế kiến trúc, tổ chức hệ thống và danh mục chức năng của ứng dụng **Minimalist Shop Admin**. Tài liệu này được thiết kế để làm nguồn tham chiếu tiêu chuẩn (Single Source of Truth) cho các lập trình viên và các mô hình AI (Google AI Studio / Gemini, Claude, OpenAI / Codex, GitHub Copilot, Cursor).

---

## 1. Sơ Đồ Kiến Trúc Tổng Thể (System Architecture)

```mermaid
graph TD
    subgraph Client_Browser["Trình Duyệt Người Dùng (Client MPA)"]
        subgraph Pages["5 Giao Diện Trang (Multi-Page Apps)"]
            P1["index.html<br/>(Tạo Đơn / POS)"]
            P2["orders.html<br/>(Quản Lý Đơn)"]
            P3["stats.html<br/>(Báo Cáo Doanh Thu)"]
            P4["inventory.html<br/>(Quản Lý Kho)"]
            P5["settings.html<br/>(Cài Đặt & Nhân Viên)"]
        end

        subgraph Core_Shell["Lớp Khung & Bảo Vệ Điều Hướng"]
            AuthGuard["setupPageWithAuth()<br/>(Zero-Flash Auth Guard)"]
            LayoutShell["Layout Shell<br/>(Header & Bottom Nav)"]
            LocalCache[("localStorage<br/>msa_auth_session_cache_v2")]
        end

        subgraph Service_State["Lớp Quản Lý Trạng Thái & Dịch Vụ"]
            AuthSvc["AuthService<br/>(Đăng nhập, Phân quyền, Session Cache)"]
            ShopStore["ShopStore<br/>(Quản lý Sản phẩm, Đơn hàng, Tiền tệ)"]
        end
    end

    subgraph Firebase_Cloud["Hạ Tầng Đám Mây Firebase"]
        FAuth["Firebase Authentication<br/>(Google & Apple OAuth)"]
        FS_Shops[("Firestore: /shops")]
        FS_Users[("Firestore: /users")]
        FS_Products[("Firestore: /products")]
        FS_Orders[("Firestore: /orders")]
    end

    %% Routing & Layout Connections
    P1 & P2 & P3 & P4 & P5 --> AuthGuard
    AuthGuard --> LayoutShell
    AuthGuard --> AuthSvc
    AuthSvc <--> LocalCache

    %% Service to Backend Connections
    AuthSvc <--> FAuth
    AuthSvc <--> FS_Users
    AuthSvc <--> FS_Shops

    ShopStore <--> FS_Products
    ShopStore <--> FS_Orders
    P1 & P2 & P3 & P4 & P5 <--> ShopStore
```

---

## 2. Chu Trình Xác Thực Không Giật Nháy (Zero-Flash Auth Sequence)

Sơ đồ thể hiện cách ứng dụng khôi phục phiên người dùng ngay lập tức (0ms) khi chuyển tab, ngăn chặn màn hình khóa xuất hiện tạm thời:

```mermaid
sequenceDiagram
    autonumber
    actor User as Người Dùng
    participant Page as Trang Web (VD: inventory.html)
    participant Guard as setupPageWithAuth()
    participant Auth as AuthService
    participant Cache as localStorage (Cache Phiên)
    participant FB as Firebase Auth SDK
    participant DB as Cloud Firestore

    User->>Page: Nhấp vào Tab Kho (/inventory.html)
    Page->>Guard: Khởi chạy setupPageWithAuth()
    Guard->>Auth: Kiểm tra authService.isLoggedIn
    Auth->>Cache: Đọc msa_auth_session_cache_v2
    Cache-->>Auth: Trả về { uid, userProfile, currentShop }
    Note over Auth,Guard: Khôi phục phiên đồng bộ (0ms)<br/>isLoggedIn = true
    Auth-->>Guard: Trả về trạng thái Đã Đăng Nhập
    Guard->>Page: render(ctx: { shopId, shopName, shop, user })
    Page-->>User: Hiển thị giao diện Kho tức thì (Không nhấp nháy!)

    critical Nền: Firebase SDK Xác Thực Ngầm
        FB->>Auth: onAuthStateChanged(currentUser)
        Auth->>DB: Đồng bộ Firestore Profile & Shop mới nhất
        DB-->>Auth: Dữ liệu cửa hàng cập nhật
        Auth->>Cache: Ghi đè cập nhật msa_auth_session_cache_v2
    end
```

---

## 3. Lược Đồ Dữ Liệu & Phân Vùng Đa Cửa Hàng (Shop Scoping ERD)

Toàn bộ dữ liệu sản phẩm và đơn hàng được phân vùng độc lập theo `shopId`. Tuyệt đối không để xảy ra tình trạng hiển thị sản phẩm hoặc đơn hàng của cửa hàng khác:

```mermaid
erDiagram
    SHOPS ||--o{ USERS : "có thành viên"
    SHOPS ||--o{ PRODUCTS : "sở hữu danh mục"
    SHOPS ||--o{ ORDERS : "quản lý đơn hàng"
    ORDERS ||--|{ ORDER_ITEMS : "chứa các món"

    SHOPS {
        string id PK "Mã cửa hàng (shopId)"
        string name "Tên cửa hàng"
        string ownerId FK "UID của chủ cửa hàng"
        string ownerEmail "Email chủ shop"
        string phone "Số hotline"
        string currency "VND hoặc USD"
        string category "Ngành hàng (Cafe, Thời trang...)"
        string address "Địa chỉ kinh doanh"
        string note "Lời nhắn trên hóa đơn"
    }

    USERS {
        string uid PK "UID Firebase Auth"
        string email "Email người dùng"
        string displayName "Tên hiển thị"
        string photoURL "Đường dẫn ảnh đại diện"
        string provider "google.com hoặc apple.com"
        string shopId FK "Trực thuộc shop nào"
        string role "owner, manager hoặc staff"
    }

    PRODUCTS {
        string id PK "Mã sản phẩm"
        string shopId FK "Thuộc quyền sở hữu của shopId"
        string shopName "Tên cửa hàng sở hữu"
        string name "Tên sản phẩm"
        number price "Giá niêm yết"
        number stock "Số lượng tồn kho"
        string category "Nhóm mặt hàng"
        number soldCount "Số lượng đã bán"
        number revenue "Doanh thu tích lũy"
    }

    ORDERS {
        string id PK "Mã đơn hàng (VD: ORD-1024)"
        string shopId FK "Tạo bởi cửa hàng shopId"
        string shopName "Tên cửa hàng tạo đơn"
        string customerName "Tên khách hàng"
        string phone "Số điện thoại khách"
        number totalAmount "Tổng tiền đơn hàng"
        string status "Chờ xử lý, Đang giao, Hoàn thành, Đã hủy"
        number createdAt "Timestamp thời gian tạo"
    }

    ORDER_ITEMS {
        string name "Tên món hàng"
        number quantity "Số lượng mua"
        number price "Đơn giá"
    }
```

---

## 4. Luồng Điều Hướng & Trạng Thái Giao Diện (Navigation Flow)

```mermaid
flowchart TD
    Start([Truy cập ứng dụng]) --> CheckAuth{Đã đăng nhập?}

    %% Chưa đăng nhập
    CheckAuth -- Chưa --> LockState["Trạng Thái Khóa (Locked)"]
    LockState --> NavLocked["Thanh điều hướng làm mờ (opacity-30)<br/>Chặn tương tác click (pointer-events-none)"]
    LockState --> PageLocked["Hiển thị thẻ Auth Gate<br/>Kèm nút 'Đăng nhập để tiếp tục'"]
    PageLocked --> ClickLogin[Nhấp 'Đăng Nhập']
    ClickLogin --> SplashModal["Mở Modal Giới Thiệu & Đăng Nhập<br/>(Google Sign-In / Apple Sign-In)"]

    %% Đăng nhập thành công
    SplashModal --> LoginSuccess[Đăng nhập thành công]
    LoginSuccess --> SaveCache[Lưu Session Cache vào localStorage]
    SaveCache --> CheckAuth

    %% Đã đăng nhập
    CheckAuth -- Đã đăng nhập --> ActiveState["Trạng Thái Hoạt Động (Active)"]
    ActiveState --> NavActive["Thanh điều hướng kích hoạt 5 Tab"]
    ActiveState --> HeaderUser["Header hiển thị Avatar + Tên Shop"]

    NavActive --> Tab1["Tab 1: Tạo Đơn (index.html)<br/>- 3 bước tạo đơn<br/>- Chip gợi ý sản phẩm nhanh"]
    NavActive --> Tab2["Tab 2: Đơn Hàng (orders.html)<br/>- Chế độ xem kép: Chi tiết (Cards) & Thu gọn (List)<br/>- Lọc trạng thái & tìm kiếm<br/>- Xem & in hóa đơn"]
    NavActive --> Tab3["Tab 3: Thống Kê (stats.html)<br/>- Biểu đồ cột tuần<br/>- Top sản phẩm bán chạy"]
    NavActive --> Tab4["Tab 4: Kho Hàng (inventory.html)<br/>- Cảnh báo hết hàng<br/>- Thêm/sửa/xóa sản phẩm"]
    NavActive --> Tab5["Tab 5: Cài Đặt (settings.html)<br/>- Thông tin shop<br/>- Quản lý phân quyền"]
```

---

## 5. Danh Mục Công Nghệ (Tech Stack)

| Thành phần | Công nghệ / Thư viện | Vai trò |
|---|---|---|
| **Runtime & Bundle** | Vite 6 + TypeScript 5.8 | Môi trường phát triển & đóng gói siêu tốc |
| **CSS Styling** | Tailwind CSS v4 | Hệ thống utility classes hiện đại |
| **Database & Auth** | Firebase 12 (Auth, Firestore) | Đăng nhập Google/Apple và CSDL NoSQL thời gian thực |
| **Icons & Font** | Material Symbols Outlined | Bộ icon hệ thống đồng nhất |
| **Kiến trúc trang** | Multi-Page App (MPA) | 5 trang HTML độc lập liên kết qua navigation chung |

---

## 6. Cấu Trúc Thư Mục Hệ Thống (Directory Structure)

```text
/
├── ARCHITECTURE.md              # Tài liệu kiến trúc toàn diện kèm sơ đồ Mermaid (File này)
├── AGENTS.md                    # Chỉ dẫn tiêu chuẩn cho mọi AI coding agent
├── GEMINI.md                    # Cấu hình tối ưu cho Google AI Studio / Gemini
├── .claude/
│   └── CLAUDE.md                # Cấu hình & hướng dẫn tối ưu cho Claude Code
├── .cursor/
│   └── rules/
│       └── minimalist-shop.mdc  # Quy tắc phát triển cho Cursor AI
├── .github/
│   ├── copilot-instructions.md  # Chỉ dẫn ngữ cảnh cho GitHub Copilot
│   └── workflows/
│       └── deploy.yml           # GitHub Actions CI/CD deploy lên GitHub Pages
├── public/
│   └── .nojekyll                # Vô hiệu hóa Jekyll khi deploy lên GitHub Pages
├── metadata.json                # Cấu hình định danh ứng dụng cho AI Studio
├── firebase-blueprint.json      # Lược đồ thực thể Firestore
├── firestore.rules              # Quy tắc bảo mật Firestore
├── package.json                 # Khai báo dependencies và scripts
├── tsconfig.json                # Cấu hình TypeScript
├── vite.config.ts               # Cấu hình Vite build (MPA entries & dynamic base path)
│
├── index.html                   # Tab 1: Tạo Đơn Hàng (POS/Create Order)
├── orders.html                  # Tab 2: Quản Lý Đơn Hàng (Orders List)
├── stats.html                   # Tab 3: Thống Kê Doanh Thu & Báo Cáo (Analytics)
├── inventory.html               # Tab 4: Quản Lý Kho & Sản Phẩm (Inventory)
├── settings.html                # Tab 5: Cấu Hình Cửa Hàng & Nhân Viên (Settings)
│
└── src/
    ├── index.css                # Tailwind v4 import & font configurations
    ├── types.ts                 # TypeScript interfaces & types của toàn bộ hệ thống
    ├── vite-env.d.ts            # Khai báo type Vite client (import.meta.env.BASE_URL)
    │
    └── js/
        ├── firebase.ts          # Khởi tạo Firebase App, Auth và Firestore instance
        ├── auth.ts              # AuthService: Quản lý đăng nhập, session cache, profile & shop
        ├── store.ts             # ShopStore: Quản lý state tập trung, Firestore realtime listener
        ├── layout.ts            # Layout Shell: Header, Bottom Nav, setupPageWithAuth guard
        ├── splash.ts            # Màn hình Splash giới thiệu & Modal đăng nhập Google/Apple
        ├── create-order.ts      # Logic giao diện Tạo Đơn (3 bước + chip chọn nhanh)
        ├── orders.ts            # Logic giao diện Danh Sách Đơn (Lọc trạng thái, xem hóa đơn)
        ├── stats.ts             # Logic giao diện Thống Kê (Biểu đồ tuần, top sản phẩm)
        ├── inventory.ts         # Logic giao diện Kho Hàng (Thêm/xóa sản phẩm, nạp hàng mẫu)
        └── settings.ts          # Logic giao diện Cài Đặt (Thông tin shop, phân quyền nhân viên)
```

---

## 7. Các Quy Tắc Bất Di Bất Dịch Cho AI & Developer (Core Rules)

1. **Khởi tạo mọi trang bằng `setupPageWithAuth(...)`**:
   Không tự ý viết listener `onAuthStateChanged` riêng lẻ ở mỗi trang. Mọi trang bắt buộc gọi hàm bảo vệ từ `/src/js/layout.ts`.
2. **Luôn lọc dữ liệu theo `shopId`**:
   Mọi truy vấn và lưu trữ sản phẩm/đơn hàng phải gắn chặt với `ctx.shopId`.
3. **Triết lý thiết kế Minimalist**:
   Nền sáng trung tính (`bg-neutral-50`), thẻ trắng viền thanh mảnh (`border-black/5`), không dùng gradient tím-xanh rực rỡ hoặc bóng phát sáng.
4. **Kiểm tra kiểm thử bắt buộc**:
   Luôn chạy `npm run lint` (`tsc --noEmit`) và `npm run build` (`vite build`) thành công trước khi hoàn thành bất kỳ nhiệm vụ nào.
5. **Cập nhật tài liệu đồng bộ bắt buộc**:
   Bất cứ khi nào có thay đổi, bổ sung tính năng mới hoặc điều chỉnh luồng hệ thống, bắt buộc phải cập nhật ngay vào `ARCHITECTURE.md` (bao gồm sơ đồ Mermaid nếu cần) và đồng bộ nội dung vào các tệp tài liệu AI tương ứng (`AGENTS.md`, `GEMINI.md`, `.claude/CLAUDE.md`, `.cursor/rules/minimalist-shop.mdc`, `.github/copilot-instructions.md`).
6. **Điều hướng tương thích GitHub Pages (`appUrl`)**:
   Mọi đường dẫn nội bộ giữa các trang HTML (`index.html`, `orders.html`, `stats.html`, `inventory.html`, `settings.html`) trong TypeScript phải đi qua hàm `appUrl(...)` từ `/src/js/layout.ts` (sử dụng `import.meta.env.BASE_URL`), tuyệt đối không hardcode đường dẫn gốc `/orders.html` để tránh lỗi 404 khi deploy dưới subpath `/<repo-name>/`.

---

## 8. Chi Tiết Các Tính Năng Hiện Có (Feature Specifications)

### 8.1. Quản Lý Đơn Hàng (Orders - `orders.html`)
- **Hai chế độ hiển thị (Dual View Modes)**:
  - **Chi tiết (Detailed Cards)**: Thẻ lớn bo tròn 2xl, hiển thị toàn bộ từng mặt hàng với giá tiền chi tiết, mã đơn, khách hàng, số điện thoại, nút xem hóa đơn và nút chuyển trạng thái tiếp theo.
  - **Thu gọn (Compact List)**: Danh sách gọn gàng dạng bảng chia vạch (`divide-y`), tối ưu cho màn hình nhiều đơn hàng; hiển thị mã đơn, trạng thái, ngày giờ, tên khách, tổng số lượng món (`3 món: ...`), tổng tiền và các nút thao tác nhanh.
  - **Lưu tùy chọn (Persistence)**: Lựa chọn chế độ xem được lưu tự động vào `msa_orders_view_mode` trong `localStorage`, ghi nhớ cho các lần truy cập tiếp theo.
- **Bộ lọc & Tìm kiếm**: Lọc theo các trạng thái (*Tất cả*, *Nhận đơn*, *Chuẩn bị*, *Hoàn thành*, *Đã hủy*) và tìm kiếm tức thì theo tên khách hàng, số điện thoại hoặc mã đơn hàng.
- **Hóa đơn & In ấn**: Modal hóa đơn chi tiết hỗ trợ lệnh in `window.print()`.

### 8.2. Tạo Đơn Hàng (POS - `index.html`)
- 3 bước tạo đơn: Khách hàng -> Sản phẩm -> Thanh toán.
- Thanh chip gợi ý nhanh sản phẩm theo menu của cửa hàng.

### 8.3. Thống Kê (Analytics - `stats.html`)
- Biểu đồ doanh thu tuần tương tác theo từng ngày.
- Bảng xếp hạng top sản phẩm sinh lời.

### 8.4. Kho Hàng (Inventory - `inventory.html`)
- Quản lý danh mục sản phẩm độc quyền theo `shopId`.
- Cảnh báo tồn kho thấp (`stock <= 5`) và tính năng nạp hàng mẫu ban đầu.

### 8.5. Cài Đặt (Settings - `settings.html`)
- Quản lý thông tin cửa hàng và phân quyền thành viên (`owner`, `manager`, `staff`).

---

## 9. Triển Khai GitHub Pages (CI/CD Deployment)

```mermaid
flowchart LR
    Push["Push nhánh main<br/>(hoặc chạy thủ công)"] --> GHA["GitHub Actions<br/>.github/workflows/deploy.yml"]
    GHA --> Base["resolveBasePath() trong vite.config.ts<br/>- <user>.github.io -> /<br/>- <user>.github.io/<repo> -> /<repo>/"]
    Base --> Build["npm run lint && npm run build<br/>(xuất dist/ kèm .nojekyll & PWA scope)"]
    Build --> Deploy["actions/deploy-pages@v4"]
    Deploy --> Live["GitHub Pages Live<br/>(Nhớ thêm domain vào Firebase Authorized Domains)"]
```

- **Tự động nhận diện `base` path**: `vite.config.ts` tự tính `base` từ biến `VITE_BASE_PATH` (nếu cấu hình thủ công) hoặc tự động từ `GITHUB_REPOSITORY` khi chạy trong GitHub Actions.
- **PWA & Asset Links**: `VitePWA` đồng bộ `start_url` và `scope` theo `base`, đồng thời mọi liên kết JS/HTML sử dụng `appUrl(...)`.
- **Yêu cầu Firebase Auth**: Sau khi bật GitHub Pages (`Settings -> Pages -> Source: GitHub Actions`), cần thêm domain `<username>.github.io` vào **Firebase Console -> Authentication -> Settings -> Authorized domains** để đăng nhập Google/Apple hoạt động.

