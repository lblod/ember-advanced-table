import Controller from '@ember/controller';

import { action } from '@ember/object';
import { service } from '@ember/service';
import { tracked } from '@glimmer/tracking';
import { COLUMNS, queryProcesses } from 'dummy/utils/demo-processes';
import { DEMO_FIELD_CONTEXT } from 'dummy/utils/demo-fields';

export default class ApplicationController extends Controller {
  @service('column-configuration') columnConfigurationService;

  @tracked sort = '';
  @tracked canEditFixedColumn = true;

  columns = COLUMNS;

  fieldContext = DEMO_FIELD_CONTEXT;

  get resourceColumns() {
    return this.columnConfigurationService.columns;
  }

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

  @action
  updateCanEditFixedColumn(checked) {
    this.canEditFixedColumn = checked;
  }
}
