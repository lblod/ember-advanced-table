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

export const STATIC_FIELDS = COLUMNS.map((column, index) => {
  const metadata = FIELD_METADATA[column.key];

  return {
    key: column.key,
    context: DEMO_FIELD_CONTEXT,
    label: column.label,
    category: metadata.category,
    defaultOrder: index,
    resourcesPath: column.resourcesPath ?? null,
    helpText: metadata.helpText ?? null,
    isSortable: Boolean(column.isSortable),
    isDefault: metadata.isDefault,
  };
});
