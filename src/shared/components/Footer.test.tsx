import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Footer } from '@/shared/components/Footer';
import { renderWithProviders } from '@/testing/render';

describe('Footer', () => {
  it('links the tailoring sections of the home page, the catalog and the account pages under the locale', () => {
    renderWithProviders(<Footer />);

    const nav = within(screen.getByRole('navigation', { name: 'Liên kết footer' }));
    expect(nav.getByRole('link', { name: 'Quy trình may đo' })).toHaveAttribute('href', '/vi/home#tailoring-process');
    expect(nav.getByRole('link', { name: 'Kiểu vest' })).toHaveAttribute('href', '/vi/home#styles');
    expect(nav.getByRole('link', { name: 'Đặt lịch tư vấn' })).toHaveAttribute('href', '/vi/home#contact');
    expect(nav.getByRole('link', { name: 'Tất cả sản phẩm' })).toHaveAttribute('href', '/vi/products');
    expect(nav.getByRole('link', { name: 'Đăng nhập' })).toHaveAttribute('href', '/vi/login');
    expect(nav.getByRole('link', { name: 'Đơn hàng của tôi' })).toHaveAttribute('href', '/vi/orders');
  });

  it('makes no unsourced claim and shows no placeholder contact details', () => {
    const { container } = renderWithProviders(<Footer />);

    expect(container.textContent).not.toMatch(/chính hãng|giao hàng nhanh|1800|support@/i);
    expect(screen.getByText(new RegExp(`© ${new Date().getFullYear().toString()}`))).toBeInTheDocument();
  });
});
