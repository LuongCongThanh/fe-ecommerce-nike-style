# Học 3D trên web với Three.js

Tài liệu bổ trợ dành cho người đã biết JavaScript hoặc TypeScript và mới học đồ họa 3D. Đích thực hành là một viewer giày có thể xoay, zoom, đổi góc nhìn và quay về ảnh sản phẩm khi 3D gặp lỗi.

## 1. Từ mô hình 3D đến pixel

```text
Geometry trong local space → transform của object và parent → world space
→ góc nhìn camera → projection → rasterization → pixel trên canvas
```

| Thành phần       | Vai trò                                    | Thử với một chiếc giày                    |
| ---------------- | ------------------------------------------ | ----------------------------------------- |
| `Scene`          | Gốc của scene graph, cây chứa các object   | Nhóm thân giày, đế và dây vào một `Group` |
| `BufferGeometry` | Dữ liệu đỉnh, index tam giác, normal và UV | Xem wireframe để thấy lưới tam giác       |
| `Material`       | Quy tắc bề mặt phản ứng với ánh sáng       | Cho cao su nhám hơn khoen kim loại        |
| `Mesh`           | Kết hợp geometry và material               | Gắn material cho từng phần của giày       |
| `Camera`         | Chọn góc nhìn và vùng nhìn thấy            | Đặt góc 3/4 làm góc mặc định              |
| `WebGLRenderer`  | Vẽ scene qua camera lên canvas             | Đồng bộ kích thước canvas với vùng ảnh    |

`Vector3` biểu diễn vị trí, hướng hoặc độ dời tùy ngữ cảnh. Lấy vị trí đích trừ vị trí đầu để có độ dời. Chuẩn hóa vector để lấy hướng có độ dài 1 khi vector khác zero. Three.js mặc định dùng trục Y hướng lên. `position`, `rotation` và `scale` của một object được tính trong hệ tọa độ của parent. Hãy thử dịch thân giày lệch khỏi tâm `Group`, rồi xoay `Group` quanh Y để thấy ảnh hưởng của pivot. Góc của `rotation` dùng radian. `Quaternion` hữu ích khi nội suy giữa hai hướng xoay.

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

  const geometry = new THREE.BoxGeometry(1.6, 0.7, 0.9);
  const material = new THREE.MeshStandardMaterial({ color: 0xbc583d, roughness: 0.7 });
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

Thử đổi `BoxGeometry` thành `SphereGeometry`, tắt từng đèn rồi đổi `roughness`. Ví dụ vẽ khi resize hoặc camera thay đổi. Nếu bật `enableDamping`, cần cập nhật controls qua các frame cho tới khi chuyển động dừng. Khi thay asset, chỉ `dispose()` tài nguyên mà viewer sở hữu và đã dùng xong. Texture có lifecycle riêng với material. [Three.js — Cleanup](https://threejs.org/manual/pages/cleanup.html)

## 3. Vật liệu, ánh sáng và model sản phẩm

`MeshStandardMaterial` dùng mô hình PBR (physically based rendering). `roughness` điều khiển độ sắc của phản xạ, `metalness` biểu diễn tính kim loại. Thử `metalness: 0` cho vải, da và cao su. Environment map cung cấp ánh sáng môi trường và chi tiết phản xạ. Thử một nguồn sáng chính và environment map trước khi thêm bóng hoặc hiệu ứng hậu kỳ. Đối chiếu màu với ảnh sản phẩm dưới một cấu hình ánh sáng cố định.

UV là tọa độ ánh xạ texture lên bề mặt. Base color và emissive map thông thường là dữ liệu màu sRGB. Normal, roughness và metalness map chứa dữ liệu số và cần giữ nguyên giá trị. Normal map đổi hướng pháp tuyến dùng trong phép chiếu sáng, nên tạo được cảm giác có đường chỉ mà silhouette vẫn giữ nguyên. `GLTFLoader` xử lý thiết lập màu cho texture theo vai trò trong glTF. [Three.js — Color Management](https://threejs.org/manual/pages/color-management.html)

Quy trình làm một asset mẫu:

1. Trong Blender, chọn phần cần xuất, kiểm tra kích thước, hướng và pivot. Dùng ảnh có quyền sử dụng. Bake chi tiết hoặc procedural material sang texture khi cần để kết quả xuất giữ được bề mặt mong muốn.
2. Xuất glTF 2.0 dạng `.glb` để dễ phân phối model và tài nguyên nhúng. Dạng `.gltf` dùng JSON và có thể tham chiếu buffer hoặc ảnh bên ngoài.
3. Chạy Khronos glTF Validator và mở GLB trong viewer độc lập. Kiểm tra góc trước, cạnh và đế, đặc biệt là normal bị lật, texture thiếu và màu sai.
4. Load vào scene. Dùng `Box3().setFromObject(root)` để lấy tâm và kích thước thực tế. Đặt `controls.target` vào tâm và đặt camera đủ xa để chứa model kể cả ở viewport hẹp. Sau khi đổi target hoặc vị trí camera, gọi `controls.update()`.

[Three.js — Loading a glTF File](https://threejs.org/manual/pages/load-gltf.html) · [Blender glTF exporter](https://github.com/khronosgroup/gltf-blender-io) · [Khronos glTF Validator](https://github.khronos.org/glTF-Validator/)

```js
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// Đặt đoạn này trong viewer đã có scene. Phục vụ shoe.glb qua dev server.
const { scene: shoe, animations } = await new GLTFLoader().loadAsync('/shoe.glb');
scene.add(shoe);
const mixer = new THREE.AnimationMixer(shoe);
if (animations.length) mixer.clipAction(animations[0]).play();
```

Chỉ dùng `AnimationMixer` khi asset có clip cần phát. Trong render loop, gọi `mixer.update(deltaSeconds)` trước khi vẽ. Với chuyển động tự lập trình, góc mới có thể tính bằng `angle += radiansPerSecond * deltaSeconds` để chuyển động nhất quán giữa các tần số khung hình. Khi tháo viewer, dừng loop và animation, rồi giải phóng tài nguyên thuộc viewer. Ở luồng tải thực tế, bắt lỗi tải và kiểm tra viewer còn tồn tại trước khi gắn model trả về. [Three.js — API reference](https://threejs.org/docs/)

## 4. Interaction và shader nhập môn

- Dùng `OrbitControls` cho xoay và zoom, giới hạn khoảng cách để giày luôn nằm trong vùng nhìn hữu ích. Lưu camera mặc định và tạo nút reset.
- Để chọn dây giày bằng pointer, lấy tọa độ tương đối với `canvas.getBoundingClientRect()`, chuyển sang khoảng `[-1, 1]` với Y đảo chiều, rồi dùng `raycaster.setFromCamera(pointer, camera)` và `intersectObject(shoe, true)`. Phân biệt click với drag để thao tác xoay không kích hoạt hotspot.
- Dùng nút HTML cho góc trước, cạnh, đế, zoom và reset. Người dùng có thể bấm hoặc chạm mà không cần kéo, cũng có thể dùng bàn phím. Giữ tên, giá, biến thể và thông tin chất liệu trong HTML. Tôn trọng `prefers-reduced-motion` bằng cách tắt auto-rotate và bỏ chuyển cảnh tự động khi người dùng yêu cầu giảm chuyển động. [W3C — Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html)

Trong WebGL, vertex shader tính vị trí chiếu của các đỉnh. Rasterizer chuyển tam giác thành fragment và nội suy các giá trị như UV. Fragment shader tính màu cho các fragment. `uniform` là dữ liệu dùng chung cho một lần vẽ, chẳng hạn `uTime` hoặc cường độ hiệu ứng. Sau khi viewer PBR hoạt động, thử `ShaderMaterial` trên một mặt phẳng, truyền UV từ vertex shader sang fragment shader để tạo gradient, rồi dùng `uTime` để dịch gradient. [Three.js — API reference](https://threejs.org/docs/)

## 5. React Three Fiber và Next.js App Router

React Three Fiber (R3F) biểu diễn scene Three.js bằng JSX. `Canvas` quản lý renderer và kích thước vùng vẽ. `useLoader` tải asset thông qua Suspense. Nếu cần animation liên tục, `useFrame` nhận `delta` theo giây. Cập nhật transform qua ref trong callback này. Dùng React state cho lựa chọn của người dùng như biến thể hoặc góc nhìn. Tài liệu R3F ghép React 19 với Fiber 9. Kiểm tra peer dependencies của Three.js, Fiber và Drei trước khi cài trong sandbox. [R3F — Introduction](https://r3f.docs.pmnd.rs/getting-started/introduction)

Giữ nội dung sản phẩm và ảnh đầu tiên trong trang Next.js. Đặt nút **Xem 3D** trong Client Component. Mount viewer sau khi bấm và gọi `dynamic(() => import('./product-viewer'), { ssr: false })` từ Client Component nếu cần tắt server pre-render cho viewer. Giữ khung ảnh ổn định theo `aspect-ratio` khi tải. Bên trong viewer, dùng Suspense cho asset đang tải, error boundary cho lỗi tải và `Canvas` fallback cho trường hợp không có WebGL. Khi gặp lỗi, người dùng vẫn có thể xem gallery ảnh. [Next.js — Lazy Loading](https://nextjs.org/docs/app/guides/lazy-loading)

```tsx
import { Suspense } from 'react';
import { Canvas, useLoader } from '@react-three/fiber';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

function Shoe() {
  const asset = useLoader(GLTFLoader, '/shoe.glb');
  return <primitive object={asset.scene} />;
}

// Fragment minh họa. Component cha cấp chiều cao và quản lý ảnh dự phòng.
export default function ProductViewer() {
  return (
    <Canvas frameloop="demand" dpr={[1, 1.5]} camera={{ position: [3, 2, 4] }}>
      <hemisphereLight intensity={2} />
      <directionalLight position={[3, 4, 2]} intensity={2} />
      <Suspense fallback={null}>
        <Shoe />
      </Suspense>
    </Canvas>
  );
}
```

Đoạn JSX minh họa mapping với scene thuần. Camera ví dụ giả định asset đã căn tâm và có kích thước gần bằng khối mẫu. Khi đổi camera bằng code trong `frameloop="demand"`, gọi `invalidate()` để yêu cầu frame mới. Controls của Drei xử lý việc này cho các tương tác của chúng. `useLoader` cache theo URL. Nếu nhiều viewer cần cùng một asset, quản lý clone theo instance và tránh giải phóng tài nguyên dùng chung khi một viewer đóng. [R3F — Scaling performance](https://r3f.docs.pmnd.rs/advanced/scaling-performance)

## 6. Hiệu năng và cách chẩn đoán

Đo trang ảnh tĩnh trước rồi so với trang có viewer trên điện thoại mục tiêu. Đo với cache lạnh và cache ấm. Ghi dung lượng truyền cho JS, model, texture và decoder. Tách thời gian từ lúc bấm **Xem 3D** đến frame đầu khỏi thời gian frame khi xoay. Dùng Network và Performance của DevTools cùng `renderer.info` để xem draw calls, số tam giác và số texture. Mốc tham khảo cho màn hình 60 Hz là khoảng 16,7 ms mỗi frame cho toàn bộ công việc. Chọn ngân sách dung lượng và thời gian dựa trên số đo của thiết bị mục tiêu.

| Triệu chứng                       | Kiểm tra và thử nghiệm                                                                                                                                                                                                 |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Bấm xem và chờ lâu                | Tách thời gian tải JS/asset khỏi giải mã và upload lên GPU. Thử giảm kích thước texture. Đo Draco hoặc Meshopt cho geometry và KTX2 cho texture cùng chi phí decoder. Cấu hình loader tương ứng với extension đã xuất. |
| Xoay giật trên điện thoại         | Giảm DPR trước để kiểm tra chi phí vẽ pixel. Thử tắt shadows và post-processing, sau đó đo draw calls và độ phức tạp mesh. DPR từ 1 lên 2 tăng số pixel khoảng bốn lần với cùng kích thước CSS.                        |
| Model đen, biến dạng hoặc mất góc | Kiểm tra đèn, material, tâm model, clipping plane, camera aspect và kích thước container. Thử `MeshBasicMaterial` trên geometry đơn giản để cô lập vấn đề.                                                             |
| Model lỗi hoặc thiếu ảnh          | Mở Network để kiểm tra URL, HTTP status, CORS và request decoder. Mở cùng asset trong validator và viewer độc lập.                                                                                                     |
| Bộ nhớ tăng khi đổi sản phẩm      | Lặp lại thao tác mở, đóng và đổi model. Kiểm tra render loop, listener, cache và quyền sở hữu texture, geometry, material.                                                                                             |

[Three.js — Responsive Design](https://threejs.org/manual/pages/responsive.html) · [Three.js — Cleanup](https://threejs.org/manual/pages/cleanup.html) · [R3F — Scaling performance](https://r3f.docs.pmnd.rs/advanced/scaling-performance)

## 7. Lộ trình thực hành

| Chặng       | Bài tập                                                  | Tiêu chí tự kiểm tra                                             |
| ----------- | -------------------------------------------------------- | ---------------------------------------------------------------- |
| Nền tảng    | Chạy viewer khối hộp, đổi camera và transform của parent | Giải thích được local/world space và giữ đúng tỉ lệ khi resize   |
| Asset       | Xuất một GLB, load vào scene, chỉnh PBR và căn camera    | GLB qua validator và thấy đủ chi tiết ở góc trước, cạnh và đế    |
| Interaction | Thêm góc nhìn định sẵn, zoom, reset và hotspot           | Có thể thao tác bằng chuột, touch và bàn phím                    |
| Tích hợp    | Chuyển sang R3F trong một route Next.js thử nghiệm       | Tải theo yêu cầu và ảnh vẫn dùng được khi GLB trả lỗi            |
| Đo lường    | So sánh hai bản GLB hoặc hai mức DPR                     | Có số đo dung lượng, thời gian đến frame đầu và độ mượt khi xoay |

### Checklist trước khi dùng trong Storefront

- [ ] Ảnh, giá và hành động mua dùng được trong lúc viewer tải và khi WebGL lỗi.
- [ ] Viewer có trạng thái tải, lỗi và lựa chọn quay lại ảnh. Khung hiển thị giữ kích thước khi đổi trạng thái.
- [ ] Có nút góc nhìn, zoom và reset. Focus dễ nhận biết. Vuốt qua vùng viewer vẫn có cách cuộn trang thuận tiện trên mobile.
- [ ] Viewer tôn trọng thiết lập giảm chuyển động. Các nút có nhãn tiếng Việt và tiếng Anh trong bản tích hợp Storefront.
- [ ] Kiểm tra cold load, thao tác xoay, đổi sản phẩm liên tiếp và đường dẫn asset lỗi trên thiết bị mục tiêu.
- [ ] Kiểm tra màu và tỷ lệ với ảnh tham chiếu. Xác nhận quyền sử dụng model và texture trước khi phát hành.

## Đọc tiếp

- Three.js fundamentals và scene đầu tiên. [Three.js Manual](https://threejs.org/manual/) · [Creating a scene](https://threejs.org/manual/pages/creating-a-scene.html)
- Asset 3D cho web và validator. [Khronos glTF](https://www.khronos.org/gltf/) · [glTF Validator](https://github.khronos.org/glTF-Validator/)
- Chuyển từ API Three.js sang JSX và render theo yêu cầu. [R3F Introduction](https://r3f.docs.pmnd.rs/getting-started/introduction) · [Scaling performance](https://r3f.docs.pmnd.rs/advanced/scaling-performance)
- Tham khảo hướng trải nghiệm sản phẩm trong repo. [3D Storefront UI](3d-storefront-ui.md) · [3D Storefront References](3d-storefront-references.md)
