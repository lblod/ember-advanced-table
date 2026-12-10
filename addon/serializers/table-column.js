import JSONAPISerializer from '@ember-data/serializer/json-api';

export default class TableColumnSerializer extends JSONAPISerializer {
  // The user can only write two properties of the model to the database, the rest is read-only
  attrs = {
    order: { serialize: true },
    isVisible: { serialize: true },
    isFixed: { serialize: true },

    helpText: { serialize: false },
    isSortable: { serialize: false },
    isDefault: { serialize: false },
    field: { serialize: false },
    tooltipFor: { serialize: false },
    iconFor: { serialize: false },
  };
}
