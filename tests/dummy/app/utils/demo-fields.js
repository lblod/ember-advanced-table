import { COLUMNS } from 'dummy/utils/demo-processes';

export const DEMO_FIELD_CONTEXT =
  'http://example.org/id/field-contexts/demo-processes-table';

const FIELD_METADATA = {
  title: {
    category: 'Algemeen',
    isDefault: true,
    helpText: 'De naam van het proces.',
  },
  classification: {
    category: 'Algemeen',
    isDefault: true,
    helpText: 'Het soort bestuur waarvoor dit proces relevant is.',
  },
  modified: {
    category: 'Datums',
    isDefault: true,
  },
  created: {
    category: 'Datums',
    isDefault: false,
  },
  diagramCount: {
    category: 'Inhoud',
    isDefault: false,
    helpText: 'Het aantal diagrammen dat aan dit proces hangt.',
  },
  informationAsset: {
    category: 'Inhoud',
    isDefault: false,
  },
  creator: {
    category: 'Algemeen',
    isDefault: true,
  },
};

function fieldResource(column, index) {
  const metadata = FIELD_METADATA[column.key];

  return {
    type: 'fields',
    id: `demo-field-${index}`,
    attributes: {
      key: column.key,
      context: DEMO_FIELD_CONTEXT,
      label: column.label,
      category: metadata.category,
      order: index,
      'resources-path': column.resourcesPath ?? null,
    },
  };
}

function tableColumnResource(column, index) {
  const metadata = FIELD_METADATA[column.key];

  return {
    type: 'table-columns',
    id: `demo-table-column-${index}`,
    attributes: {
      order: null,
      'is-visible': null,
      'is-fixed': null,
      'help-text': metadata.helpText ?? null,
      'is-sortable': Boolean(column.isSortable),
      'is-default': metadata.isDefault,
    },
    relationships: {
      field: { data: { type: 'fields', id: `demo-field-${index}` } },
      'tooltip-for': { data: null },
      'icon-for': { data: null },
    },
  };
}

export function demoTableColumnsPayload() {
  return {
    data: COLUMNS.map(tableColumnResource),
    included: COLUMNS.map(fieldResource),
  };
}
