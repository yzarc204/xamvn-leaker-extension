# XAMVN LEAKER - Chrome Extension

Extension Chrome để trích xuất tất cả media (hình ảnh và video) từ các bài viết trên XAMVN và các diễn đàn Xenforo.

## 🆕 Tính năng mới v1.1.0

### 🔒 Cài đặt Domain - Kiểm soát nơi extension hoạt động

- ✅ **Popup Cài đặt**: Click icon extension để mở popup cài đặt domain
- ✅ **Chế độ Tùy chọn**:
  - **Hoạt động trên tất cả website** (mặc định)
  - **Chỉ hoạt động trên domain đã chọn**
- ✅ **Quản lý Domain dễ dàng**:
  - Thêm domain bằng tên (xamvn.com) hoặc URL đầy đủ
  - Kích hoạt nhanh domain hiện tại với 1 click
  - Xem trạng thái domain real-time (Đã kích hoạt / Chưa kích hoạt)
  - Xóa domain không cần dùng
- ✅ **Trích xuất nhanh**: Nút "Trích xuất ngay" trong popup
- ✅ **Giao diện đẹp mắt**: Dark mode, responsive, Ant Design
- ✅ **Thông minh**: Tự động ẩn/hiện floating button theo domain

📖 **[Xem hướng dẫn chi tiết](DOMAIN_SETTINGS.md)**

## Tính năng

### 🎯 Trích xuất Media

- ✅ Trích xuất tất cả hình ảnh và video từ bài viết Xenforo
- ✅ **Multi-page extraction**: Tự động trích xuất media từ TẤT CẢ các trang trong một thread
- ✅ **Full Resolution**: Tự động lấy ảnh/video gốc chất lượng cao, không phải ảnh preview/thumbnail
- ✅ **Extract Videos from Source Tags**: Lấy tất cả video từ thẻ `<source>` trong `<video>`
  - Tự động phát hiện và trích xuất tất cả format (mp4, webm, ogg...)
  - Ưu tiên format MP4 khi có nhiều sources
  - Hoạt động với cả single-page và multi-page extraction
- ✅ **Lọc thông minh**: Chỉ lấy hình ảnh nội dung, loại bỏ avatar, emoji, icon, logo
- ✅ **Phát hiện lỗi**: Tự động loại bỏ hình ảnh broken/lỗi
- ✅ Tự động loại bỏ media trùng lặp
- ✅ **Floating Action Button**: Nút nổi gradient tím đẹp mắt luôn hiện trên trang Xenforo

### 🎨 Giao diện & UX

- ✅ **Auto Dark Mode**: Tự động chuyển theme light/dark theo cài đặt hệ thống
- ✅ **Square media previews**: Tất cả media cards hiển thị với tỉ lệ 1:1 cho layout grid đồng nhất
- ✅ **Loading Spinners**: Hiển thị spinner khi media đang tải
  - Ant Design Spin component mượt mà
  - Adaptive background (white/dark mode)
  - Placeholder cho images với spinner
  - Auto remove khi load xong
- ✅ **Media Preview with Navigation**: Xem ảnh/video fullscreen với prev/next navigation
  - **Transparent backdrop**: Backdrop đen mờ (85% opacity) với blur effect
  - **Centered layout**: Ảnh/video căn giữa, không có background
  - Next/Prev buttons để chuyển giữa các media
  - Keyboard shortcuts: ← → để navigate, ESC để đóng
  - Counter hiển thị vị trí hiện tại (X / Total)
  - Responsive: 56x56px (desktop), 44x44px (mobile)
  - Border radius và shadow cho media
  - Hỗ trợ cả images và videos
- ✅ **Smart Overlay Icons**: Icon xem ảnh 🖼️ cho images, icon play ▶️ cho videos
- ✅ Phân nhóm media: Tất cả / Hình ảnh / Video
- ✅ Giao diện đẹp mắt với React và Ant Design
- ✅ Hiển thị trong tab mới với không gian rộng rãi
- ✅ **Enhanced Overlay UI**:
  - Nút download chiếm 100% chiều rộng, nằm ở bottom của overlay
  - Nền đen (rgba(0,0,0,0.9)) cho nút download
  - Icon preview căn giữa overlay
  - Border radius khớp với góc card
- ✅ **Optimized Responsive UI/UX**: 5 breakpoints cho mọi màn hình
  - **Small Mobile** (< 576px): Icon-only buttons, 2-column grid, compact layout
  - **Medium Mobile** (576px-768px): Buttons with text, optimized spacing
  - **Tablet** (769px-991px): Balanced layout, 40px buttons
  - **Desktop** (992px-1199px): Full-featured, 140px min-width buttons
  - **Large Screens** (≥ 1200px): Optimal spacing, 150px min-width buttons
  - Responsive header, footer, toolbar, và tất cả components
  - Touch-friendly targets, progressive enhancement
  - Consistent sizing across all breakpoints

### 💾 Tải xuống & Chọn lựa

- ✅ **Sticky Selection Toolbar**: Toolbar luôn hiển thị khi scroll với các chức năng:
  - Chọn tất cả / Bỏ chọn tất cả với icon trực quan
  - **Nút "Xóa lỗi"**: Kiểm tra và xóa media lỗi 404 thủ công
    - Sử dụng HEAD request để check từng URL
    - Hiển thị progress real-time
    - Toast notification cho kết quả
  - Hiển thị số lượng media đã chọn với badge và text rõ ràng
  - Nút "Xóa chọn" riêng biệt với màu đỏ warning
  - Nút "Tải X media" động với hiệu ứng pulse khi có items được chọn
  - **Kích thước đồng bộ**: Tất cả nút có cùng chiều cao (40px) và min-width nhất quán
  - **Responsive sizes**: 48x48px (mobile), 140px+ (tablet), 160px+ (desktop)
  - **Box-sizing optimization**: Sử dụng `border-box` để đảm bảo chiều cao chính xác
  - **Perfect alignment**: Tất cả elements align hoàn hảo với padding và line-height tối ưu
- ✅ **Visual Selection Feedback**:
  - Card được chọn có viền xanh 3px và shadow đẹp mắt
  - Checkmark (✓) lớn trong card để dễ nhận biết
  - Scale animation khi chọn/bỏ chọn
  - Dark mode support với màu sắc phù hợp
- ✅ **Performance Protection**: Tự động dừng trích xuất/tải xuống khi người dùng chuyển trang
  - Sử dụng AbortController để cancel fetch requests
  - Cleanup khi unload, visibility change, navigation
  - Tránh ảnh hưởng performance trình duyệt
- ✅ **Smart Download**: Tự động phát hiện extension từ mimetype cho URLs không có đuôi file
- ✅ **User-Controlled ZIP**: Toggle switch cho phép chọn tải riêng lẻ hoặc nén ZIP
  - Switch trực quan với icon FileZip và labels "ZIP" / "Riêng lẻ"
  - Tooltip hướng dẫn: "Nén tất cả media thành file ZIP"
  - Nút download thay đổi icon và text động theo chế độ
  - Dark mode support với màu sắc phù hợp
- ✅ **ZIP Compression**: Nén file với JSZip (DEFLATE level 6) khi được bật
- ✅ **Toast Notifications**: Thông báo đẹp mắt hiển thị tiến trình nén và tải xuống
- ✅ Tải xuống từng media hoặc tải xuống hàng loạt

## Cài đặt

### 1. Build Extension

```bash
# Cài đặt dependencies
npm install

# Build extension
npm run build
```

### 2. Load Extension vào Chrome

1. Mở Chrome và truy cập `chrome://extensions/`
2. Bật **Developer mode** (góc trên bên phải)
3. Click **Load unpacked**
4. Chọn thư mục `dist` trong project

## Sử dụng

### Bước 1: Truy cập bài viết Xenforo

Mở trình duyệt Chrome và truy cập vào một bài viết bất kỳ trên diễn đàn Xenforo.

### Bước 2: Kích hoạt Extension

Có **2 cách** để trích xuất media:

**Cách 1: Dùng Floating Button (Khuyến nghị)** 🎯

- Một nút tròn màu tím gradient sẽ xuất hiện ở góc dưới bên phải màn hình
- Click vào nút này để bắt đầu trích xuất media
- Nút tự động ẩn/hiện phù hợp với kích thước màn hình

**Cách 2: Dùng Extension Icon**

- Click vào icon **Xenforo Media Extractor** trên thanh công cụ Chrome

### Bước 3: Chờ trích xuất

Extension sẽ tự động:

- **Phát hiện số trang** của thread
- **Quét TẤT CẢ các trang** (không chỉ trang hiện tại)
- Hiển thị tiến trình: "Trang 1/10", "Trang 2/10"...
- Loại bỏ các media trùng lặp
- Hiển thị thông báo: "✓ Đã trích xuất X media từ Y trang"
- Mở tab mới để hiển thị kết quả

### Bước 4: Xem và tải xuống

Trong tab mới, bạn có thể:

- **Xem tất cả media**: Tab "Tất cả" hiển thị toàn bộ media
- **Lọc theo loại**: Chọn tab "Hình ảnh" hoặc "Video" để lọc
- **Xem preview**: Click vào hình ảnh hoặc video để xem preview fullscreen
  - Hình ảnh: Xem fullscreen với Ant Design Image Preview
  - Video: Xem trong modal với controls đầy đủ, tự động phát
- **Chọn media**: Dùng checkbox để chọn từng media hoặc "Chọn tất cả"
- **Tải từng media**: Hover vào media và click nút "Tải xuống" trên overlay
- **Tải hàng loạt**: Click nút "Tải tất cả" để tải media đã chọn (hoặc tất cả nếu không chọn)
  - **< 5 files**: Tải từng file riêng lẻ
  - **≥ 5 files**: Tự động nén thành file ZIP với tên `xenforo-media-YYYY-MM-DD-HHmmss.zip`
- **Xem nguồn**: Click "Xem nguồn" để quay lại bài viết gốc

## Cấu trúc Project

```
xamvn-leaker-extension/
├── src/
│   ├── background/
│   │   └── background.js      # Service worker xử lý sự kiện
│   ├── content/
│   │   └── content.js          # Content script trích xuất media
│   ├── App.jsx                 # UI chính - Media Viewer
│   ├── App.css                 # Styles cho App
│   ├── main.jsx                # Entry point React
│   └── index.css               # Global styles
├── public/
│   ├── manifest.json           # Chrome Extension Manifest
│   └── vite.svg                # Icon extension
├── vite.config.js              # Cấu hình Vite build
├── package.json
└── README.md
```

## Công nghệ sử dụng

- **React 19** - UI Framework
- **Ant Design 5** - UI Component Library
- **Vite** - Build Tool
- **Chrome Extension Manifest V3** - Extension API

## Các API được sử dụng

- `chrome.action` - Xử lý click icon extension
- `chrome.tabs` - Quản lý tabs
- `chrome.storage` - Lưu trữ dữ liệu tạm thời
- `chrome.downloads` - Tải xuống media
- `chrome.runtime` - Message passing giữa các components
- `chrome.scripting` - Inject content scripts

## Development

```bash
# Chạy dev server (cho preview UI)
npm run dev

# Build production
npm run build

# Lint code
npm run lint
```

## Lưu ý

- Extension hoạt động tốt nhất trên các diễn đàn Xenforo phiên bản 2.x
- Một số trang web có thể chặn download tự động, trong trường hợp này bạn cần tải từng media một
- Media từ các domain khác nhau có thể yêu cầu xác thực CORS
- Extension tự động phát hiện extension file từ mimetype nên có thể download cả những URL không có đuôi file
- **Dark Mode**: Extension tự động chuyển theme theo cài đặt hệ thống của bạn. Thay đổi theme hệ thống sẽ tự động cập nhật giao diện extension

## Hỗ trợ Xenforo

Extension tự động phát hiện các diễn đàn Xenforo thông qua:

- HTML class `has-js` hoặc `has-no-js`
- Meta tag `generator` có chứa "XenForo"
- Các element có attribute `data-xf-init`
- Class `.p-body` (Xenforo body wrapper)

## Full Resolution Extraction

Extension **tự động phát hiện và lấy ảnh/video gốc chất lượng cao** thay vì preview:

### Ưu tiên lấy URL (theo thứ tự):

**Cho hình ảnh:**

1. `data-full-url` attribute
2. `data-url` attribute (Xenforo lightbox)
3. Parent `<a>` tag href (attachment links)
4. `data-src` attribute
5. Regular `src` với xử lý loại bỏ thumbnail suffixes

**Cho video:**

1. `data-full-url` hoặc `data-url` attribute
2. Parent `<a>` tag href
3. `<source>` element src
4. `data-src` attribute
5. Regular `src` với xử lý loại bỏ preview suffixes

### Xử lý Xenforo Attachments:

- Tự động loại bỏ: `-thumbnail`, `-preview`, `-small`, `-medium`
- Ví dụ: `/attachments/123.456-thumbnail` → `/attachments/123.456/`

## Bộ lọc hình ảnh thông minh

Extension sử dụng **7 lớp lọc** để chỉ trích xuất hình ảnh nội dung thực sự:

### Được trích xuất ✅

- Hình ảnh trong nội dung bài viết
- Hình ảnh đính kèm (attachments)
- Hình ảnh trong BB Code

## License

MIT License

## Author

Created for extracting media from Xenforo forums with ❤️
