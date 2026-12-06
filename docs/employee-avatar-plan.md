# Kế hoạch avatar nhân viên chibi

## Trạng thái hiện tại

- Tạm dừng toàn bộ việc generate ảnh mới.
- Không tích hợp các ảnh toàn thân đã generate thử nghiệm vào app.
- Renderer SVG hiện tại chỉ là bản thử nghiệm kỹ thuật, chưa đạt chất lượng concept đã duyệt.
- Hướng triển khai chính thức: avatar nhiều lớp, mỗi lớp là một asset độc lập nhưng dùng chung canvas và pose chuẩn.

## Mục tiêu

Tạo avatar nhân viên có chất lượng minh họa giống concept chibi đã duyệt, đồng thời vẫn thay đổi được:

- Giới tính.
- Màu da.
- Kiểu tóc và màu tóc.
- Trang phục và màu trang phục.
- Phụ kiện.

Không generate lại cả nhân vật cho từng tổ hợp. Một avatar được ghép từ các lớp độc lập.

## Kiến trúc layer

Tất cả asset dùng cùng canvas `1024 × 1536 px`, nền trong suốt và cùng điểm neo.

Thứ tự render từ sau ra trước:

1. `shadow`: bóng dưới chân.
2. `hair-back`: phần tóc nằm sau đầu và vai.
3. `legs`: chân hoặc quần phía dưới.
4. `shoes`: giày độc lập.
5. `outfit-back`: phần áo/quần nằm sau tay.
6. `arms-back`: cánh tay nằm sau thân.
7. `neck`: cổ.
8. `head-base`: đầu, tai và màu da cơ bản.
9. `face`: mắt, lông mày, mũi, miệng và má.
10. `outfit-front`: áo, quần, cổ áo, logo và thẻ nhân viên.
11. `arms-front`: tay và bàn tay phía trước.
12. `hair-front`: mái tóc nằm trước trán và mặt.
13. `accessory`: kính, tai nghe hoặc mũ.
14. `foreground-detail`: highlight hoặc chi tiết hoàn thiện nếu cần.

## Phân chia asset

### 1. Đầu và khuôn mặt

- `head-base`: hình đầu, tai, cổ và vùng da.
- `head-skin-mask`: mask để đổi màu da mà vẫn giữ highlight và shadow.
- `face-default`: biểu cảm mặc định.
- `face-happy`, `face-calm`, `face-confident`: để mở rộng sau, chưa cần thêm vào API ở giai đoạn đầu.
- Nam và nữ có `head-base` riêng nhưng phải cùng kích thước và điểm neo.

### 2. Tóc

Mỗi kiểu tóc tách thành hai lớp khi cần:

- `hair-back/<style>.png`.
- `hair-front/<style>.png`.
- `hair-mask/<style>.png` dùng để đổi màu tóc.

Kiểu tóc giai đoạn đầu:

- `classic`.
- `short`.
- `spiky`.
- `bob`.
- `long`.

Không generate lại đầu, mặt, áo quần hoặc giày khi tạo một kiểu tóc mới.

### 3. Áo quần

Mỗi bộ trang phục gồm:

- `outfit-back/<style>.png` nếu có phần nằm sau tay.
- `outfit-front/<style>.png`.
- `outfit-mask/<style>.png` để đổi màu chính.
- Logo `TRED` và thẻ nhân viên nằm trong lớp chi tiết, không bị tint theo màu áo.

Trang phục giai đoạn đầu:

- `tred`: polo TRED xanh có viền trắng và thẻ nhân viên.
- `casual`: áo đời thường.
- `formal`: áo công sở.
- `creative`: trang phục sáng tạo.

Quần có thể dùng chung ở giai đoạn đầu. Nếu cần thay đổi kiểu quần thì tách thêm `bottom/<style>.png`.

### 4. Tay và pose

- Giai đoạn đầu chỉ dùng một pose chuẩn: tay trái giơ ngón cái, tay phải đặt trong túi.
- Tay được tách khỏi áo để đổi màu da độc lập.
- Phần tay nằm trước và sau thân phải chia thành `arms-front` và `arms-back`.
- Nam và nữ dùng bộ tay riêng để giữ đúng tỷ lệ cơ thể.

### 5. Giày

- Giày là layer độc lập, không gộp vào chân hoặc quần.
- Giai đoạn đầu dùng `sneaker-black-white` đúng concept.
- Cấu trúc cho phép thêm `formal-shoes`, `sport-shoes` sau này.
- Giày của nam và nữ phải cùng điểm đặt chân để không làm avatar nhảy vị trí khi đổi giới tính.

### 6. Phụ kiện

- `none` không render layer.
- `glasses`.
- `headphones`.
- `cap`.

Phụ kiện phải bám theo điểm neo của đầu, không chứa lại đầu hoặc tóc.

## Cấu trúc thư mục đề xuất

```text
src/assets/avatar/v2/
  manifest.ts
  common/
    shadow.png
    shoes/
      sneaker-black-white.png
  masculine/
    head/
      base.png
      skin-mask.png
    face/
      default.png
    arms/
      back.png
      front.png
      skin-mask.png
    hair/
      classic-back.png
      classic-front.png
      classic-mask.png
      short-back.png
      short-front.png
      short-mask.png
      ...
    outfit/
      tred-back.png
      tred-front.png
      tred-mask.png
      ...
  feminine/
    head/
    face/
    arms/
    hair/
    outfit/
  accessories/
    glasses.png
    headphones.png
    cap.png
```

## Hợp đồng kỹ thuật của asset

Mỗi file phải đáp ứng toàn bộ điều kiện sau:

- PNG RGBA thật, pixel góc có alpha bằng `0`.
- Kích thước đúng `1024 × 1536 px`.
- Không tự crop theo nội dung.
- Nhân vật dùng cùng baseline chân và trục giữa.
- Không chứa background, UI, chữ thừa hoặc watermark.
- Không chứa chi tiết thuộc layer khác.
- Khi chồng tất cả layer ở tọa độ `(0, 0)`, nhân vật phải khớp tuyệt đối.
- Highlight, shadow và nét viền phải đồng nhất giữa mọi layer.

## Mapping với dữ liệu hiện tại

`AvatarConfig` hiện có đủ cho giai đoạn đầu:

```ts
type AvatarConfig = {
  gender: 'MASCULINE' | 'FEMININE';
  skinTone: 'LIGHT' | 'WARM' | 'TAN' | 'DEEP';
  hairStyle: 'CLASSIC' | 'SHORT' | 'SPIKY' | 'BOB' | 'LONG';
  hairColor: string;
  outfitStyle: 'TRED' | 'CASUAL' | 'FORMAL' | 'CREATIVE';
  outfitColor: string;
  accessory: 'NONE' | 'GLASSES' | 'HEADPHONES' | 'CAP';
};
```

Giai đoạn này chưa cần migration API. Kiểu giày, pose và biểu cảm dùng giá trị mặc định. Chỉ mở rộng schema khi UI thực sự cho phép người dùng chọn các thuộc tính đó.

## Renderer trong app

`CrewAvatar` sẽ không vẽ lại nhân vật bằng CSS hoặc SVG đơn giản. Component chỉ làm ba việc:

1. Đọc `AvatarConfig`.
2. Lấy đường dẫn asset từ `manifest.ts`.
3. Chồng các layer tuyệt đối trong một canvas có tỷ lệ cố định.

Màu da, tóc và áo được áp dụng thông qua mask riêng. Không dùng filter cho toàn bộ ảnh vì filter sẽ làm sai màu mắt, logo, da và quần áo.

Pseudo-code:

```tsx
<AvatarCanvas>
  <Layer src={shadow}/>
  <TintedLayer src={hairBack} mask={hairMask} color={hairColor}/>
  <Layer src={legs}/>
  <Layer src={shoes}/>
  <Layer src={outfitBack}/>
  <TintedLayer src={armsBack} mask={skinMask} color={skinColor}/>
  <TintedLayer src={headBase} mask={headMask} color={skinColor}/>
  <Layer src={face}/>
  <Layer src={outfitFront}/>
  <TintedLayer src={armsFront} mask={skinMask} color={skinColor}/>
  <TintedLayer src={hairFront} mask={hairMask} color={hairColor}/>
  <Layer src={accessory}/>
</AvatarCanvas>
```

## Quy trình generate asset

Chỉ bắt đầu lại sau khi plan này được duyệt.

1. Khóa một ảnh master nam và một ảnh master nữ đúng concept.
2. Khóa canvas, pose, baseline chân và tỷ lệ đầu/thân.
3. Tạo `head-base`, `face`, `arms`, `outfit`, `shoes` bằng cách tách từ master; không generate lại toàn thân.
4. Kiểm tra từng layer trên nền caro để phát hiện viền bẩn và background còn sót.
5. Tạo tóc từng kiểu bằng cách thay đúng layer tóc, giữ nguyên mọi thành phần khác.
6. Tạo trang phục từng kiểu bằng cách thay đúng layer áo quần, giữ nguyên đầu, tóc, tay và giày.
7. Tạo mask màu từ layer đã duyệt.
8. Chỉ đưa asset vào `src/assets/avatar/v2` sau khi qua kiểm tra kích thước, alpha và alignment.

## Kiểm thử bắt buộc

### Asset QA

- Kiểm tra kích thước và alpha bằng script.
- So sánh bounding box của từng layer với master.
- Render tổ hợp mặc định của nam và nữ rồi so với concept.
- Render toàn bộ 5 kiểu tóc, 4 màu da, 4 trang phục và 4 phụ kiện.

### UI QA

- Chụp ảnh thật ở viewport `390 × 844`, `430 × 932` và tablet.
- Preview không bị cắt tóc, tay, giày hoặc bóng chân.
- Footer không che option.
- Chuyển tab không làm preview nhảy kích thước.
- Thumbnail và preview chính phải dùng cùng renderer.
- Avatar nhỏ ở header vẫn nhận diện được ở kích thước `47 px`.

### Functional QA

- Mọi option thay đổi đúng layer tương ứng.
- Lưu và tải lại vẫn giữ nguyên cấu hình.
- Dữ liệu avatar cũ tiếp tục đọc được.
- Build production đạt.
- Không báo hoàn thành nếu chưa có ảnh chụp runtime để đối chiếu với concept.

## Thứ tự triển khai

1. Duyệt plan và master nam/nữ.
2. Tạo bộ layer mặc định cho nam.
3. Tạo bộ layer mặc định cho nữ.
4. Viết script kiểm tra alpha, kích thước và alignment.
5. Tạo `manifest.ts` và renderer nhiều lớp.
6. Tạo tóc, trang phục và phụ kiện theo từng layer.
7. Tích hợp UI lựa chọn.
8. Chụp runtime thực tế và đối chiếu concept.
9. Chỉ sau khi ảnh thực tế đạt mới loại bỏ renderer SVG thử nghiệm.

## Definition of Done

Tính năng chỉ được coi là hoàn thành khi:

- Nhân vật mặc định đạt cùng art direction với concept.
- Nam và nữ cùng một hệ hình ảnh và cùng tỷ lệ.
- Thay tóc không làm thay đầu, mặt, áo quần hoặc pose.
- Thay trang phục không làm thay tóc, mặt, da hoặc giày.
- Thay màu không làm mất highlight và shadow.
- Ảnh runtime mobile đã được chụp và so sánh trực tiếp với concept.
- Người duyệt xác nhận kết quả hình ảnh đạt yêu cầu.
