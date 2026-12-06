# Tài liệu Storefront

Tài liệu chia hai nhóm theo [chuẩn tài liệu chung](agents/docs-structure.md) (workspace ADR 0004, ADR 0007). Mỗi tài liệu giữ một vai trò; tài liệu dẫn về owner thay vì chép lại nội dung.

| Nhóm                     | Ở đâu                                                                                                                     | Dùng thế nào                                                        |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| **Tài liệu chính thống** | [canonical/](canonical/), [DESIGN.md](../DESIGN.md), [GLOSSARY.md](../GLOSSARY.md), [CONTRIBUTING.md](../CONTRIBUTING.md) | Luật phải tuân theo khi viết code và xây tính năng                  |
| **Tài liệu bổ trợ**      | [supporting/](supporting/)                                                                                                | Thiết kế từng tính năng, nghiên cứu. Chỉ tham khảo, không phải luật |
| Hướng dẫn agent          | [agents/](agents/)                                                                                                        | Tracker, runner, UI workflow; một phần sync từ workspace            |

Khi tài liệu nói khác nhau: source/config đúng về hành vi hiện tại → ADR đúng về quyết định → guide trong `canonical/`. Tài liệu bổ trợ không bao giờ là căn cứ để viết code. Ticket đang mở là căn cứ cho riêng tính năng của nó; khi xong, quy tắc còn dùng lâu dài phải chuyển vào `canonical/`.

Bắt đầu với [quickstart](../README.md). [CONTRIBUTING](../CONTRIBUTING.md) sở hữu Git/PR, [DESIGN](../DESIGN.md) sở hữu visual/interaction contract.

## Tài liệu chính thống

| Thư mục                                                             | Nội dung                                                                                                                                                                                              |
| ------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [canonical/business/](canonical/business/overview.md)               | Tính năng hiện có, API thật và mock; [trang chủ atelier](canonical/business/atelier-home.md), [May đo](canonical/business/tailoring.md), [Trình thiết kế 3D](canonical/business/product-3d-viewer.md) |
| [canonical/architecture/](canonical/architecture/README.md)         | Cấu trúc code, state, runtime; [tích hợp API](canonical/architecture/api-integration.md): proxy, contract, SSR reader, cutover                                                                        |
| [canonical/conventions/](canonical/conventions/code-conventions.md) | Bản đồ convention và checklist trước/sau khi tạo file                                                                                                                                                 |
| [canonical/testing/](canonical/testing/strategy.md)                 | Test gì, ở tầng nào; [traceability](canonical/testing/traceability.md)                                                                                                                                |
| [canonical/adr/](canonical/adr/)                                    | Quyết định kiến trúc và lý do lựa chọn. ADR mới tạo ở đây, đánh số tiếp theo số lớn nhất                                                                                                              |

## Tài liệu bổ trợ

| Thư mục                                               | Nội dung                                                                                                                                                                                                 |
| ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [supporting/plan/](supporting/plan/README.md)         | Ticket theo `todo`, `done`, `wontfix`; mục "Thứ tự thực hiện" giữ việc chưa làm. Thiết kế migration đã triển khai: [ticket 16 — design](supporting/plan/tasks/done/16-storefront-refactor-map/design.md) |
| [supporting/research/](supporting/research/README.md) | Nghiên cứu, không tự trở thành yêu cầu triển khai                                                                                                                                                        |

Khi thay đổi code, cập nhật đúng tài liệu sở hữu nội dung đó. `spec.md` giữ trạng thái ticket; không dùng roadmap hoặc báo cáo làm bằng chứng một tính năng đã chạy với API thật.

## Cây thư mục

```text
docs/
├── README.md
├── agents/             # tracker, runner, UI workflow, triage labels (một phần sync từ workspace)
├── canonical/          # TÀI LIỆU CHÍNH THỐNG
│   ├── adr/            # quyết định đã chấp nhận
│   ├── architecture/   # README, api-integration
│   ├── business/       # overview, atelier-home, tailoring, product-3d-viewer
│   ├── conventions/    # code-conventions
│   └── testing/        # strategy, traceability
└── supporting/         # TÀI LIỆU BỔ TRỢ
    ├── plan/           # README, tasks/{todo,done,wontfix}
    └── research/       # README; Next.js, 3d/, atelier/
```

## Khác biệt của repo này

- `canonical/business/` giữ capability hiện có (`overview.md`) và quyết định sản phẩm của Storefront (atelier, May đo, Trình thiết kế 3D). Luật nghiệp vụ đầy đủ thuộc Backend.
- Ticket có thêm `manifest.md` (danh sách file trong phạm vi) và có thể có `handoff.md` do `agent-run` để lại.
- `pnpm docs:check` kiểm tra link, anchor, frontmatter ticket và các đường dẫn đã bỏ (`scripts/check-docs.ts`). Thư mục ticket do `scripts/agent-run/tasks.ts` quy định.
- Không có `supporting/archive/`: tài liệu hết hiệu lực được xóa và đưa đường dẫn vào danh sách đã bỏ của `docs:check`.
