export interface InboundImportLineRow {
  sku: string;
  quantity: number;
  uom?: string;
  batchNumber?: string;
  expiryDate?: string;
}

const HEADER_ALIASES: Record<string, keyof InboundImportLineRow> = {
  sku: 'sku',
  product: 'sku',
  productsku: 'sku',
  quantity: 'quantity',
  qty: 'quantity',
  plannedquantity: 'quantity',
  uom: 'uom',
  unit: 'uom',
  batch: 'batchNumber',
  batchnumber: 'batchNumber',
  lot: 'batchNumber',
  expiry: 'expiryDate',
  expirydate: 'expiryDate',
  exp: 'expiryDate',
};

function normalizeHeader(value: string) {
  return value.trim().toLowerCase().replace(/[\s_-]+/g, '');
}

function parseCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }
    if (char === ',' && !inQuotes) {
      cells.push(current.trim());
      current = '';
      continue;
    }
    current += char;
  }
  cells.push(current.trim());
  return cells;
}

export function parseInboundLinesCsv(text: string): InboundImportLineRow[] {
  const lines = text
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean);

  if (!lines.length) return [];

  const firstCells = parseCsvLine(lines[0]);
  const headerMap = firstCells.map(cell => HEADER_ALIASES[normalizeHeader(cell)]);
  const hasHeader = headerMap.some(Boolean);
  const dataLines = hasHeader ? lines.slice(1) : lines;

  return dataLines
    .map(line => {
      const cells = parseCsvLine(line);
      if (!hasHeader) {
        const [sku, quantityRaw, uom, batchNumber, expiryDate] = cells;
        const quantity = Number(quantityRaw);
        if (!sku || !Number.isFinite(quantity) || quantity <= 0) return null;
        return {
          sku: sku.trim(),
          quantity,
          uom: uom?.trim() || undefined,
          batchNumber: batchNumber?.trim() || undefined,
          expiryDate: expiryDate?.trim() || undefined,
        } satisfies InboundImportLineRow;
      }

      const row: Partial<InboundImportLineRow> = {};
      headerMap.forEach((key, index) => {
        if (!key) return;
        const value = cells[index]?.trim();
        if (!value) return;
        if (key === 'quantity') {
          row.quantity = Number(value);
        } else if (key === 'sku') {
          row.sku = value;
        } else if (key === 'uom') {
          row.uom = value;
        } else if (key === 'batchNumber') {
          row.batchNumber = value;
        } else if (key === 'expiryDate') {
          row.expiryDate = value;
        }
      });

      if (!row.sku || !row.quantity || row.quantity <= 0) return null;
      return row as InboundImportLineRow;
    })
    .filter((row): row is InboundImportLineRow => row !== null);
}

export function downloadInboundLinesTemplate() {
  const content =
    'sku,quantity,uom,batchNumber,expiryDate\nSKU-001,10,PCS,LOT-001,2026-12-31\n';
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'inbound-lines-template.csv';
  link.click();
  URL.revokeObjectURL(url);
}
