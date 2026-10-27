import { message } from 'antd';
import type { WaveType } from '~/api/wave/types';

function escapeHtml(value?: unknown): string {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function printWavePickList(
  wave: WaveType,
  title: string = 'BẢNG KÊ NHẶT HÀNG THEO ĐỢT (WAVE PICK LIST)',
) {
  if (!wave) {
    message.error('Không tìm thấy thông tin đợt lấy hàng để in');
    return;
  }

  // Sort tasks by fromLocation code to reflect the physical warehouse pick path
  const sortedTasks = [...(wave.tasks ?? [])].sort((a, b) => {
    const locA = a.fromLocation?.code || a.fromLocationId || '';
    const locB = b.fromLocation?.code || b.fromLocationId || '';
    return locA.localeCompare(locB);
  });

  const totalQuantity = sortedTasks.reduce((sum, t) => sum + (t.quantity || 0), 0);

  const rows =
    sortedTasks.length > 0
      ? sortedTasks
          .map((task, idx) => {
            const p = task.allocation?.inventory?.product;
            const productLabel = p ? `${p.sku} - ${p.name}` : '-';
            const batch = task.allocation?.inventory?.batchNumber || '-';
            const expiry = task.allocation?.inventory?.expiryDate
              ? new Date(task.allocation.inventory.expiryDate).toLocaleDateString()
              : '-';
            const fromLoc = task.fromLocation?.code || task.fromLocationId || '-';
            const toLoc = task.toLocation?.code || task.toLocationId || '-';
            const outboundRef = task.outbound?.referenceNumber || task.outboundId || '-';

            return `<tr>
        <td style="text-align: center;">${idx + 1}</td>
        <td style="font-weight: 700; color: #0958d9; text-align: center; font-size: 14px;">${escapeHtml(fromLoc)}</td>
        <td>${escapeHtml(productLabel)}</td>
        <td style="text-align: center; font-size: 12px;">${escapeHtml(batch)}<br><small style="color: #666;">HSD: ${escapeHtml(expiry)}</small></td>
        <td style="text-align: right; font-weight: 700; font-size: 15px; color: #531dab;">${task.quantity}</td>
        <td style="text-align: center; font-weight: 600; color: #d46b08;">${escapeHtml(toLoc)}</td>
        <td style="text-align: center; font-weight: 600;">${escapeHtml(outboundRef)}</td>
        <td style="text-align: center; width: 60px;">[ &nbsp; ]</td>
      </tr>`;
          })
          .join('')
      : `<tr><td colspan="8" style="text-align: center; padding: 20px; color: #999;">Chưa có nhiệm vụ nhặt hàng nào trong đợt này.</td></tr>`;

  const warehouseName = wave.warehouse
    ? `${wave.warehouse.code} - ${wave.warehouse.name}`
    : wave.warehouseId || '-';

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)} - ${escapeHtml(wave.code)}</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
      padding: 24px;
      color: #111;
      line-height: 1.4;
    }
    h1 {
      font-size: 18px;
      margin: 0 0 4px 0;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: #0958d9;
    }
    .header {
      border-bottom: 2px solid #0958d9;
      padding-bottom: 10px;
      margin-bottom: 14px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 12px;
    }
    th, td {
      border: 1px solid #d9d9d9;
      padding: 7px 10px;
      font-size: 13px;
    }
    th {
      background: #fafafa;
      font-weight: 600;
      text-align: left;
    }
    .meta {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: 6px 16px;
      font-size: 13px;
      margin-bottom: 12px;
      background: #fbfbfb;
      padding: 10px 14px;
      border-radius: 4px;
      border: 1px solid #eee;
    }
    .meta div { margin-bottom: 2px; }
    .signatures {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      margin-top: 36px;
      text-align: center;
      font-size: 13px;
    }
    .signatures div { height: 80px; }
    @media print {
      body { padding: 0; }
      @page { size: A4 portrait; margin: 12mm; }
    }
  </style>
</head>
<body>
  <div class="header">
    <div style="display: flex; justify-content: space-between; align-items: baseline;">
      <div>
        <h1>${escapeHtml(title)}</h1>
        <div style="font-size: 12px; color: #666;">Hệ thống Quản lý Kho WMS - Lộ trình nhặt hàng tối ưu</div>
      </div>
      <div style="text-align: right;">
        <span style="font-size: 16px; font-weight: bold; color: #0958d9; font-family: monospace;">${escapeHtml(wave.code)}</span>
      </div>
    </div>
  </div>

  <div class="meta">
    <div><strong>Kho lấy hàng:</strong> ${escapeHtml(warehouseName)}</div>
    <div><strong>Trạng thái đợt:</strong> ${escapeHtml(wave.status)}</div>
    <div><strong>Tổng SL nhặt:</strong> <span style="font-weight: 700; color: #531dab;">${totalQuantity} cái</span></div>
    <div><strong>Ngày phát hành:</strong> ${wave.releasedAt ? new Date(wave.releasedAt).toLocaleString() : '-'}</div>
    <div><strong>Số đơn hàng gom:</strong> ${wave.outbounds?.length ?? 0} đơn</div>
    <div><strong>Số nhiệm vụ:</strong> ${sortedTasks.length} vị trí</div>
    <div style="grid-column: span 3;"><strong>Ghi chú:</strong> ${escapeHtml(wave.note || '-')}</div>
  </div>

  <table>
    <thead>
      <tr>
        <th style="width: 35px; text-align: center;">STT</th>
        <th style="width: 120px; text-align: center;">Kệ lấy (Từ)</th>
        <th>Sản phẩm / SKU</th>
        <th style="width: 130px; text-align: center;">Lô / Hạn dùng</th>
        <th style="width: 75px; text-align: right;">SL Nhặt</th>
        <th style="width: 110px; text-align: center;">Vị trí tập kết</th>
        <th style="width: 110px; text-align: center;">Mã phiếu xuất</th>
        <th style="width: 60px; text-align: center;">Ký nhận</th>
      </tr>
    </thead>
    <tbody>
      ${rows}
    </tbody>
    <tfoot>
      <tr style="background: #fafafa; font-weight: bold;">
        <td colspan="4" style="text-align: right;">TỔNG CỘNG:</td>
        <td style="text-align: right; color: #531dab; font-size: 14px;">${totalQuantity}</td>
        <td colspan="3"></td>
      </tr>
    </tfoot>
  </table>

  <div class="signatures">
    <div>
      <strong>Người tạo đợt</strong>
      <p style="margin-top: 50px; color: #888;">(Ký, ghi rõ họ tên)</p>
    </div>
    <div>
      <strong>Nhân viên nhặt hàng (Picker)</strong>
      <p style="margin-top: 50px; color: #888;">(Ký, ghi rõ họ tên)</p>
    </div>
    <div>
      <strong>Thủ kho xác nhận</strong>
      <p style="margin-top: 50px; color: #888;">(Ký, ghi rõ họ tên)</p>
    </div>
  </div>
</body>
</html>`;

  // Method 1: Invisible iframe for seamless print dialog without popup blocking
  try {
    let iframe = document.getElementById('wave-print-iframe') as HTMLIFrameElement | null;
    if (!iframe) {
      iframe = document.createElement('iframe');
      iframe.id = 'wave-print-iframe';
      iframe.style.position = 'fixed';
      iframe.style.right = '0';
      iframe.style.bottom = '0';
      iframe.style.width = '0';
      iframe.style.height = '0';
      iframe.style.border = '0';
      iframe.style.visibility = 'hidden';
      document.body.appendChild(iframe);
    }

    const doc = iframe.contentWindow?.document;
    if (doc) {
      doc.open();
      doc.write(html);
      doc.close();

      setTimeout(() => {
        iframe?.contentWindow?.focus();
        iframe?.contentWindow?.print();
      }, 250);
      return;
    }
  } catch (e) {
    console.warn('Iframe printing fallback triggered:', e);
  }

  // Method 2: Fallback to window.open
  const printWindow = window.open('', '_blank');
  if (printWindow) {
    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 250);
  } else {
    message.warning(
      'Trình duyệt đã chặn cửa sổ in (Pop-up). Vui lòng cho phép popup để in bảng kê nhặt hàng.',
    );
  }
}
