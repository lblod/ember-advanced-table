import JSONAPIAdapter from '@ember-data/adapter/json-api';

import { demoTableColumnsPayload } from 'dummy/utils/demo-fields';

// The dummy app has no backend. This adapter answers the two requests the
// addon makes -- querying the table columns and saving a changed column --
// from memory, so the demo below behaves like the real thing.
export default class ApplicationAdapter extends JSONAPIAdapter {
  async query(store, type) {
    if (type.modelName === 'table-column') {
      return demoTableColumnsPayload();
    }

    throw new Error(`The dummy app cannot query '${type.modelName}' records.`);
  }

  async updateRecord() {
    return null;
  }
}
