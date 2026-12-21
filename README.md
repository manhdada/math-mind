# MATH MIND — Phiêu lưu cùng những con số

Ứng dụng luyện tư duy toán học cho học sinh tiểu học (6–11 tuổi), thiết kế như một trò chơi khám phá thế giới.
Bản MVP 1.0: chạy hoàn toàn trên thiết bị, không cần tài khoản, không quảng cáo, dùng được ngoại tuyến (PWA).

## Chạy thử

Yêu cầu: Node.js 20 trở lên.

```bash
npm install
npm run dev        # mở http://localhost:5173
npm test           # chạy bộ kiểm thử tự động (709+ test)
```

Mở trên điện thoại trong cùng mạng Wi-Fi: `npm run dev -- --host`, rồi vào địa chỉ IP máy tính mà Vite in ra.

## Xây dựng bản PWA (cài được, chạy offline)

```bash
npm run build      # tạo thư mục dist/ kèm service worker và manifest
npm run preview    # xem thử bản build tại http://localhost:4173
```

- Đưa thư mục `dist/` lên bất kỳ hosting tĩnh nào có HTTPS (GitHub Pages, Netlify, Vercel, Cloudflare Pages…). Đường dẫn tương đối (`base: './'`) nên chạy được cả ở thư mục con.
- Mở trang trên điện thoại → menu trình duyệt → **Thêm vào màn hình chính**. Sau lần mở đầu tiên, app chạy được khi không có mạng.
- Tiến độ lưu trong `localStorage` của trình duyệt trên thiết bị (khóa `mathmind.save`).

## Cấu trúc mã nguồn

```
src/
  content/vi-content.ts   Toàn bộ chữ tiếng Việt hiển thị cho trẻ (phản hồi, gợi ý, mẫu lời giải, huy hiệu…)
  content/vi-thinking.ts  Chữ cho bài tư duy giải toán (cách làm, vì sao đúng/sai, lời giải của bạn)
  content/vi-geometry.ts  Chữ cho Vương Quốc Hình (tên hình, gợi ý, lời giải từng bước)
  math/                   Bộ máy toán học
    generators/addsub.ts    7 dạng bài cộng trừ (Làng Số Học)
    generators/muldiv.ts    6 dạng bài nhân chia (Rừng Phép Nhân)
    generators/pattern.ts   6 dạng bài quy luật (Lâu Đài Logic)
    generators/geometry.ts  9 dạng bài hình học + 4 bài tư duy (Vương Quốc Hình)
    generators/thinking.ts  12 bài tư duy giải toán (4 kiểu × 3 khu vực đầu)
    build.ts                Biến lời giải thành các bước để trẻ tự điền
    shapes.ts               Hình và màu cho bài quy luật (token "@circle-red", vẽ bằng SVG)
    geometry.ts             Hình học: token "{g:...}" mô tả hình vẽ, tọa độ, tính chất (vẽ bằng ui/components/GeoFigure.tsx)
    index.ts                Đăng ký dạng bài, sinh câu hỏi, kiểm tra đáp án
    format.ts               Định dạng số kiểu Việt Nam (1.200), ký hiệu × ÷ −
    __tests__/              Kiểm thử bộ sinh câu hỏi (bộ tính toán độc lập)
  game/                   Bộ máy trò chơi: khu vực & màn, XP, sao, cấp độ, huy hiệu, chuỗi ngày
  progress/adaptive.ts    Bộ máy tiến độ: điểm thành thạo theo dạng bài, chọn độ khó, câu ôn tập
  storage/storage.ts      Lưu/đọc tiến độ trên thiết bị, có xử lý dữ liệu cũ/hỏng
  state/GameContext.tsx   Kết nối dữ liệu với giao diện (React context)
  ui/components/          Nhân vật Bíp, Boss, bàn phím toán học, phép tính, sao, thanh tiến trình…
  ui/screens/             7 màn hình: Trang chủ, Bản đồ, Chọn màn, Chơi, (Giải thích), Phần thưởng, Tiến độ
```

Thêm dạng bài mới: viết một hàm `Generator` trong `src/math/generators/`, đăng ký trong `src/math/index.ts`,
thêm tên/hướng dẫn trong `vi-content.ts`, rồi dùng nó trong định nghĩa màn ở `src/game/zones.ts`. Bộ kiểm thử sẽ tự kiểm tra dạng mới.

## Chức năng đã hoàn thành

- **Thế giới:** Làng Số Học, Rừng Phép Nhân, Lâu Đài Logic và Vương Quốc Hình chơi được; Hang Biến Hóa hiển thị khóa ("Sắp mở"); Tháp Trí Tuệ hiển thị mờ ("Sắp ra mắt").
- **Màn chơi:** mỗi khu vực 10 màn thường (5–8 câu) + 2 Boss (sau màn 5 và 10). Màn sau mở khi xong màn trước.
- **44 dạng bài** (28 dạng tính toán + 16 bài tư duy giải toán), sinh tự động, mỗi lần chơi khác nhau:
  - Cộng trừ: phạm vi 20, phạm vi 100, tìm số tạo thành 10/20/50/100, cộng nhiều số, làm tròn rồi điều chỉnh, tìm số/dấu còn thiếu, so sánh hai cách tính.
  - Nhân chia: bảng nhân 2–9, bảng chia, điền thừa số, phép tính ngược (cả điền dấu), phát hiện phép tính sai, suy luận từ phép tính gần đó.
  - Quy luật: tìm số tiếp theo (cộng/trừ đều, gấp đôi, bước nhảy tăng dần), tìm số còn thiếu trong dãy, nhận biết quy luật tăng/giảm, quy luật xen kẽ (nhóm lặp, bước nhảy thay phiên, hai dãy đan xen), quy luật hình và màu, tìm hình hoặc số khác biệt. Kiểm thử bằng bộ giải độc lập để chắc chắn mỗi câu chỉ có một đáp án.
  - Hình học (Vương Quốc Hình): nhận biết hình (tam giác, tứ giác, ngũ giác, lục giác, tròn, vuông, chữ nhật, thoi, bình hành, thang), đếm cạnh/góc/đỉnh (cả hình lõm, hai hình), góc vuông/nhọn/tù/bẹt và đếm góc vuông, chu vi (cộng cạnh, (dài + rộng) × 2, cạnh × 4, tìm ngược chiều rộng/cạnh), trục đối xứng (có phải trục không, hình nào, mấy trục), hình phẳng và hình khối (tên khối, đồ vật, đếm mặt/đỉnh/cạnh), diện tích (đếm ô, dài × rộng, hình chữ L, tìm ngược chiều rộng), tìm hình khác biệt (theo số cạnh, góc vuông, cạnh bằng nhau, trục đối xứng; xoay hay lật hình ghép ô vuông), đếm hình ẩn (tam giác, chữ nhật, hình vuông trong lưới). Mọi hình vẽ bằng SVG; kiểm thử tính lại mọi tính chất trực tiếp từ tọa độ hình vẽ.
- **Bài tư duy giải toán** (khoảng 40% số câu trong mỗi màn thường của cả 4 khu vực, xen kẽ với bài tính; Boss giữ nguyên):
  - *Chọn bước đầu tiên*: 4 cách bắt đầu, 1 cách hay, 3 cách sai (sai phép tính, làm tròn quá xa, tách số sai…). Chọn xong con tự làm tiếp theo cách đó. Ở Lâu Đài Logic: chọn đặc điểm của dãy trước. Ở Vương Quốc Hình: chọn cách tính chu vi, diện tích (cộng hai cạnh rồi gấp đôi, cắt hình chữ L thành hai hình chữ nhật hay lấy hình lớn bớt góc khuyết…).
  - *Tự xây lời giải*: con điền kết quả từng bước (8 cần thêm ? nữa là tròn 10 → tách 5 thành 2 và ? → 8 + 2 = ? → 10 + 3 = ?), sai một bước thì làm lại bước đó.
  - *Cách nào nhanh hơn?*: hai cách đều đúng đặt cạnh nhau (đếm từng 1 so với gom tròn chục, cộng dồn so với nhân 10…), lời giải đếm số bước.
  - *Tìm bước sai*: lời giải của một bạn có đúng một bước sai (tách sai, tính sai, quên thêm lại…), các bước sau tính tiếp từ bước sai cho giống thật.
- **Gợi ý, giải thích từng bước và "Thử cách khác"**: mọi câu có ít nhất 2 cách giải (ví dụ 49 + 36: làm tròn, chuyển bớt, tách hàng chục). Khi bấm "Thử cách khác", con tự làm cách đó bằng bàn phím gọn (hoặc bấm "Xem luôn").
- **Bàn phím toán học tự xây**: số 0–9 lớn, hàng dấu + − × ÷ hoặc < = > hiện theo dạng bài, Xóa (←), Xóa hết (C), Xác nhận (✓). Không bật bàn phím hệ thống. Trên PC dùng phím số, Enter, Backspace, Esc, + - * / < > =.
- **Phản hồi**: sai lần 1 → Bíp động viên và đưa gợi ý; bấm Gợi ý lần 2 → hiện 4 đáp án để chọn; sai lần 2 → hiện đáp án và cách làm.
- **XP, cấp độ, 3 sao/màn** (hoàn thành · đúng ≥80% ngay lần đầu · xem một cách giải khác).
- **Boss Challenge**: thanh máu, câu hỏi trộn nhiều dạng, đồng hồ mềm (hết giờ chỉ mất thưởng tốc độ), hiệu ứng trúng đòn và hạ Boss.
- **9 huy hiệu**: Bước chân đầu tiên, Nhà tính nhẩm, Bậc thầy bảng nhân, Thám tử quy luật, Kiến trúc sư hình học, Tư duy linh hoạt, Chiến binh chính xác, Thợ săn Boss, Chăm chỉ.
- **Chuỗi ngày** luyện tập (không phạt khi nghỉ), gợi ý nghỉ ngơi sau mỗi 3 màn.
- **Độ khó thích ứng** (không dùng AI): điểm thành thạo theo dạng bài dựa trên đúng/sai, số lần thử, thời gian; tăng dần trong màn; đúng liên tiếp → khó hơn, sai → dễ hơn; dạng yếu xuất hiện nhiều hơn ở màn trộn; chèn câu ôn tập dạng yếu.
- **Âm thanh hiệu ứng** tự tạo bằng Web Audio API (không dùng file âm thanh, không vướng bản quyền): bấm phím, đúng, sai, gợi ý, thử cách khác, đánh Boss, Boss xuất hiện/bị hạ, kèn chiến thắng, sao, lên cấp, huy hiệu. Nút loa ở trang chủ để bật/tắt, lựa chọn được ghi nhớ.
- **Trang Tiến độ**: theo kỹ năng và từng dạng bài, huy hiệu, lịch sử 10 lần chơi gần nhất, gợi ý luyện thêm.
- **Kiểm thử tự động**: bài tư duy được kiểm tra riêng (mọi ô trẻ tự điền đúng, đúng một cách làm đúng, đúng một bước sai, cách nhanh thật sự ít bước hơn); mỗi dạng × mỗi mức độ sinh 400 câu và kiểm tra đáp án, phương án, dữ kiện, từng bước lời giải bằng một bộ tính toán độc lập; ≥300 biến thể; logic sao/XP/huy hiệu/độ khó/lưu trữ.

## Lộ trình phát triển (Development Roadmap)

### 8 khu vực

| # | Khu vực | Chủ đề chính | Tư duy rèn thêm | Lớp | Trạng thái |
|---|---------|--------------|-----------------|-----|-----------|
| 1 | Làng Số Học | Cộng trừ | Ước lượng, so sánh | 1–2 | ✅ Xong |
| 2 | Rừng Phép Nhân | Nhân chia | Tính nhẩm, gộp nhóm | 2–3 | ✅ Xong |
| 3 | Lâu Đài Logic | Quy luật, dãy số | Phân loại, suy luận | 2–4 | ✅ Xong |
| 4 | Hang Biến Hóa | Phân số & số thập phân | So sánh, ước lượng phần | 3–5 | 🔲 Dự kiến |
| 5 | Vương Quốc Hình | Hình học & không gian | Đối xứng, diện tích, chu vi | 2–5 | ✅ Xong |
| 6 | Biển Đo Lường | Đơn vị & đo lường | Đổi đơn vị, ước lượng thực tế | 3–5 | 🔲 Dự kiến |
| 7 | Thung Lũng Dữ Liệu | Biểu đồ & thống kê | Đọc bảng, trung bình, so sánh | 3–5 | 🔲 Dự kiến |
| 8 | Tháp Trí Tuệ | Giải toán có lời văn | Tổng hợp tất cả kỹ năng | 3–5 | 🔲 Dự kiến |

### Nguyên tắc chung cho mọi khu vực

- **10 màn thường + 2 Boss** (Boss sau màn 5 và màn 10). Độ khó tăng dần theo màn trong khu vực, cộng thêm độ khó thích ứng theo từng trẻ.
- **Khoảng 40% bài tư duy giải toán** xen kẽ trong màn thường (chọn bước đầu tiên, tự xây lời giải, cách nào nhanh hơn, tìm bước sai), viết riêng cho chủ đề của khu vực. Boss giữ dạng bài tính trộn.
- Mỗi khu vực vừa có chủ đề riêng vừa rèn thêm một nhóm kỹ năng tư duy (cột "Tư duy rèn thêm"), để trẻ gặp đủ loại tư duy khi đi hết bản đồ.
- **Tháp Trí Tuệ** là khu vực tổng hợp: mỗi câu có thể cần kiến thức của nhiều khu vực trước.
- Mỗi câu có ít nhất 2 cách giải, giải thích từng bước theo giọng dẫn dắt, có kiểm thử bằng bộ tính toán độc lập.

### Vương Quốc Hình — độ khó theo màn

| Màn | Dạng bài | Mức |
|-----|----------|-----|
| 1 | Nhận biết hình | Dễ |
| 2 | Đếm cạnh, góc, đỉnh | Dễ |
| 3 | Góc vuông (có / không) | Dễ |
| 4 | Chu vi (cộng các cạnh) | Dễ |
| 5 | Trục đối xứng + hình phẳng / hình khối | Dễ |
| Boss 1 | Rô-bốt Tam Giác: trộn 6 dạng của màn 1–5 | Vừa |
| 6 | Diện tích đếm ô + tìm hình khác biệt | Dễ |
| 7 | Nhận biết hình + tên khối + góc nhọn / tù | Vừa |
| 8 | Chu vi, diện tích (dài × rộng), đếm hình ẩn | Vừa |
| 9 | Thoi, bình hành, thang + đếm trục đối xứng + khác biệt theo tính chất + đếm mặt / cạnh khối | Khó |
| 10 | Tìm ngược chiều rộng, hình chữ L, đếm hình ẩn, hình lõm, đếm góc vuông | Khó |
| Boss 2 | Vua Đa Giác: trộn cả 9 dạng | Khó |

Mỗi màn thường xen kẽ 4 bài tư duy về chu vi, diện tích (khoảng 40% số câu).

### Đã có (tính đến 12/2026)

- 4 khu vực chơi được (1, 2, 3, 5), mỗi khu vực 10 màn + 2 Boss.
- 44 dạng bài: 28 dạng tính toán + 16 bài tư duy giải toán.
- Giải thích từng bước, "Thử cách khác" tương tác.
- Âm thanh hiệu ứng tự tạo bằng Web Audio API.
- PWA cài được, chạy offline, tự cập nhật.
- 890+ kiểm thử tự động.

### Việc tiếp theo

- [ ] Khu vực 4 — Hang Biến Hóa (phân số & số thập phân)
- [x] Khu vực 5 — Vương Quốc Hình
- [ ] Khu vực 6 — Biển Đo Lường
- [ ] Khu vực 7 — Thung Lũng Dữ Liệu
- [ ] Khu vực 8 — Tháp Trí Tuệ (tổng hợp)
- [ ] Lồng tiếng đọc đề cho trẻ nhỏ
- [ ] User testing với 2–3 học sinh tiểu học

### Nhật ký phát triển

| Ngày | Thay đổi |
|------|----------|
| 2026-12-11 | MVP 1.0: Làng Số Học, Rừng Phép Nhân, PWA, âm thanh Web Audio, 13 dạng bài |
| 2026-12-11 | Giải thích từng bước nổi đè bàn phím, không kéo dài màn hình |
| 2026-12-11 | Mở Lâu Đài Logic: 6 dạng bài quy luật, 10 màn + 2 Boss |
| 2026-12-11 | Thêm 12 bài tư duy giải toán (chọn bước đầu, tự xây lời giải, cách nào nhanh hơn, tìm bước sai), 31 dạng bài, 709 test |
| 2026-12-21 | Lập lộ trình 8 khu vực, thêm nhật ký phát triển vào README |
| 2026-12-21 | Mở Vương Quốc Hình (khu vực 5): 9 dạng bài hình học vẽ bằng SVG + 4 bài tư duy (chu vi, diện tích), 10 màn + 2 Boss (Rô-bốt Tam Giác, Vua Đa Giác), huy hiệu Kiến trúc sư hình học; 44 dạng bài, 892 test |
