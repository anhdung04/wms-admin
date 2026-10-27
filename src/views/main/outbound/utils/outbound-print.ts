import type { OutboundType } from '~/api/outbound/types';

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function printOutboundDetail(detail: OutboundType, title: string) {
  const rows = (detail.items ?? [])
    .map((item, idx) => {
      const productLabel = item.product
        ? `${item.product.sku} - ${item.product.name}`
        : item.productId;
      const uomLabel = item.uom?.abbreviation || item.uom?.name || item.uomId;
      return `<tr>
        <td style="text-align: center;">${idx + 1}</td>
        <td>${escapeHtml(productLabel)}</td>
        <td style="text-align: center;">${escapeHtml(uomLabel)}</td>
        <td style="text-align: right;">${item.requestedQuantity}</td>
        <td style="text-align: right;">${item.allocatedQuantity}</td>
        <td style="text-align: right;">${item.pickedQuantity}</td>
        <td style="text-align: right;">${item.shippedQuantity}</td>
      </tr>`;
    })
    .join('');

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)} - ${escapeHtml(detail.referenceNumber)}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif; padding: 32px; color: #111; }
    h1 { font-size: 22px; margin-bottom: 8px; text-transform: uppercase; }
    .header { border-bottom: 2px solid #333; padding-bottom: 12px; margin-bottom: 20px; }
    table { width: 100%; border-collapse: collapse; margin-top: 16px; }
    th, td { border: 1px solid #ddd; padding: 8px; font-size: 13px; }
    th { background: #f5f5f5; font-weight: 600; text-align: left; }
    .meta { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 24px; font-size: 13px; margin-bottom: 16px; }
    .meta div { margin-bottom: 4px; }
    .signatures { display: grid; grid-template-columns: 1fr 1fr 1fr; margin-top: 48px; text-align: center; font-size: 13px; }
    .signatures div { height: 100px; }
    @media print { body { padding: 0; } }
  </style>
</head>
<body>
  <div class="header">
    <h1>${escapeHtml(title)}</h1>
    <div>Số chứng từ: <strong>${escapeHtml(detail.referenceNumber)}</strong></div>
  </div>

  <div class="meta">
    <div><strong>Kho xuất:</strong> ${escapeHtml(
      detail.warehouse ? `${detail.warehouse.code} - ${detail.warehouse.name}` : detail.warehouseId,
    )}</div>
    <div><strong>Khách hàng:</strong> ${escapeHtml(
      detail.customer ? `${detail.customer.code} - ${detail.customer.name}` : '-',
    )}</div>
    <div><strong>Trạng thái:</strong> ${escapeHtml(detail.status)}</div>
    <div><strong>Ngày hẹn giao:</strong> ${escapeHtml(detail.requestedShipDate ?? '-')}</div>
    <div><strong>Ngày xuất hàng:</strong> ${escapeHtml(
      detail.shippedDate ? new Date(detail.shippedDate).toLocaleString() : '-',
    )}</div>
    <div style="grid-column: 1 / -1;"><strong>Ghi chú:</strong> ${escapeHtml(detail.note ?? '-')}</div>
  </div>

  <table>
    <thead>
      <tr>
        <th style="width: 40px; text-align: center;">STT</th>
        <th>Sản phẩm</th>
        <th style="width: 80px; text-align: center;">ĐVT</th>
        <th style="width: 90px; text-align: right;">SL Yêu cầu</th>
        <th style="width: 90px; text-align: right;">SL Phân bổ</th>
        <th style="width: 90px; text-align: right;">SL Đã nhặt</th>
        <th style="width: 90px; text-align: right;">SL Đã xuất</th>
      </tr>
    </thead>
    <tbody>
      ${rows}
    </tbody>
  </table>

  <div class="signatures">
    <div>
      <strong>Người lập phiếu</strong>
      <p style="margin-top: 60px;">(Ký, ghi rõ họ tên)</p>
    </div>
    <div>
      <strong>Thủ kho</strong>
      <p style="margin-top: 60px;">(Ký, ghi rõ họ tên)</p>
    </div>
    <div>
      <strong>Người nhận hàng</strong>
      <p style="margin-top: 60px;">(Ký, ghi rõ họ tên)</p>
    </div>
  </div>
</body>
</html>`;

  const printWindow = window.open('', '_blank');
  if (printWindow) {
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 250);
  }
}
