# Ảnh của web

Chép ảnh vào đúng thư mục, đúng tên, rồi chạy `npm run db:images`. Đuôi file: `.jpg`, `.png`, `.webp` hoặc `.svg`. Mỗi ảnh nên dưới 200 KB.

## `services/`: ảnh gói dịch vụ (ngang 4:3, khoảng 800×600)

Bốn ảnh theo loại dịch vụ, đủ cho mọi gói:

- `cham-soc-tai-nha-theo-gio`
- `cham-soc-nguoi-benh-sau-phau-thuat`
- `vat-ly-tri-lieu-tai-nha`
- `cham-soc-tron-goi-theo-thang`

Ảnh riêng cho từng gói (không bắt buộc, được ưu tiên hơn ảnh theo loại): `hourly-standard`, `hourly-cooking`, `premium-hourly`, `budget-hourly`, `post-op-session`, `stroke-hourly`, `hospital-escort`, `physio-visit`, `monthly-day`, `monthly-livein`.

## `providers/`: ảnh đơn vị

- `cover`: ảnh bìa chung cho mọi đơn vị (ngang, khoảng 1600×500)
- `<slug>-cover`: ảnh bìa riêng, ví dụ `van-an-cham-soc-cover.jpg`
- `<slug>-logo`: logo đơn vị (vuông, khoảng 400×400), ví dụ `van-an-cham-soc-logo.png`

Slug: `tam-an-care`, `sen-hong-homecare`, `an-phu-vat-ly-tri-lieu`, `binh-minh-elder-care`, `gia-an-companion`, `phuc-loc-senior-care`, `hien-hoa-homecare`, `thien-an-dieu-duong`, `van-an-cham-soc`, `ngoc-lan-elderly-care`, `hanh-phuc-care`, `an-nhien-home-nursing`, `minh-khang-health`.

## `caregivers/`: ảnh nhân viên (vuông, khoảng 400×400)

- Nữ: `nu-01`, `nu-02`, …
- Nam: `nam-01`, `nam-02`, …

Ảnh được chia lần lượt theo giới tính; ít ảnh hơn số nhân viên thì dùng lặp lại.
