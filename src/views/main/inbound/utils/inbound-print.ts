import type { InboundType } from '~/api/inbound/types';

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function printInboundDetail(detail: InboundType, title: string) {
  const rows = (detail.items ?? [])
    .map(item => {
      const productLabel = item.product
        ? `${item.product.sku} - ${item.product.name}`
        : item.productId;
      const uomLabel = item.uom?.abbreviation || item.uom?.name || item.uomId;
      return `<tr>
        <td>${escapeHtml(productLabel)}</td>
        <td>${escapeHtml(uomLabel)}</td>
        <td>${item.plannedQuantity}</td>
        <td>${item.receivedQuantity}</td>
        <td>${escapeHtml(item.batchNumber ?? '-')}</td>
        <td>${escapeHtml(item.expiryDate ?? '-')}</td>
      </tr>`;
    })
    .join('');

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)}</title>
  <style>
    body { font-family: Arial, sans-serif; padding: 24px; color: #111; }
    h1 { font-size: 20px; margin-bottom: 16px; }
    table { width: 100%; border-collapse: collapse; margin-top: 16px; }
    th, td { border: 1px solid #ddd; padding: 8px; text-align: left; font-size: 12px; }
    th { background: #f5f5f5; }
    .meta { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 24px; font-size: 13px; }
    .meta div { margin-bottom: 4px; }
    @media print { body { padding: 0; } }
  </style>
</head>
<body>
  <h1>${escapeHtml(title)}</h1>
  <div class="meta">
    <div><strong>Reference:</strong> ${escapeHtml(detail.referenceNumber)}</div>
    <div><strong>Status:</strong> ${escapeHtml(detail.status)}</div>
    <div><strong>Warehouse:</strong> ${escapeHtml(
      detail.warehouse ? `${detail.warehouse.code} - ${detail.warehouse.name}` : detail.warehouseId,
    )}</div>
    <div><strong>Supplier:</strong> ${escapeHtml(
      detail.supplier ? `${detail.supplier.code} - ${detail.supplier.name}` : '-',
    )}</div>
    <div><strong>Planned arrival:</strong> ${escapeHtml(detail.plannedArrivalDate ?? '-')}</div>
    <div><strong>Received date:</strong> ${escapeHtml(
      detail.receivedDate ? new Date(detail.receivedDate).toLocaleString() : '-',
    )}</div>
    <div style="grid-column: 1 / -1;"><strong>Note:</strong> ${escapeHtml(detail.note ?? '-')}</div>
  </div>
  <table>
    <thead>
      <tr>
        <th>Product</th>
        <th>UOM</th>
        <th>Planned</th>
        <th>Received</th>
        <th>Batch</th>
        <th>Expiry</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>
  <script>window.onload = () => { window.print(); };</script>
</body>
</html>`;

  const printWindow = window.open('', '_blank', 'noopener,noreferrer,width=900,height=700');
  if (!printWindow) return;
  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
}
