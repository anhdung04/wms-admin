export interface ICustomAttribute {
  id?: string;
  code?: string;
  attributeCode?: string;
  name?: string;
  labelName?: string;
  dataType?: string;
  sortOrder?: number;
  isRequired?: boolean;
  isDefault?: boolean;
  defaultValue?: any;
  options?: any[];
  description?: string;
  isNullable?: boolean;
}
