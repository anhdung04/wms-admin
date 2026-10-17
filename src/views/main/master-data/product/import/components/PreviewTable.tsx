import { Table, Tag, Tooltip } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useState } from 'react';
import type { ImportRowResult } from '~/api/product/types';

interface Props {
  rows: ImportRowResult[];
}

const PAGE_SIZE = 10;

const boolLabel = (v: unknown) => {
  if (v === undefined || v === null || v === '') return '—';
  const s = String(v).toUpperCase().trim();
  return s === 'TRUE' || s === '1' || s === 'CÓ' || s === 'YES' ? 'Có' : 'Không';
};

const strLabel = (v: unknown) => (v === undefined || v === null || v === '' ? '—' : String(v));

export const PreviewTable = ({ rows }: Props) => {
  const [currentPage, setCurrentPage] = useState(1);

  const statusTag = (row: ImportRowResult) => {
    if (row.status === 'error') {
      return <Tag color="error">
❌ Lỗi (
{row.errors.length}
)
             </Tag>;
    }
    if (row.action === 'update') {
      return <Tag color="warning">🔄 Cập nhật</Tag>;
    }
    return <Tag color="success">✅ Tạo mới</Tag>;
  };

  const columns: ColumnsType<ImportRowResult> = [
    {
      title: '#',
      width: 55,
      fixed: 'left',
      render: (_, __, index) => <span style={{ color: '#888' }}>{(currentPage - 1) * PAGE_SIZE + index + 1}</span>,
    },
    {
      title: 'Trạng thái',
      width: 120,
      fixed: 'left',
      render: (_, row) => statusTag(row),
    },
    {
      title: 'Mã SKU',
      width: 130,
      render: (_, r) => <span style={{ fontWeight: 600 }}>{strLabel(r.data.sku)}</span>,
    },
    {
      title: 'Tên sản phẩm',
      width: 200,
      ellipsis: true,
      render: (_, r) => strLabel(r.data.name),
    },
    {
      title: 'Mã danh mục',
      width: 130,
      render: (_, r) => strLabel(r.data.category_code),
    },
    {
      title: 'ĐVT cơ sở',
      width: 110,
      render: (_, r) => strLabel(r.data.base_uom_abbreviation),
    },
    {
      title: 'Mã vạch',
      width: 130,
      render: (_, r) => strLabel(r.data.barcode),
    },
    {
      title: 'Quản lý lô',
      width: 100,
      render: (_, r) => boolLabel(r.data.lot_management),
    },
    {
      title: 'Quản lý HSD',
      width: 110,
      render: (_, r) => boolLabel(r.data.expiry_management),
    },
    {
      title: 'Theo dõi Serial',
      width: 115,
      render: (_, r) => boolLabel(r.data.serial_tracking),
    },
    {
      title: 'Điều kiện lưu trữ',
      width: 150,
      ellipsis: true,
      render: (_, r) => strLabel(r.data.storage_condition),
    },
    {
      title: 'Chi tiết lỗi',
      width: 280,
      fixed: 'right',
      render: (_, row) => {
        if (row.status !== 'error' || !row.errors.length) return null;
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {row.errors.map((err, i) => (
              <Tooltip key={i} title={`Cột: ${err.field}`}>
                <span style={{ color: '#ff4d4f', fontSize: 12 }}>
                  •
{' '}
{err.message}
                </span>
              </Tooltip>
            ))}
          </div>
        );
      },
    },
  ];

  return (
    <Table<ImportRowResult>
      rowKey="rowIndex"
      columns={columns}
      dataSource={rows}
      size="small"
      scroll={{ x: 1600 }}
      pagination={{
        pageSize: PAGE_SIZE,
        current: currentPage,
        onChange: p => setCurrentPage(p),
        showTotal: total => `Tổng cộng: ${total} dòng`,
      }}
      rowClassName={row => {
        if (row.status === 'error') return 'ant-table-row-error';
        if (row.action === 'update') return 'ant-table-row-warning';
        return '';
      }}
    />
  );
};
