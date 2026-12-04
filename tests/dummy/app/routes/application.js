import Route from '@ember/routing/route';

import { service } from '@ember/service';

import { DEMO_FIELD_CONTEXT } from 'dummy/utils/demo-fields';

export default class ApplicationRoute extends Route {
  @service('field') fieldService;
  @service('column-configuration') columnConfigurationService;

  async beforeModel() {
    await this.fieldService.loadFields(DEMO_FIELD_CONTEXT);
  }

  setupController(controller, model, transition) {
    super.setupController(controller, model, transition);

    this.columnConfigurationService.initialize(
      this.fieldService.availableFieldsFor(DEMO_FIELD_CONTEXT),
      DEMO_FIELD_CONTEXT,
    );
  }
}
