# Học 3D trên web với Three.js

> **Tài liệu bổ trợ**: chỉ tham khảo, không phải luật.

- Ngày khảo sát: 2026-12-04
- Trạng thái: Tài liệu học
- Quyết định ở: [Architecture — 3D trong storefront](../../../canonical/architecture/README.md#3d-trong-storefront), [ADR 0006](../../../canonical/adr/0006-home-scroll-driven-3d-page.md), [Trình thiết kế 3D](../../../canonical/business/product-3d-viewer.md), [DESIGN.md](../../../../DESIGN.md)

Tài liệu dành cho người đã biết JavaScript hoặc TypeScript và mới học đồ họa 3D. Phần 1–7 luyện trên một Trình thiết kế 3D áo vest cho trang chi tiết sản phẩm: xoay, zoom, đổi góc nhìn và quay về ảnh khi 3D lỗi. Phần 8 nối các kiến thức đó với scene vải theo scroll của trang chủ (ticket 68, 69). Hai surface có quy định khác nhau: kéo xoay, hotspot và nút **Xem 3D** chỉ dành cho Trình thiết kế 3D; trang chủ dùng scroll gốc, không kéo xoay.

## 1. Từ mô hình 3D đến pixel

```text
Geometry trong local space → transform của object và parent → world space
→ góc nhìn camera → projection → rasterization → pixel trên canvas
```

| Thành phần       | Vai trò                                    | Thử với một chiếc áo vest                  |
| ---------------- | ------------------------------------------ | ------------------------------------------ |
| `Scene`          | Gốc của scene graph, cây chứa các object   | Nhóm thân áo, ve áo và cúc vào một `Group` |
| `BufferGeometry` | Dữ liệu đỉnh, index tam giác, normal và UV | Xem wireframe để thấy lưới tam giác        |
| `Material`       | Quy tắc bề mặt phản ứng với ánh sáng       | Cho vải len nhám hơn cúc kim loại          |
| `Mesh`           | Kết hợp geometry và material               | Gắn material cho từng phần của áo          |
| `Camera`         | Chọn góc nhìn và vùng nhìn thấy            | Đặt góc 3/4 làm góc mặc định               |
| `WebGLRenderer`  | Vẽ scene qua camera lên canvas             | Đồng bộ kích thước canvas với vùng ảnh     |

`Vector3` biểu diễn vị trí, hướng hoặc độ dời tùy ngữ cảnh. Lấy vị trí đích trừ vị trí đầu để có độ dời. Chuẩn hóa vector để lấy hướng có độ dài 1 khi vector khác zero. Three.js mặc định dùng trục Y hướng lên. `position`, `rotation` và `scale` của một object được tính trong hệ tọa độ của parent. Hãy thử dịch thân áo lệch khỏi tâm `Group`, rồi xoay `Group` quanh Y để thấy ảnh hưởng của pivot. Góc của `rotation` dùng radian. `Quaternion` hữu ích khi nội suy giữa hai hướng xoay.

`PerspectiveCamera` làm vật gần trông lớn hơn và nhận FOV theo độ. `OrthographicCamera` giữ kích thước biểu kiến theo khoảng cách, phù hợp khi cần xem hình dáng cạnh. `near` và `far` là hai mặt phẳng cắt. Với perspective, giữ `near` dương và giới hạn khoảng `near`–`far` theo scene để bảo toàn độ chính xác depth. Khi khung hiển thị đổi kích thước, cập nhật `camera.aspect` và gọi `updateProjectionMatrix()`. [Three.js — Creating a scene](https://threejs.org/manual/pages/creating-a-scene.html) · [Responsive Design](https://threejs.org/manual/pages/responsive.html)

## 2. Bài đầu tiên với Three.js thuần

Trong sandbox Vite dùng JavaScript, cài `three`, đặt `<div id="viewer" style="width: 100%; height: 320px"></div>` trong HTML và dùng đoạn sau làm module entry. Gọi hàm cleanup khi gỡ viewer trong một ứng dụng có lifecycle.

```js
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

function mountViewer(host) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 30);
  camera.position.set(3, 2, 4);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  host.appendChild(renderer.domElement);

  const geometry = new THREE.BoxGeometry(0.9, 1.4, 0.4);
  const material = new THREE.MeshStandardMaterial({ color: 0x2f3a4a, roughness: 0.8 });
  scene.add(new THREE.Mesh(geometry, material));
  scene.add(new THREE.HemisphereLight(0xffffff, 0x555555, 2));
  const key = new THREE.DirectionalLight(0xffffff, 2);
  key.position.set(3, 4, 2);
  scene.add(key);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enablePan = false;
  const draw = () => renderer.render(scene, camera);
  const resize = () => {
    const { clientWidth: width, clientHeight: height } = host;
    if (!width || !height) return;
    renderer.setSize(width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    draw();
  };

  controls.addEventListener('change', draw);
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();

  return () => {
    observer.disconnect();
    controls.removeEventListener('change', draw);
    controls.dispose();
    geometry.dispose();
    material.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };
}

mountViewer(document.querySelector('#viewer'));
```

Thử đổi `BoxGeometry` thành `SphereGeometry`, tắt từng đèn rồi đổi `roughness`. Ví dụ chỉ vẽ khi resize hoặc camera thay đổi. Nếu bật `enableDamping`, cần cập nhật controls qua các frame cho tới khi chuyển động dừng. Khi thay asset, chỉ `dispose()` tài nguyên mà viewer sở hữu và đã dùng xong. Texture có lifecycle riêng với material. [Three.js — Cleanup](https://threejs.org/manual/pages/cleanup.html)

## 3. Vật liệu, ánh sáng và model sản phẩm

`MeshStandardMaterial` dùng mô hình PBR (physically based rendering). `roughness` điều khiển độ sắc của phản xạ, `metalness` biểu diễn tính kim loại. Thử `metalness: 0` cho vải, lót và cúc sừng. Environment map cung cấp ánh sáng môi trường và chi tiết phản xạ. Thử một nguồn sáng chính và environment map trước khi thêm bóng hoặc hiệu ứng hậu kỳ. Đối chiếu màu với ảnh sản phẩm dưới một cấu hình ánh sáng cố định. Vải len, flannel hoặc nhung có lớp lông mịn bắt sáng ở rìa; `MeshPhysicalMaterial` có thêm `sheen` để mô tả lớp này (scene trang chủ dùng nó, xem phần 8).

UV là tọa độ ánh xạ texture lên bề mặt. Base color và emissive map thông thường là dữ liệu màu sRGB. Normal, roughness và metalness map chứa dữ liệu số và cần giữ nguyên giá trị. Normal map đổi hướng pháp tuyến dùng trong phép chiếu sáng, nên tạo được cảm giác có đường chỉ hoặc vân vải mà silhouette vẫn giữ nguyên. `GLTFLoader` xử lý thiết lập màu cho texture theo vai trò trong glTF. [Three.js — Color Management](https://threejs.org/manual/pages/color-management.html)

Quy trình làm một asset mẫu (nguồn model sản phẩm thật chưa chốt, xem [Brief Trình thiết kế 3D](viewer-brief.md)):

1. Trong Blender, chọn phần cần xuất, kiểm tra kích thước, hướng và pivot. Dùng ảnh có quyền sử dụng. Bake chi tiết hoặc procedural material sang texture khi cần để kết quả xuất giữ được bề mặt mong muốn.
2. Xuất glTF 2.0 dạng `.glb` để dễ phân phối model và tài nguyên nhúng. Dạng `.gltf` dùng JSON và có thể tham chiếu buffer hoặc ảnh bên ngoài.
3. Chạy Khronos glTF Validator và mở GLB trong viewer độc lập. Kiểm tra mặt trước, cạnh và lưng áo, đặc biệt là normal bị lật, texture thiếu và màu sai.
4. Load vào scene. Dùng `Box3().setFromObject(root)` để lấy tâm và kích thước thực tế. Đặt `controls.target` vào tâm và đặt camera đủ xa để chứa model kể cả ở viewport hẹp. Sau khi đổi target hoặc vị trí camera, gọi `controls.update()`.

[Three.js — Loading a glTF File](https://threejs.org/manual/pages/load-gltf.html) · [Blender glTF exporter](https://github.com/khronosgroup/gltf-blender-io) · [Khronos glTF Validator](https://github.khronos.org/glTF-Validator/)

```js
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// Đặt đoạn này trong viewer đã có scene. Phục vụ jacket.glb qua dev server.
const { scene: jacket } = await new GLTFLoader().loadAsync('/jacket.glb');
scene.add(jacket);
```

Asset có clip animation thì phát bằng `AnimationMixer` và gọi `mixer.update(deltaSeconds)` trong render loop trước khi vẽ. Với chuyển động tự lập trình, góc mới có thể tính bằng `angle += radiansPerSecond * deltaSeconds` để chuyển động nhất quán giữa các tần số khung hình. Khi tháo viewer, dừng loop và animation, rồi giải phóng tài nguyên thuộc viewer. Ở luồng tải thực tế, bắt lỗi tải và kiểm tra viewer còn tồn tại trước khi gắn model trả về. [Three.js — API reference](https://threejs.org/docs/)

## 4. Interaction và shader nhập môn

Các thao tác dưới đây dành cho Trình thiết kế 3D. Trang chủ không có kéo xoay hay hotspot ([ADR 0006](../../../canonical/adr/0006-home-scroll-driven-3d-page.md)).

- Dùng `OrbitControls` cho xoay và zoom, giới hạn khoảng cách để áo luôn nằm trong vùng nhìn hữu ích. Lưu camera mặc định và tạo nút reset.
- Để chọn một chiếc cúc bằng pointer, lấy tọa độ tương đối với `canvas.getBoundingClientRect()`, chuyển sang khoảng `[-1, 1]` với Y đảo chiều, rồi dùng `raycaster.setFromCamera(pointer, camera)` và `intersectObject(jacket, true)`. Phân biệt click với drag để thao tác xoay không kích hoạt hotspot.
- Dùng nút HTML cho góc trước, cạnh, lưng, zoom và reset. Người dùng có thể bấm hoặc chạm mà không cần kéo, cũng có thể dùng bàn phím. Giữ tên, giá, lựa chọn vải và size trong HTML. Khi người dùng yêu cầu giảm chuyển động, tắt auto-rotate và bỏ chuyển cảnh tự động. [W3C — Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html)

Trong WebGL, vertex shader tính vị trí chiếu của các đỉnh. Rasterizer chuyển tam giác thành fragment và nội suy các giá trị như UV. Fragment shader tính màu cho các fragment. `uniform` là dữ liệu dùng chung cho một lần vẽ, chẳng hạn `uTime` hoặc cường độ hiệu ứng. Sau khi viewer PBR hoạt động, thử `ShaderMaterial` trên một mặt phẳng: truyền UV từ vertex shader sang fragment shader để tạo gradient, rồi dùng `uTime` để dịch gradient. Bước tiếp theo là dời đỉnh trong vertex shader theo `sin(position.x + uTime)` để mặt phẳng gợn như vải. Phần 8 nói cách scene trang chủ làm việc này mà vẫn giữ ánh sáng PBR.

## 5. React Three Fiber và Next.js App Router

React Three Fiber (R3F) biểu diễn scene Three.js bằng JSX. `Canvas` quản lý renderer và kích thước vùng vẽ. `useLoader` tải asset thông qua Suspense. Nếu cần animation liên tục, `useFrame` nhận `delta` theo giây. Cập nhật transform qua ref trong callback này. Dùng React state cho lựa chọn của người dùng như biến thể hoặc góc nhìn. Repo đang dùng React 19 với Fiber 9 và Drei 10; xem `package.json` trước khi thử phiên bản khác. [R3F — Introduction](https://r3f.docs.pmnd.rs/getting-started/introduction)

Với Trình thiết kế 3D, repo đã chốt cách tải ([Thời điểm tải](../../../canonical/business/product-3d-viewer.md#thời-điểm-tải)): ảnh sản phẩm hiện trước; trên desktop đủ mạnh (tier `full`) model tự tải khi trình duyệt rảnh rồi thay ảnh; ở máy khác có WebGL2, code Trình thiết kế 3D được tải trước khi trình duyệt rảnh hoặc khi người mua rê chuột hay focus vào nút **Xem 3D**, còn model chỉ tải sau khi bấm. Đặt nút trong Client Component và gọi `dynamic(() => import('./product-viewer'), { ssr: false })` từ Client Component. Giữ khung ảnh ổn định theo `aspect-ratio` khi tải. Bên trong viewer, dùng Suspense cho asset đang tải, error boundary cho lỗi tải và `Canvas` fallback cho trường hợp không có WebGL. Khi gặp lỗi, người dùng vẫn có thể xem gallery ảnh. Trang chủ tải theo cách khác, xem phần 8. [Next.js — Lazy Loading](https://nextjs.org/docs/app/guides/lazy-loading)

```tsx
import { Suspense } from 'react';
import { Canvas, useLoader } from '@react-three/fiber';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

function Jacket() {
  const asset = useLoader(GLTFLoader, '/jacket.glb');
  return <primitive object={asset.scene} />;
}

// Fragment minh họa. Component cha cấp chiều cao và quản lý ảnh dự phòng.
export default function ProductViewer() {
  return (
    <Canvas frameloop="demand" dpr={[1, 1.5]} camera={{ position: [3, 2, 4] }}>
      <hemisphereLight intensity={2} />
      <directionalLight position={[3, 4, 2]} intensity={2} />
      <Suspense fallback={null}>
        <Jacket />
      </Suspense>
    </Canvas>
  );
}
```

Đoạn JSX minh họa mapping với scene thuần. Camera ví dụ giả định asset đã căn tâm và có kích thước gần bằng khối mẫu. `frameloop="demand"` hợp với viewer chỉ cần vẽ khi người dùng thao tác; khi đổi camera bằng code, gọi `invalidate()` để yêu cầu frame mới. Controls của Drei xử lý việc này cho các tương tác của chúng. Scene chạy liên tục theo scroll thì không dùng chế độ này (phần 8). `useLoader` cache theo URL. Nếu nhiều viewer cần cùng một asset, quản lý clone theo instance và tránh giải phóng tài nguyên dùng chung khi một viewer đóng. [R3F — Scaling performance](https://r3f.docs.pmnd.rs/advanced/scaling-performance)

## 6. Hiệu năng và cách chẩn đoán

Đo trang ảnh tĩnh trước rồi so với trang có 3D trên thiết bị mục tiêu. Đo với cache lạnh và cache ấm. Ghi dung lượng truyền cho JS, model, texture và decoder. Với Trình thiết kế 3D, tách thời gian từ lúc bắt đầu tải model (tự tải hoặc bấm **Xem 3D**) đến frame đầu khỏi thời gian frame khi xoay. Dùng Network và Performance của DevTools cùng `renderer.info` để xem draw calls, số tam giác và số texture. Mốc tham khảo cho màn hình 60 Hz là khoảng 16,7 ms mỗi frame cho toàn bộ công việc.

Ngưỡng của scene trang chủ (LCP, frame khi cuộn, bộ nhớ, dung lượng chunk) đã được chốt trong [report ticket 68](../../plan/tasks/done/68-home-scroll-scene-spike/report.md#đề-xuất-cho-ticket-69); số đo hiện tại ở [metric ticket 69](../../plan/tasks/done/69-home-scroll-fabric-scene/metric.md). Ngân sách của Trình thiết kế 3D (tối đa 2 MB qua mạng cho lần xem đầu) ở [brief asset](vest-asset-brief.md#ngân-sách-dung-lượng).

| Triệu chứng                       | Kiểm tra và thử nghiệm                                                                                                                                                                                                 |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Bấm xem và chờ lâu                | Tách thời gian tải JS/asset khỏi giải mã và upload lên GPU. Thử giảm kích thước texture. Đo Draco hoặc Meshopt cho geometry và KTX2 cho texture cùng chi phí decoder. Cấu hình loader tương ứng với extension đã xuất. |
| Xoay hoặc cuộn bị giật            | Giảm DPR trước để kiểm tra chi phí vẽ pixel. Thử tắt shadows và post-processing, sau đó đo draw calls và độ phức tạp mesh. DPR từ 1 lên 2 tăng số pixel khoảng bốn lần với cùng kích thước CSS.                        |
| Model đen, biến dạng hoặc mất góc | Kiểm tra đèn, material, tâm model, clipping plane, camera aspect và kích thước container. Thử `MeshBasicMaterial` trên geometry đơn giản để cô lập vấn đề.                                                             |
| Model lỗi hoặc thiếu ảnh          | Mở Network để kiểm tra URL, HTTP status, CORS và request decoder. Mở cùng asset trong validator và viewer độc lập.                                                                                                     |
| Bộ nhớ tăng khi đổi sản phẩm      | Lặp lại thao tác mở, đóng và đổi model. Kiểm tra render loop, listener, cache và quyền sở hữu texture, geometry, material.                                                                                             |

[Three.js — Responsive Design](https://threejs.org/manual/pages/responsive.html) · [Three.js — Cleanup](https://threejs.org/manual/pages/cleanup.html) · [R3F — Scaling performance](https://r3f.docs.pmnd.rs/advanced/scaling-performance)

## 7. Lộ trình thực hành

| Chặng       | Bài tập                                                  | Tiêu chí tự kiểm tra                                                                                                                |
| ----------- | -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Nền tảng    | Chạy viewer khối hộp, đổi camera và transform của parent | Giải thích được local/world space và giữ đúng tỉ lệ khi resize                                                                      |
| Asset       | Xuất một GLB, load vào scene, chỉnh PBR và căn camera    | GLB qua validator và thấy đủ chi tiết ở mặt trước, cạnh và lưng áo                                                                  |
| Interaction | Thêm góc nhìn định sẵn, zoom, reset và hotspot           | Có thể thao tác bằng chuột, touch và bàn phím                                                                                       |
| Tích hợp    | Chuyển sang R3F trong một route Next.js thử nghiệm       | Model tải theo [Thời điểm tải](../../../canonical/business/product-3d-viewer.md#thời-điểm-tải) và ảnh vẫn dùng được khi GLB trả lỗi |
| Shader      | Làm mặt phẳng gợn bằng vertex shader, rồi thêm `sheen`   | Gợn chạy theo `uTime` và ánh sáng vẫn đổi theo nếp gợn                                                                              |
| Scroll      | Đọc code scene trang chủ theo phần 8, đổi một keyframe   | Giải thích được scroll → keyframe → camera và lúc scene dừng vẽ                                                                     |
| Đo lường    | So sánh hai bản GLB, hai mức DPR hoặc scene bật/tắt      | Có số đo dung lượng, thời gian đến frame đầu và độ mượt khi xoay/cuộn                                                               |

Trước khi đưa 3D vào Storefront, kiểm theo [Commerce interaction checks](../../../../DESIGN.md#commerce-interaction-checks) và [Tiêu chí kỹ thuật của Trình thiết kế 3D](../../../canonical/business/product-3d-viewer.md#tiêu-chí-kỹ-thuật). Thêm hai điều chưa có ở đó: nhãn nút có cả tiếng Việt và tiếng Anh, và xác nhận quyền sử dụng model, texture trước khi phát hành.

## 8. Từ Trình thiết kế 3D đến scene trang chủ (ticket 68, 69)

Scene trang chủ là một tấm vải trừu tượng nằm phía sau trang, đổi góc theo scroll qua phần 1–4. Kế hoạch ở [Trang chủ atelier 3D](../../plan/initiatives/atelier-home-3d/map.md), quyết định ở [ADR 0006](../../../canonical/adr/0006-home-scroll-driven-3d-page.md), hiện trạng và quy tắc ở [Architecture — 3D trong storefront](../../../canonical/architecture/README.md#3d-trong-storefront). Bảng dưới nối từng phần đã học với code trong `src/app/[locale]/(shop)/home/_lib/components/scene/`.

| Đã học ở                       | Trang chủ làm gì                                                                                                                                                                                                                                       | Đọc ở                                           |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------- |
| Tải viewer (phần 5)            | Không có nút bấm. `HomeScene` chỉ mount khi `useCanRender3D` trả tier `full` và media query `(min-width: 1024px) and (pointer: fine)` khớp; mobile, máy yếu, reduced motion giữ DOM                                                                    | `HomeScene.tsx`, `hooks/useCanRender3D.ts`      |
| Interaction (phần 4)           | Không kéo xoay. Canvas cố định phía sau `main`, `pointer-events: none` và `aria-hidden`; con trỏ (đọc từ `window`) chỉ dời camera một chút theo kiểu parallax                                                                                          | `HomeSceneCanvas.tsx`, `src/styles/globals.css` |
| Animation (phần 3)             | `useScroll` của Framer Motion đọc scroll gốc ([ADR 0009](../../../canonical/adr/0009-scroll-motion-gsap-and-lenis.md) chuyển sang GSAP ScrollTrigger và Lenis, chưa triển khai); keyframe camera của phần 1–4 và quy tắc dừng/mờ là hàm thuần, có test | `sceneJourney.ts`                               |
| Vật liệu và shader (phần 3, 4) | `MeshPhysicalMaterial` có `sheen`; gợn vải chèn vào vertex shader qua `onBeforeCompile`, normal tính lại để sheen bắt sáng theo nếp gợn                                                                                                                | `clothMaterial.ts`                              |
| Màu                            | `NeutralToneMapping`; màu nền và màu sheen đọc từ token CSS mỗi khi đổi theme                                                                                                                                                                          | `HomeSceneCanvas.tsx`, `cssColor.ts`            |
| Frame loop (phần 5)            | Vẽ liên tục khi đang trong vùng scene, chuyển `frameloop="never"` khi phần Hàng có sẵn chạm đỉnh viewport hoặc tab ẩn                                                                                                                                  | `HomeSceneCanvas.tsx`                           |
| Lỗi (phần 5, 6)                | Mất WebGL context thì gỡ scene và về DOM tới hết lượt truy cập                                                                                                                                                                                         | `HomeSceneCanvas.tsx`                           |

Hai lỗi đã gặp khi làm ticket 68, 69: wrapper của R3F mặc định nhận pointer nên canvas phải tắt `pointer-events` riêng; và React Compiler cấm sửa giá trị lấy từ `useMemo` hoặc `useThree`, nên object three.js của scene do ref sở hữu và được tạo trong layout effect. Chi tiết ở [Architecture](../../../canonical/architecture/README.md#3d-trong-storefront).

## Đọc tiếp

- Three.js fundamentals và scene đầu tiên. [Three.js Manual](https://threejs.org/manual/) · [Creating a scene](https://threejs.org/manual/pages/creating-a-scene.html)
- Asset 3D cho web và validator. [Khronos glTF](https://www.khronos.org/gltf/) · [glTF Validator](https://github.khronos.org/glTF-Validator/)
- Chuyển từ API Three.js sang JSX và render theo yêu cầu. [R3F Introduction](https://r3f.docs.pmnd.rs/getting-started/introduction) · [Scaling performance](https://r3f.docs.pmnd.rs/advanced/scaling-performance)
- Quy định và hiện trạng 3D trong repo. [Architecture — 3D](../../../canonical/architecture/README.md#3d-trong-storefront) · [ADR 0006](../../../canonical/adr/0006-home-scroll-driven-3d-page.md) · [DESIGN.md](../../../../DESIGN.md)
- Hướng trải nghiệm và tham chiếu. [Brief Trình thiết kế 3D](viewer-brief.md) · [Tham chiếu Storefront 3D](references.md) · [Khảo sát skill](agent-skills.md) · [Trang chủ atelier 3D](../../plan/initiatives/atelier-home-3d/map.md)
