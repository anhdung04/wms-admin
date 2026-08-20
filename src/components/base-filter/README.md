# BaseFilter với Lazy Loading

BaseFilter đã được cập nhật để hỗ trợ lazy loading cho các dropdown data với các tính năng:

- ✅ Lazy loading khi scroll
- ✅ Search với debounce 300ms
- ✅ Sử dụng PAGE_SIZE constant
- ✅ Performance optimization với useCallback

## Cách sử dụng

### 1. Sử dụng SELECT_LAZY cho dropdown với lazy loading

```typescript
import { BaseFilter } from '~/components';
import { useLocation, useWarehouse, useProduct } from '~/hooks/use-master-data';
import { enumData } from '~/common/enums/enumData';

const MyComponent = () => {
  const locationHook = useLocation();
  const warehouseHook = useWarehouse();
  const productHook = useProduct();

  const filters = [
    {
      key: 'locationId',
      name: 'Vị trí',
      type: enumData.FILTER_TYPE.SELECT_LAZY.key,
      lazyData: {
        data: locationHook.data,
        isLoading: locationHook.isLoading,
        hasMore: locationHook.hasMore,
        onSearch: locationHook.searchData,
        onLoadMore: locationHook.loadMore,
        displayField: 'name',
        valueField: 'id',
      },
    },
    {
      key: 'warehouseId',
      name: 'Kho',
      type: enumData.FILTER_TYPE.SELECT_LAZY.key,
      lazyData: {
        data: warehouseHook.data,
        isLoading: warehouseHook.isLoading,
        hasMore: warehouseHook.hasMore,
        onSearch: warehouseHook.searchData,
        onLoadMore: warehouseHook.loadMore,
        displayField: 'name',
        valueField: 'id',
      },
    },
    {
      key: 'productId',
      name: 'Sản phẩm',
      type: enumData.FILTER_TYPE.SELECT_LAZY.key,
      lazyData: {
        data: productHook.data,
        isLoading: productHook.isLoading,
        hasMore: productHook.hasMore,
        onSearch: productHook.searchData,
        onLoadMore: productHook.loadMore,
        displayField: 'name',
        valueField: 'id',
      },
    },
    // Các filter thông thường khác
    {
      key: 'keyword',
      name: 'Từ khóa',
      type: enumData.FILTER_TYPE.INPUT.key,
    },
    {
      key: 'status',
      name: 'Trạng thái',
      type: enumData.FILTER_TYPE.SELECT.key,
      selectOptions: [
        { value: 'ACTIVE', name: 'Hoạt động' },
        { value: 'INACTIVE', name: 'Không hoạt động' },
      ],
    },
  ];

  const handleFilter = (values: any) => {
    console.log('Filter values:', values);
    // Xử lý filter logic
  };

  const handleReset = () => {
    console.log('Reset filters');
    // Xử lý reset logic
  };

  return (
    <BaseFilter
      onFilter={handleFilter}
      onReset={handleReset}
      isLoading={false}
      filters={filters}
    />
  );
};
```

### 2. Các hooks use-master-data đã được cập nhật

Tất cả các hooks trong `~/hooks/use-master-data/` đã được cập nhật với các tính năng:

- `loadData(page, search, reset)`: Load data với pagination và search
- `searchData(search)`: Search với debounce 300ms
- `loadMore()`: Load thêm data khi scroll
- `hasMore`: Boolean cho biết còn data để load không
- `isLoading`: Trạng thái loading

### 3. EnhancedSelect Component

Component `EnhancedSelect` được tạo để hỗ trợ:

- Lazy loading với scroll pagination
- Search với debounce
- Customizable display và value fields
- Performance optimization

```typescript
import { EnhancedSelect } from '~/components';

<EnhancedSelect
  placeholder="Chọn dữ liệu"
  data={data}
  isLoading={isLoading}
  hasMore={hasMore}
  onSearch={onSearch}
  onLoadMore={onLoadMore}
  displayField="name"
  valueField="id"
  showSearch
  allowClear
/>
```

## Lợi ích

1. **Performance**: Chỉ load data khi cần thiết
2. **User Experience**: Search mượt mà với debounce
3. **Scalability**: Hỗ trợ dataset lớn
4. **Consistency**: Sử dụng PAGE_SIZE constant
5. **Maintainability**: Code được tối ưu với useCallback

## Migration Guide

Để migrate từ SELECT thông thường sang SELECT_LAZY:

1. Thay đổi `type` từ `enumData.FILTER_TYPE.SELECT.key` thành `enumData.FILTER_TYPE.SELECT_LAZY.key`
2. Thay thế `selectOptions` bằng `lazyData` object
3. Sử dụng hook tương ứng từ `use-master-data`
4. Cập nhật logic xử lý filter nếu cần
