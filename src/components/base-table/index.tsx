import { Table, TableProps, Dropdown, Checkbox, Button, Space } from 'antd';
import { useState, useMemo, useCallback, useEffect, ReactNode, useRef, memo } from 'react';
import type { ColumnsType, ColumnType } from 'antd/es/table';
import type { DragEndEvent, DragStartEvent, DragOverEvent } from '@dnd-kit/core';
import { DndContext, PointerSensor, useSensor, closestCenter, DragOverlay } from '@dnd-kit/core';
import { SortableContext, horizontalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import {
  HolderOutlined,
  VerticalAlignMiddleOutlined,
  SettingOutlined,
  FullscreenOutlined,
  FullscreenExitOutlined,
} from '@ant-design/icons';
import { PAGE_SIZE } from '~/common/constants/page';
import { usePreferencesStore } from '~/store/preferences';
import './table-control.less';

interface IBaseTableProps<RecordType> extends Omit<TableProps<RecordType>, 'dataSource' | 'loading' | 'columns'> {
  data: RecordType[];
  total: number;
  isLoading: boolean;
  defaultPageSize?: number;
  onPageChange?: (pageIndex: number, pageSize: number) => void;
  columns?: ColumnsType<RecordType>;
  enableColumnDrag?: boolean;
  enableColumnResize?: boolean;
  onColumnOrderChange?: (newColumns: ColumnsType<RecordType>) => void;
  /**
   * Unique identifier for this table to persist column order
   * If not provided, column order will not be persisted
   */
  tableId?: string;
}

// Component để làm cho column title có thể drag được
const DraggableTitle = memo(
  ({
    id,
    children,
    activeDragId,
    overDragId,
  }: {
    id: string;
    children: ReactNode;
    activeDragId: string | null;
    overDragId: string | null;
  }) => {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
      id,
    });

    const isActive = activeDragId === id;
    const isOver = overDragId === id && !isActive;
    const isOtherDragging = activeDragId !== null && !isActive;

    // Memoize style object để tránh tạo mới mỗi lần render
    const style = useMemo<React.CSSProperties>(
      () => ({
        transform: 'translate3d(0, 0, 0)', // Luôn reset về 0, không apply transform từ dnd-kit
        transition: isDragging
          ? 'opacity 0.2s ease, visibility 0.2s ease'
          : transition ||
            'opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1), visibility 0.3s cubic-bezier(0.4, 0, 0.2, 1), transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        width: '100%',
        position: 'relative',
        zIndex: isDragging ? 1000 : isOver ? 999 : 'auto',
        opacity: isDragging ? 0 : isOtherDragging ? 0.4 : 1, // Ẩn hoàn toàn khi đang drag
        visibility: isDragging ? 'hidden' : 'visible', // Ẩn hoàn toàn khi đang drag
      }),
      [isDragging, isOver, isOtherDragging, transition],
    );

    // Memoize className để tránh tính toán lại
    const className = useMemo(
      () =>
        `${isDragging ? 'dragging-column' : ''} ${isOver ? 'drag-over-column' : ''} ${isOtherDragging ? 'other-dragging' : ''}`.trim(),
      [isDragging, isOver, isOtherDragging],
    );

    // Memoize drag handle style
    const dragHandleStyle = useMemo<React.CSSProperties>(
      () => ({
        cursor: isDragging ? 'grabbing' : 'grab',
        color: isDragging ? '#1677ff' : '#bfbfbf',
        fontSize: 14,
        display: 'inline-flex',
        alignItems: 'center',
        padding: '0 4px',
        opacity: isDragging ? 1 : 0.6,
        transition: isDragging
          ? 'none'
          : 'opacity 0.2s cubic-bezier(0.4, 0, 0.2, 1), color 0.2s cubic-bezier(0.4, 0, 0.2, 1), transform 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
        transform: isDragging ? 'scale(1.15)' : 'scale(1)',
      }),
      [isDragging],
    );

    // Memoize children style
    const childrenStyle = useMemo<React.CSSProperties>(
      () => ({ transition: isDragging ? 'none' : 'opacity 0.2s ease' }),
      [isDragging],
    );

    // Memoize drop indicator style
    const dropIndicatorStyle = useMemo<React.CSSProperties>(
      () => ({
        animation: 'dropIndicatorPulse 1.5s ease-in-out infinite',
      }),
      [],
    );

    const handleMouseDown = useCallback((e: React.MouseEvent) => {
      e.stopPropagation();
    }, []);

    return (
      <div
        ref={setNodeRef}
        style={style}
        {...attributes}
        className={className}
        data-dragging={isDragging}
        data-drag-over={isOver}
        data-column-id={id}
      >
        <span {...listeners} className="column-drag-handle" style={dragHandleStyle} onMouseDown={handleMouseDown}>
          <HolderOutlined />
        </span>
        <span style={childrenStyle}>{children}</span>
        {/* Drop indicator - chỉ hiển thị khi đang drag over, sử dụng key để force re-render */}
        {isOver && (
          <div key={`drop-indicator-${id}-${overDragId}`} className="drop-indicator" style={dropIndicatorStyle} />
        )}
      </div>
    );
  },
);
DraggableTitle.displayName = 'DraggableTitle';

// Component để làm cho column title có thể resize được
const ResizableTitle = memo(
  ({ onResize, children, width }: { onResize: (width: number) => void; children: ReactNode; width?: number }) => {
    const cellRef = useRef<HTMLDivElement>(null);
    const [isResizing, setIsResizing] = useState(false);

    const handleMouseDown = useCallback(
      (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsResizing(true);

        const startX = e.pageX;
        const startWidth = width || (cellRef.current?.parentElement?.offsetWidth ?? 0);

        const handleMouseMove = (e: MouseEvent) => {
          const diff = e.pageX - startX;
          const newWidth = Math.max(50, startWidth + diff); // Minimum width 50px
          onResize(newWidth);
        };

        const handleMouseUp = () => {
          setIsResizing(false);
          document.removeEventListener('mousemove', handleMouseMove);
          document.removeEventListener('mouseup', handleMouseUp);
          document.body.style.cursor = '';
          document.body.style.userSelect = '';
          document.body.classList.remove('resizing');
        };

        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
        document.body.style.cursor = 'col-resize';
        document.body.style.userSelect = 'none';
        document.body.classList.add('resizing');
      },
      [width, onResize],
    );

    // Memoize styles để tránh tạo mới mỗi lần render
    const containerStyle = useMemo<React.CSSProperties>(
      () => ({
        display: 'flex',
        alignItems: 'center',
        width: '100%',
        position: 'relative',
        paddingRight: '8px',
      }),
      [],
    );

    const contentStyle = useMemo<React.CSSProperties>(
      () => ({
        flex: 1,
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        minWidth: 0,
      }),
      [],
    );

    const resizeHandleStyle = useMemo<React.CSSProperties>(
      () => ({
        position: 'absolute',
        right: 0,
        top: 0,
        bottom: 0,
        width: '12px',
        cursor: 'col-resize',
        zIndex: 10,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 4px',
        marginRight: '-4px',
      }),
      [],
    );

    const iconStyle = useMemo<React.CSSProperties>(
      () => ({
        fontSize: 12,
        color: isResizing ? '#1677ff' : '#bfbfbf',
        opacity: isResizing ? 1 : 0.6,
        pointerEvents: 'none' as const,
      }),
      [isResizing],
    );

    return (
      <div ref={cellRef} style={containerStyle}>
        <span style={contentStyle}>{children}</span>
        <span className="column-resize-handle" onMouseDown={handleMouseDown} style={resizeHandleStyle}>
          <VerticalAlignMiddleOutlined style={iconStyle} />
        </span>
      </div>
    );
  },
);
ResizableTitle.displayName = 'ResizableTitle';

const BaseTable = <RecordType extends object = any>(props: IBaseTableProps<RecordType>) => {
  const {
    data,
    total,
    isLoading,
    defaultPageSize = PAGE_SIZE,
    onPageChange,
    pagination,
    columns: propColumns,
    enableColumnDrag: propEnableColumnDrag,
    enableColumnResize: propEnableColumnResize,
    onColumnOrderChange,
    tableId,
    ...restProps
  } = props;

  // Lấy cấu hình từ preferences store để lưu/load column order, widths và visibility
  const tableColumnOrders = usePreferencesStore(state => state.tableColumnOrders);
  const tableColumnWidths = usePreferencesStore(state => state.tableColumnWidths);
  const tableColumnVisibility = usePreferencesStore(state => state.tableColumnVisibility);
  const setPreferences = usePreferencesStore(state => state.setPreferences);

  // enableColumnDrag mặc định là true, chỉ tắt khi truyền false
  const enableColumnDrag = propEnableColumnDrag ?? true;
  // enableColumnResize mặc định là true, chỉ tắt khi truyền false
  const enableColumnResize = propEnableColumnResize ?? true;
  const isPaginationDisabled = pagination === false;
  const paginationConfig =
    !isPaginationDisabled && pagination && typeof pagination === 'object' ? pagination : undefined;
  const controlledCurrent = typeof paginationConfig?.current === 'number' ? paginationConfig.current : undefined;
  const controlledPageSize = typeof paginationConfig?.pageSize === 'number' ? paginationConfig.pageSize : undefined;
  const isPaginationControlled = controlledCurrent !== undefined || controlledPageSize !== undefined;

  const [pageIndex, setPageIndex] = useState(controlledCurrent ?? 1);
  const [pageSize, setPageSize] = useState(controlledPageSize ?? defaultPageSize);
  const [activeDragId, setActiveDragId] = useState<string | null>(null);
  const [overDragId, setOverDragId] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const tableContainerRef = useRef<HTMLDivElement>(null);

  // Khởi tạo columnWidths từ preferences store hoặc từ propColumns
  const [columnWidths, setColumnWidths] = useState<Record<string, number>>(() => {
    if (!propColumns || !enableColumnResize) return {};

    // Nếu có tableId và đã lưu column widths, sử dụng widths đã lưu
    if (tableId && tableColumnWidths[tableId]) {
      return tableColumnWidths[tableId];
    }

    return {};
  });

  // Khởi tạo columnOrder từ preferences store hoặc từ propColumns
  const [columnOrder, setColumnOrder] = useState<string[]>(() => {
    if (!propColumns || !enableColumnDrag) return [];

    // Nếu có tableId và đã lưu column order, sử dụng order đã lưu
    if (tableId && tableColumnOrders[tableId]) {
      const savedOrder = tableColumnOrders[tableId];
      // Kiểm tra xem saved order có hợp lệ không (tất cả keys đều có trong propColumns)
      const propColumnKeys = propColumns.map((col, index) => col.key?.toString() || `col-${index}`);
      const isValidOrder = savedOrder.every(key => propColumnKeys.includes(key));
      if (isValidOrder && savedOrder.length === propColumnKeys.length) {
        return savedOrder;
      }
    }

    // Mặc định: sử dụng thứ tự từ propColumns
    return propColumns.map((col, index) => col.key?.toString() || `col-${index}`);
  });

  // Khởi tạo hiddenColumns từ preferences store
  // Lưu ý: preferences store lưu dưới dạng Array, cần convert sang Set
  const [hiddenColumns, setHiddenColumns] = useState<Set<string>>(() => {
    if (!tableId || !tableColumnVisibility[tableId]) return new Set<string>();
    const savedHidden = tableColumnVisibility[tableId];
    // Nếu là Array, convert sang Set; nếu đã là Set thì dùng trực tiếp
    return Array.isArray(savedHidden) ? new Set(savedHidden) : savedHidden;
  });

  // Memoize columnMap để tránh tạo lại mỗi lần render - phải khai báo trước khi sử dụng
  const columnMap = useMemo(() => {
    if (!propColumns) return new Map<string, ColumnType<RecordType>>();
    const map = new Map<string, ColumnType<RecordType>>();
    propColumns.forEach((col, index) => {
      const key = col.key?.toString() || `col-${index}`;
      map.set(key, col);
    });
    return map;
  }, [propColumns]);

  const handlePageChange = useCallback(
    (newPageIndex: number, size?: number) => {
      const nextPageSize = size || controlledPageSize || pageSize;
      setPageIndex(newPageIndex);
      onPageChange?.(newPageIndex, nextPageSize);
    },
    [onPageChange, pageSize, controlledPageSize],
  );

  const onShowSizeChange = useCallback(
    (newPageIndex: number, size: number) => {
      if (!isPaginationControlled) {
        setPageSize(size);
        setPageIndex(1); // Reset to first page when changing page size
      }
      onPageChange?.(1, size);
    },
    [onPageChange, isPaginationControlled],
  );

  useEffect(() => {
    if (controlledCurrent !== undefined) {
      setPageIndex(controlledCurrent);
    }
  }, [controlledCurrent]);

  useEffect(() => {
    if (controlledPageSize !== undefined) {
      setPageSize(controlledPageSize);
    }
  }, [controlledPageSize]);

  // Xử lý khi bắt đầu drag
  const handleDragStart = useCallback((event: DragStartEvent) => {
    setActiveDragId(event.active.id as string);
  }, []);

  const handleToggleFullscreen = useCallback(async () => {
    if (!tableContainerRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await tableContainerRef.current.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (_error) {
      // Ignore fullscreen API errors on unsupported contexts
    }
  }, []);

  // Xử lý khi drag over - đảm bảo reset ngay khi di chuyển sang cột khác
  const handleDragOver = useCallback((event: DragOverEvent) => {
    const newOverId = event.over ? (event.over.id as string) : null;
    // Luôn update để đảm bảo reset animation của cột cũ
    setOverDragId(newOverId);
  }, []);

  // Xử lý khi drag column kết thúc
  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      // Reset ngay lập tức để đảm bảo animation được reset
      setOverDragId(null);
      setActiveDragId(null);

      if (!over || active.id === over.id || !propColumns) return;

      const oldIndex = columnOrder.indexOf(active.id as string);
      const overIndex = columnOrder.indexOf(over.id as string);

      if (oldIndex === -1 || overIndex === -1) return;

      // Swap 2 cột với nhau: Khi kéo một cột qua cột khác, swap 2 cột đó
      //
      // Yêu cầu:
      // - [A, B, C] - Kéo C qua A → [C, B, A] (swap C và A)
      // - [A, B, C] - Kéo A qua C → [C, B, A] (swap A và C)
      // - [A, B, C] - Kéo B qua A → [B, A, C] (swap B và A)
      // - [A, B, C] - Kéo A qua B → [B, A, C] (swap A và B)
      //
      // Đơn giản nhất: Swap trực tiếp 2 phần tử trong array
      const newOrder = [...columnOrder];
      [newOrder[oldIndex], newOrder[overIndex]] = [newOrder[overIndex], newOrder[oldIndex]];
      setColumnOrder(newOrder);

      // Lưu column order vào preferences store nếu có tableId
      if (tableId) {
        setPreferences('tableColumnOrders', {
          ...tableColumnOrders,
          [tableId]: newOrder,
        });
      }

      // Tạo columns mới theo thứ tự mới - sử dụng columnMap đã memoize
      const newColumns = newOrder
        .map(key => columnMap.get(key))
        .filter((col): col is ColumnType<RecordType> => col !== undefined);

      onColumnOrderChange?.(newColumns);
    },
    [columnOrder, propColumns, onColumnOrderChange, tableId, tableColumnOrders, setPreferences, columnMap],
  );

  // Handler để resize column
  const handleResize = useCallback(
    (columnKey: string, width: number) => {
      setColumnWidths(prev => {
        const newWidths = { ...prev, [columnKey]: width };
        // Lưu column widths vào preferences store nếu có tableId
        if (tableId) {
          setPreferences('tableColumnWidths', {
            ...tableColumnWidths,
            [tableId]: newWidths,
          });
        }
        return newWidths;
      });
    },
    [tableId, tableColumnWidths, setPreferences],
  );

  // Handler để toggle column visibility
  const handleToggleColumnVisibility = useCallback(
    (columnKey: string, visible: boolean) => {
      setHiddenColumns(prev => {
        const newHidden = new Set(prev);
        if (visible) {
          newHidden.delete(columnKey);
        } else {
          newHidden.add(columnKey);
        }

        // Lưu column visibility vào preferences store nếu có tableId
        // Chuyển Set thành Array để có thể serialize thành JSON
        if (tableId) {
          setPreferences('tableColumnVisibility', {
            ...tableColumnVisibility,
            [tableId]: Array.from(newHidden),
          });
        }

        return newHidden;
      });
    },
    [tableId, tableColumnVisibility, setPreferences],
  );

  // Tạo menu items cho column visibility selector - phải khai báo trước orderedColumns
  const columnVisibilityMenuItems = useMemo(() => {
    if (!propColumns) return [];
    return propColumns
      .map((col, index) => {
        const columnKey = col.key?.toString() || `col-${index}`;
        const columnTitle = typeof col.title === 'function' ? col.title({}) : col.title;
        // Bỏ qua các column fixed
        if (col.fixed) return null;
        const labelElement = (
          <Checkbox
            checked={!hiddenColumns.has(columnKey)}
            onChange={e => handleToggleColumnVisibility(columnKey, e.target.checked)}
            onClick={e => e.stopPropagation()}
          >
            {columnTitle}
          </Checkbox>
        );
        return {
          key: columnKey,
          label: labelElement,
        };
      })
      .filter((item): item is { key: string; label: JSX.Element } => item !== null);
  }, [propColumns, hiddenColumns, handleToggleColumnVisibility]);

  // Sắp xếp columns theo thứ tự đã lưu và wrap title với DraggableTitle/ResizableTitle
  const orderedColumns = useMemo(() => {
    if (!propColumns) return propColumns;

    let processedColumns = propColumns;

    // Nếu enable drag, sắp xếp lại columns và wrap title
    if (enableColumnDrag && columnOrder.length > 0) {
      processedColumns = columnOrder
        .map(key => columnMap.get(key))
        .filter((col): col is ColumnType<RecordType> => col !== undefined);
    }

    // Filter columns dựa trên visibility - ẩn các cột bị hidden
    processedColumns = processedColumns.filter((col, index) => {
      const columnKey = col.key?.toString() || `col-${index}`;
      // Không ẩn các column fixed (thường là action column) và cột setting
      if (col.fixed || columnKey === '__table_setting_column__') return true;
      return !hiddenColumns.has(columnKey);
    });

    // Wrap title với DraggableTitle và/hoặc ResizableTitle
    processedColumns = processedColumns.map((col, index) => {
      const columnKey = col.key?.toString() || `col-${index}`;

      // Bỏ qua cột setting - không wrap và không resize
      if (columnKey === '__table_setting_column__') {
        return col;
      }

      // Sử dụng columnKey làm id để đảm bảo id luôn khớp với key của column
      // Điều này đảm bảo dnd-kit có thể track đúng column khi drag
      const id = columnKey;
      const savedWidth = columnWidths[columnKey];
      const originalWidth = typeof col.width === 'number' ? col.width : undefined;
      const columnWidth = savedWidth || originalWidth;

      // Bỏ qua các column fixed (thường là action column)
      if (col.fixed) {
        return {
          ...col,
          width: columnWidth || col.width,
        };
      }

      let titleContent: ReactNode = typeof col.title === 'function' ? col.title({}) : col.title;

      // Nếu enable drag, wrap với DraggableTitle
      if (enableColumnDrag) {
        titleContent = (
          <DraggableTitle id={id} activeDragId={activeDragId} overDragId={overDragId}>
            {titleContent}
          </DraggableTitle>
        );
      }

      // Nếu enable resize, wrap với ResizableTitle
      if (enableColumnResize) {
        titleContent = (
          <ResizableTitle width={columnWidth} onResize={width => handleResize(columnKey, width)}>
            {titleContent}
          </ResizableTitle>
        );
      }

      return {
        ...col,
        width: columnWidth || col.width,
        title: titleContent,
      };
    });

    // Thêm cột setting vào cuối cùng, fixed bên phải
    const settingColumn: ColumnType<RecordType> = {
      key: '__table_setting_column__',
      title: (
        <Space size={2}>
          <Button
            type="text"
            icon={isFullscreen ? <FullscreenExitOutlined /> : <FullscreenOutlined />}
            size="small"
            onClick={handleToggleFullscreen}
            style={{ padding: 0, height: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            title={isFullscreen ? 'Thoat toan man hinh' : 'Toan man hinh'}
          />
          <Dropdown menu={{ items: columnVisibilityMenuItems }} trigger={['click']} placement="bottomRight">
            <Button
              type="text"
              icon={<SettingOutlined />}
              size="small"
              style={{ padding: 0, height: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              title="Chon cot hien thi"
            />
          </Dropdown>
        </Space>
      ),
      fixed: 'right',
      width: 76,
      align: 'center',
      className: 'table-setting-column',
      onHeaderCell: () => ({
        style: { padding: '8px 4px', textAlign: 'center' },
      }),
    };

    // Luôn thêm cột setting vào cuối cùng bên phải
    // Nếu đã có cột fixed right, tìm vị trí cuối cùng của các cột fixed right và thêm vào sau
    const fixedRightColumns = processedColumns.filter(col => col.fixed === 'right');
    if (fixedRightColumns.length > 0) {
      // Tìm index của cột fixed right cuối cùng
      let lastFixedRightIndex = -1;
      for (let i = processedColumns.length - 1; i >= 0; i--) {
        if (processedColumns[i].fixed === 'right') {
          lastFixedRightIndex = i;
          break;
        }
      }
      // Thêm vào sau cột fixed right cuối cùng
      processedColumns.splice(lastFixedRightIndex + 1, 0, settingColumn);
    } else {
      // Nếu không có cột fixed right, thêm vào cuối
      processedColumns.push(settingColumn);
    }

    return processedColumns;
  }, [
    propColumns,
    columnOrder,
    enableColumnDrag,
    enableColumnResize,
    columnWidths,
    handleResize,
    activeDragId,
    overDragId,
    columnMap,
    hiddenColumns,
    columnVisibilityMenuItems,
    isFullscreen,
    handleToggleFullscreen,
  ]);

  // Memoize propColumnKeys để tránh tính toán lại
  const propColumnKeys = useMemo(
    () => (propColumns ? propColumns.map((col, index) => col.key?.toString() || `col-${index}`) : []),
    [propColumns],
  );

  // Cập nhật columnOrder khi propColumns thay đổi hoặc load từ preferences
  useEffect(() => {
    if (propColumns && enableColumnDrag && propColumnKeys.length > 0) {
      // Nếu có tableId và đã lưu column order, ưu tiên sử dụng order đã lưu
      if (tableId && tableColumnOrders[tableId]) {
        const savedOrder = tableColumnOrders[tableId];
        const isValidOrder = savedOrder.every(key => propColumnKeys.includes(key));
        if (isValidOrder && savedOrder.length === propColumnKeys.length) {
          // Có thể có columns mới được thêm vào, cần merge
          const mergedOrder = [...savedOrder, ...propColumnKeys.filter(key => !savedOrder.includes(key))];
          // So sánh nhanh hơn bằng cách so sánh length và một vài phần tử đầu
          if (
            mergedOrder.length !== columnOrder.length ||
            mergedOrder[0] !== columnOrder[0] ||
            mergedOrder[mergedOrder.length - 1] !== columnOrder[columnOrder.length - 1]
          ) {
            setColumnOrder(mergedOrder);
          }
          return;
        }
      }

      // Chỉ cập nhật nếu:
      // 1. columnOrder rỗng (lần đầu khởi tạo)
      // 2. Số lượng columns thay đổi (thêm/xóa columns)
      // 3. Có columns mới không có trong columnOrder hiện tại
      const hasNewColumns = propColumnKeys.some(key => !columnOrder.includes(key));
      if (columnOrder.length === 0 || columnOrder.length !== propColumnKeys.length || hasNewColumns) {
        setColumnOrder(propColumnKeys);
      }
    } else if (!enableColumnDrag) {
      // Reset columnOrder khi disable drag
      setColumnOrder([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [propColumnKeys, enableColumnDrag, tableId, tableColumnOrders]);

  // Cập nhật columnWidths khi propColumns thay đổi hoặc load từ preferences
  useEffect(() => {
    if (propColumns && enableColumnResize && propColumnKeys.length > 0) {
      // Nếu có tableId và đã lưu column widths, sử dụng widths đã lưu
      if (tableId && tableColumnWidths[tableId]) {
        const savedWidths = tableColumnWidths[tableId];
        // Kiểm tra xem có columns mới không có trong saved widths
        const hasNewColumns = propColumnKeys.some(key => !(key in savedWidths));

        if (!hasNewColumns && Object.keys(savedWidths).length > 0) {
          // Chỉ cập nhật nếu columnWidths rỗng hoặc có thay đổi
          // So sánh nhanh hơn bằng cách so sánh số lượng keys và một vài keys đầu
          const savedKeys = Object.keys(savedWidths);
          const currentKeys = Object.keys(columnWidths);
          if (
            currentKeys.length === 0 ||
            savedKeys.length !== currentKeys.length ||
            savedKeys[0] !== currentKeys[0] ||
            JSON.stringify(savedWidths) !== JSON.stringify(columnWidths)
          ) {
            setColumnWidths(savedWidths);
          }
        }
      }
    } else if (!enableColumnResize) {
      // Reset columnWidths khi disable resize
      setColumnWidths({});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [propColumnKeys, enableColumnResize, tableId, tableColumnWidths]);

  // Cập nhật hiddenColumns khi load từ preferences
  useEffect(() => {
    if (tableId && tableColumnVisibility[tableId]) {
      const savedHidden = tableColumnVisibility[tableId];
      // Convert Array thành Set nếu cần
      const hiddenSet = Array.isArray(savedHidden) ? new Set(savedHidden) : savedHidden;
      // Chỉ cập nhật nếu có thay đổi
      const currentArray = Array.from(hiddenColumns).sort();
      const savedArray = Array.from(hiddenSet).sort();
      if (JSON.stringify(currentArray) !== JSON.stringify(savedArray)) {
        setHiddenColumns(hiddenSet);
      }
    } else if (!tableId) {
      // Reset khi không có tableId
      setHiddenColumns(new Set());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tableId, tableColumnVisibility]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === tableContainerRef.current);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  // Sensor để kích hoạt drag với khoảng cách tối thiểu - useSensor đã được memoize bên trong
  const sensor = useSensor(PointerSensor, {
    activationConstraint: {
      distance: 3, // Giảm từ 5 xuống 3 để drag nhanh hơn
    },
  });

  // if (data.length === 0) {
  //   return <Empty description='Không có dữ liệu' />
  // }

  const mergedPagination = isPaginationDisabled
    ? false
    : {
        current: controlledCurrent ?? pageIndex,
        pageSize: controlledPageSize ?? pageSize,
        total,
        onChange: handlePageChange,
        showSizeChanger: true,
        onShowSizeChange,
        showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`,
        ...pagination,
      };

  const tableContent = (
    <Table<RecordType>
      {...restProps}
      columns={orderedColumns}
      scroll={{ x: 'max-content' }}
      dataSource={data}
      loading={isLoading}
      pagination={mergedPagination}
    />
  );

  // Tìm column đang drag để hiển thị trong overlay - sử dụng columnMap đã memoize
  const activeColumn = useMemo(() => {
    if (!activeDragId || !propColumns) return null;

    // Tìm index trong columnOrder
    const orderIndex = columnOrder.indexOf(activeDragId);
    if (orderIndex === -1) return null;

    const columnKey = columnOrder[orderIndex];
    return columnMap.get(columnKey) || null;
  }, [activeDragId, propColumns, columnOrder, columnMap]);

  if (enableColumnDrag && propColumns) {
    return (
      <div ref={tableContainerRef} className={`table-control ${isFullscreen ? 'table-control-fullscreen' : ''}`}>
        <DndContext
          sensors={[sensor]}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={columnOrder.filter(key => key !== '__table_setting_column__')}
            strategy={horizontalListSortingStrategy}
          >
            {tableContent}
          </SortableContext>
          <DragOverlay>
            {activeDragId && activeColumn ? (
              <div className="drag-overlay-column">
                <div className="drag-overlay-content">
                  <HolderOutlined style={{ color: '#1677ff', marginRight: 8 }} />
                  <span>{typeof activeColumn.title === 'function' ? activeColumn.title({}) : activeColumn.title}</span>
                </div>
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>
    );
  }

  return (
    <div ref={tableContainerRef} className={`table-control ${isFullscreen ? 'table-control-fullscreen' : ''}`}>
      {tableContent}
    </div>
  );
};

export default BaseTable;
