export interface FilterBuilderFieldDataSourceItem {
  id: string;
  name: string;
}

export interface FilterBuilderFieldDef {
  name: string;
  dataType: string;
  dataField: string;
  format?: string;
  /** Text shown for a scalar condition while it is not being edited. */
  displayWith?: (value: unknown) => string;
  filterOperations?: string[];
  lookup?: {
    dataSource: FilterBuilderFieldDataSourceItem[]
  }
}

export interface FilterBuilderCondition {
  value: [string, string, any];
}

export interface FilterBuilderGroup {
  logicalOperator?: string;
  value: FilterBuilderItemType[];
}

export type FilterBuilderItemType = FilterBuilderCondition | FilterBuilderGroup;
