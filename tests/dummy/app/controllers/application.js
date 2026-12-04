import Controller from '@ember/controller';
import { action } from '@ember/object';
import { tracked } from '@glimmer/tracking';
import { COLUMNS, queryProcesses } from 'dummy/utils/demo-processes';

export default class ApplicationController extends Controller {
  @tracked sort = '';

  columns = COLUMNS;

  get stickyColumns() {
    return COLUMNS.map((column, index) => {
      if (index === 0) {
        return { ...column, isFixed: true };
      }

      return column;
    });
  }

  get model() {
    return queryProcesses(this.sort);
  }

  @action
  onSortChange(sort) {
    this.sort = sort;
  }
}
