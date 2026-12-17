import Component from '@glimmer/component';

export default class AdvancedTableComponent extends Component {
  get model() {
    return this.args.model ?? [];
  }

  get columns() {
    return this.args.columns ?? [];
  }

  get hasStickyFirstColumn() {
    return this.columns.some((column) => column.isFixed);
  }

  get isLoading() {
    return this.args.isLoading ?? false;
  }

  get hasMessage() {
    return this.args.hasMessage ?? false;
  }

  get noDataMessage() {
    return this.args.noDataMessage ?? 'No data';
  }

  get isPaginationHidden() {
    return this.args.hidePagination ?? false;
  }

  get page() {
    return this.args.page ?? 0;
  }

  set page(page) {
    this.args.onPageChange?.(page);
  }

  get size() {
    return this.args.size ?? 20;
  }

  set size(size) {
    this.args.onSizeChange?.(size);
  }

  get sort() {
    return this.args.sort ?? '';
  }

  set sort(sort) {
    this.args.onSortChange?.(sort);
  }
}
