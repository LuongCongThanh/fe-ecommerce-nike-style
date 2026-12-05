import type { Metadata } from 'next';

import { Viewer3DPrototypeGallery } from '@/app/[locale]/(shop)/products/_lib/components/detail/Viewer3DPrototypeGallery';
import { PageShell } from '@/shared/components/PageShell';

export const metadata: Metadata = {
  title: 'Prototype Trình xem 3D',
  robots: { index: false, follow: false },
};

const MODEL_URL = '/prototype/sheen-chair/SheenChair.glb';

/** Throwaway page for ticket 73 (branch `chore/73-pdp-3d-viewer-prototype-code`, never merged). */
export default function Viewer3DPrototypePage() {
  return (
    <PageShell.Browse className="py-6 md:py-10">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <Viewer3DPrototypeGallery posterSrc="/prototype/sheen-chair/poster.jpg" posterAlt="Ghế SheenChair (model mẫu)" modelUrl={MODEL_URL} />
        <div className="flex flex-col gap-4 lg:sticky lg:top-24 lg:self-start">
          <h1 className="text-3xl font-bold tracking-tight">Prototype Trình xem 3D</h1>
          <p className="text-muted-foreground text-sm">
            Bản thử kỹ thuật bằng model mẫu SheenChair (Khronos, CC0). Không phải sản phẩm đang bán; chỉ kiểm chứng tải khi bấm, đổi chất liệu, lỗi và
            thử lại, bàn phím và dọn tài nguyên.
          </p>
          <button type="button" className="bg-foreground text-background min-h-11 rounded-full px-6 text-sm font-medium">
            Nút mua nằm ngoài canvas (demo)
          </button>
        </div>
      </div>
    </PageShell.Browse>
  );
}
