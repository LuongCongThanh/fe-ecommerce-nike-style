# Khảo sát skill cho Storefront 3D

Ngày khảo sát: 2026-12-03. Trạng thái: Danh sách 1 gồm năm skill đang xem xét, chưa cài. Đây chưa phải quyết định cài đặt.

Phạm vi sản phẩm, viewer, prototype và brief atelier nằm ở [Giao diện web 3D](3d-storefront-ui.md). File này chỉ trả lời: skill nào hỗ trợ agent khi làm giao diện đó.

## Đánh giá 12 nguồn

Các đánh giá phù hợp dưới đây là nhận định từ README và source đọc ngày 2026-12-03, không phải kết quả benchmark chất lượng đầu ra. Bảng không pin phiên bản; commit tham chiếu chỉ ghi cho skill trong [Danh sách 1](#danh-sách-1-skill-đang-xem-xét-chưa-cài).

| Nguồn                                                                                        | Bản chất và bằng chứng                                                                                                                                                                             | Nhận định cho phạm vi đã chốt                                                                                                             |
| -------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| [UI/UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill)                     | Skill thật; có [Three.js guidelines](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/main/src/ui-ux-pro-max/data/stacks/threejs.csv) về controls, tài nguyên GPU, camera và hiệu năng | Ưu tiên làm hướng dẫn UI và checklist 3D. Đối chiếu API với phiên bản đang dùng; không chép version pin trong CSV vào dự án               |
| [Awesome DESIGN.md](https://github.com/VoltAgent/awesome-design-md)                          | Bộ sưu tập tài liệu thiết kế, có [mẫu Nike](https://github.com/VoltAgent/awesome-design-md/blob/main/design-md/nike/DESIGN.md)                                                                     | Tham khảo bố cục commerce; giữ identity và DESIGN.md của Storefront                                                                       |
| [OpenDesign](https://github.com/nexu-io/open-design)                                         | Workspace prototype và catalog; [threejs entry](https://github.com/nexu-io/open-design/blob/main/skills/threejs/SKILL.md) yêu cầu cài upstream bundle mới có đầy đủ workflow                       | Có hướng khám phá skill Three.js chuyên sâu, nhưng entry catalog chưa phải bộ skill hoàn chỉnh                                            |
| [Taste Skill](https://github.com/Leonxlnx/taste-skill/blob/main/skills/taste-skill/SKILL.md) | Skill art direction và browser gate; quy tắc hiện tại thiên ảnh thật cho shop, hạn chế shader scenes ngoài lĩnh vực kỹ thuật                                                                       | Có giá trị thẩm mỹ nhưng không ưu tiên làm chỉ đạo chính cho yêu cầu shop 3D; cần làm rõ ngoại lệ theo brief                              |
| [Impeccable](https://github.com/pbakaus/impeccable)                                          | Bộ lệnh thiết kế, critique/audit/optimize/polish; overdrive có shader, spring và scroll effects                                                                                                    | Ưu tiên review từng surface và hoàn thiện UI; không thay thế kỹ năng xử lý model/scene                                                    |
| [React Bits](https://github.com/DavidHDev/react-bits)                                        | Thư viện component và registry/MCP; Agent Kit được giới thiệu riêng với Pro                                                                                                                        | Chọn component riêng khi có nhu cầu, không coi cả thư viện là skill Three.js                                                              |
| [Emil Kowalski Skills](https://github.com/emilkowalski/skills)                               | Skill animate, review-animations, animation-performance và các skill khác                                                                                                                          | Ưu tiên chất lượng motion của UI, tránh animation cản thao tác mua; không phải chuyên khảo hiệu năng scene 3D                             |
| [Hallmark](https://github.com/nutlope/hallmark)                                              | Skill theme/custom direction và browser lint; nhiều quy tắc bố cục và visual                                                                                                                       | Có ích cho prototype/định hướng mới; chồng lấn với các skill thiết kế khác và cần tôn trọng design contract hiện hữu                      |
| [Google DESIGN.md](https://github.com/google-labs-code/design.md)                            | Đặc tả design system và công cụ lint/diff                                                                                                                                                          | Tham khảo cách lưu hệ thống thiết kế; không dựng model hoặc viewer                                                                        |
| [GSAP Skills](https://github.com/greensock/gsap-skills)                                      | 8 skill thật, gồm gsap-react, gsap-timeline, gsap-scrolltrigger, gsap-performance                                                                                                                  | Bổ sung khi cần timeline/scroll phức tạp; xoay model bằng controls chưa cần GSAP                                                          |
| [Scroll World](https://github.com/oso95/scroll-world/blob/main/skills/scroll-world/SKILL.md) | Tạo ảnh/video dựng sẵn, tua video theo vị trí scroll; có dịch vụ render phát sinh chi phí                                                                                                          | Không phù hợp cho thao tác xoay model tự do. Chỉ cân nhắc riêng cho landing page điện ảnh                                                 |
| [Canvas UI](https://github.com/DavidHDev/canvas-ui)                                          | Thư viện hiệu ứng WebGL/WebGPU; object renderer nhận GLB/glTF. Live HTML và Universal có đường render khác nhau                                                                                    | Thử nghiệm hiệu ứng chọn lọc; không mặc định dùng shader chrome/glass làm sai chất liệu sản phẩm. Live HTML có giới hạn trình duyệt riêng |

## Ba skill bổ sung được khảo sát

Phần này giải thích công dụng để tham khảo và không yêu cầu cài đặt. `web-design-guidelines` của Vercel đã được đưa vào [Danh sách 1](#danh-sách-1-skill-đang-xem-xét-chưa-cài); prototype và Uizze vẫn chỉ để tham khảo.

| Skill                                                                                                                         | Công dụng                                                                                                                 | Ví dụ trong Storefront                                                                        |
| ----------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| [web-design-guidelines — Vercel](https://github.com/vercel-labs/agent-skills/blob/main/skills/web-design-guidelines/SKILL.md) | Review code UI theo Web Interface Guidelines về accessibility, tương tác và chất lượng web; trả findings theo `file:line` | Kiểm tra nút “Xem 3D”, focus bàn phím, form chọn size, loading và thông báo lỗi               |
| [prototype — Matt Pocock](https://github.com/mattpocock/skills/blob/main/skills/engineering/prototype/SKILL.md)               | Tạo bản thử dùng tạm để trả lời một câu hỏi về logic/state model hoặc thiết kế UI                                         | So sánh viewer mở trong modal với viewer nằm cạnh ảnh sản phẩm trước khi chọn cách triển khai |
| [ui-taste — Uizze](https://uizze.sh/.well-known/skills/ui-taste/SKILL.md)                                                     | Hướng dẫn bố cục, hierarchy, hình ảnh, polish và kiểm tra giao diện đã render; có các playbook theo loại công việc        | Nghiên cứu cách trình bày trang sản phẩm, rồi áp dụng bằng component và visual system hiện có |

### Phân biệt vai trò

- **Vercel:** kiểm tra giao diện có vấn đề gì. Bộ quy tắc nằm trong `references/command.md` của skill, là snapshot pin theo commit `434b7f9` của `vercel-labs/web-interface-guidelines` kèm SHA-256; SKILL.md yêu cầu không lấy quy tắc từ mạng (đọc tại commit `53b6e3d` của `vercel-labs/agent-skills`, 2026-11-09).
- **Prototype:** thử phương án để biết nên làm thế nào. Bản thử phục vụ một câu hỏi rõ ràng, không mặc định trở thành code production.
- **Uizze:** hướng dẫn giao diện nên trông và hoạt động ra sao, từ reference đến triển khai và visual review. Skill miễn phí; MCP lấy reference/material là dịch vụ tùy chọn, tách khỏi việc cài skill. Xem [tài liệu Uizze](https://uizze.com/docs).

Nhận định: Vercel bổ sung checklist review (đã đưa vào Danh sách 1); prototype hữu ích trước khi triển khai viewer; Uizze chồng lấn đáng kể với UI/UX Pro Max và Impeccable nên dùng chọn lọc dưới director hiện có. Cả ba hỗ trợ quy trình UI, không phải bộ hướng dẫn chuyên về tải model, vật liệu hoặc tối ưu scene Three.js.

### Lệnh tham khảo

Các lệnh dưới đây chỉ minh họa nguồn cài, không phải bước triển khai đã được chốt:

```bash
npx skills add https://github.com/vercel-labs/agent-skills --skill web-design-guidelines
npx skills add https://github.com/mattpocock/skills --skill prototype
npx skills add https://uizze.sh/
```

Repo hiện có `prototype` từ Emil Kowalski; đó là nguồn khác với skill cùng tên của Matt Pocock. Nếu sau này chốt cài bản Matt, cần xử lý trùng tên có chủ đích. Endpoint Uizze hiện cung cấp `ui-taste` và `ios-design`; với Storefront, mục được đánh giá ở đây là `ui-taste`.

## Danh sách 1: skill đang xem xét, chưa cài

Danh sách này chỉ để xem xét: chưa cài, chưa pin và chưa phải bộ skill đã chốt. Cột "Hiện có" ghi kết quả kiểm kê ngày 2026-12-03. Cột "Commit tham chiếu" là commit mới nhất của nhánh mặc định upstream lúc ghi (2026-12-03), dùng để đối chiếu nếu sau này cài; khi cài, `skills-lock.json` mới là nguồn pin.

| #   | Skill                          | Vai trò dự kiến                                                          | Hiện có                                                                                                           | Commit tham chiếu |
| --- | ------------------------------ | ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------- | ----------------- |
| 1   | UI/UX Pro Max                  | Hướng dẫn UI commerce và checklist Three.js                              | Chỉ ở thư mục skill toàn cục                                                                                      | `eceaaca`         |
| 2   | Impeccable                     | Critique, audit, optimize, polish trên visual hiện có                    | Chỉ ở thư mục skill toàn cục                                                                                      | `85d0df9`         |
| 3   | Emil Kowalski Skills           | Motion UI: animate, review-animations, animation-performance             | Một phần đã pin (xem [kiểm kê](#áp-dụng-trong-repository-này)); `animate`, `animation-performance` chỉ ở toàn cục | `f2a50de`         |
| 4   | GSAP Skills                    | Chỉ khi có yêu cầu timeline/scroll mà Framer Motion không đáp ứng hợp lý | Chỉ ở thư mục skill toàn cục                                                                                      | `aed9cfd`         |
| 5   | web-design-guidelines (Vercel) | Checklist review code UI: accessibility, tương tác, chất lượng web       | Chưa có                                                                                                           | `53b6e3d`         |

Năm skill, trong đó GSAP có điều kiện. Giữ stack Three.js/R3F/Drei hiện có. Mỗi skill phục vụ một bước riêng, tránh áp đồng thời nhiều chỉ đạo art direction lên cùng surface.
Việc có skill chưa giải quyết nguồn model đúng sản phẩm, tối ưu model/texture, quyền sử dụng asset hoặc cách CMS/Backend quản lý model.
Nếu sau này cần thêm dữ liệu model qua API, phải theo API Contract flow; khảo sát này chưa quyết định thay đổi API.

## Giải thích các quyết định

### Shortlist

“Shortlist” là Danh sách 1 bên trên: năm skill kèm vai trò dự kiến, chỉ để xem xét. Đưa vào danh sách không xác nhận cài project-local, nâng phiên bản skill hay thêm dependency ứng dụng.

## Câu hỏi còn mở

- Có cài/pin skill nào trong Danh sách 1 vào repository không?

Chưa cài skill, thêm dependency hay tạo ADR. Lựa chọn skill có thể thay đổi dễ dàng nên hiện chưa cần ADR. Câu hỏi về viewer và prototype nằm ở [Giao diện web 3D](3d-storefront-ui.md).

## Áp dụng trong repository này

### Nguồn bổ sung: Anthropic frontend-design

[SKILL.md chính thức](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md) hướng dẫn art direction, typography, bố cục, nội dung, motion có chủ đích và tự critique khi xây hoặc thiết kế lại UI. Đây là hướng dẫn cho agent; không phải UI component library hay skill chuyên Three.js.

Nhận định cho Storefront: hữu ích khi cần một phương án visual mới, nhưng chồng lấn vai trò với UI/UX Pro Max và Impeccable. Chưa cần thêm vào bộ ưu tiên đã chốt. Nếu dùng sau này, đặt dưới director hiện có và giữ DESIGN.md, token, font và commerce behavior của dự án. Lệnh `npx skills add https://github.com/anthropics/skills --skill frontend-design` chọn skill này để cài qua Skills CLI; phiên này chỉ giải thích, chưa chạy lệnh cài.

Kiểm kê ngày 2026-12-03:

- Đã có trong `.agents/skills/` và pin trong `skills-lock.json`: `emil-design-eng`, `improve-animations`, `review-animations`, `find-animation-opportunities`, `animation-vocabulary`, `apple-design` (Emil), `prototype`, `hallmark`.
- Chỉ có ở thư mục skill toàn cục trên máy, chưa pin: `animate`, `animation-performance`, `animate-expo`, toàn bộ `gsap-*`, `ui-ux-pro-max`, `impeccable`.
- Chưa có ở đâu: `web-design-guidelines` (Vercel).

Có file trên máy không đồng nghĩa mọi harness tự expose skill đó.

Nếu chốt cài project-local, tuân thủ [ADR về skill upstream](../../canonical/adr/0002-external-skills-byte-identical-to-upstream.md): giữ skill ngoài byte-identical với upstream đã pin; hướng dẫn riêng của Storefront đặt trong wrapper của dự án.

[UI workflow](../../agents/ui-workflow.md) và skill `fashion-storefront-ui-director` tại `.agents/skills/` đã định tuyến UI/UX Pro Max, Impeccable, Emil và GSAP theo từng loại công việc; với skill chưa pin, director đọc source nếu harness không expose và ghi giới hạn. Không cần tạo một workflow cạnh tranh.

Đề xuất: dùng director làm đầu mối, `DESIGN.md` giữ hợp đồng visual; các skill bên ngoài là công cụ được gọi cho một bước cụ thể. Nếu cần bổ sung skill vào repository, `.agents/skills/` là nguồn chuẩn và chỉ cập nhật các mirror được chọn theo `AGENTS.md`.

Đây là đề xuất trong phiên phỏng vấn, chưa phải xác nhận cài skill hay thay đổi policy của repository.
