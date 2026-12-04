const PROCESSES = [
  {
    id: '1',
    title: 'Aanvraag omgevingsvergunning',
    classification: 'Gemeente',
    organization: 'Aalst',
    linkedConcept: 'LPDC-concept 100',
    diagramCount: 3,
    informationAsset: '2 informatie-items',
    creator: 'Digipolis',
    createdAt: '2025-03-03',
    modifiedAt: '2026-01-06',
    created: '03/03/2025',
    modified: '06/01/2026',
  },
  {
    id: '2',
    title: 'Inschrijving kinderopvang',
    classification: 'OCMW',
    organization: 'Gent',
    linkedConcept: 'LPDC-concept 101',
    diagramCount: 1,
    informationAsset: '1 informatie-item',
    creator: 'Cipal Schaubroeck',
    createdAt: '2025-03-14',
    modifiedAt: '2026-01-15',
    created: '14/03/2025',
    modified: '15/01/2026',
  },
  {
    id: '3',
    title: 'Melding sluikstort',
    classification: 'Politiezone',
    organization: 'Leuven',
    linkedConcept: 'LPDC-concept 102',
    diagramCount: 2,
    informationAsset: 'Geen',
    creator: 'Remmicom',
    createdAt: '2025-03-25',
    modifiedAt: '2026-01-24',
    created: '25/03/2025',
    modified: '24/01/2026',
  },
];

export const COLUMNS = [
  { key: 'title', label: 'Titel', isSortable: true },
  { key: 'classification', label: 'Relevant voor', isSortable: true },
  {
    key: 'modified',
    label: 'Laatst aangepast op',
    isSortable: true,
    resourcesPath: 'modifiedAt',
  },
  {
    key: 'created',
    label: 'Aangemaakt op',
    isSortable: true,
    resourcesPath: 'createdAt',
  },
  { key: 'diagramCount', label: 'Diagrammen', isSortable: false },
  { key: 'informationAsset', label: 'Informatie-items', isSortable: false },
  { key: 'creator', label: 'Via leverancier', isSortable: true },
];

const META = {
  count: PROCESSES.length,
  pagination: {
    first: { number: 0 },
    prev: { number: 0 },
    next: { number: 0 },
    last: { number: 0 },
  },
};

function dasherize(value) {
  return value.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
}

function compare(a, b) {
  if (a > b) {
    return 1;
  }

  if (a < b) {
    return -1;
  }

  return 0;
}

export function queryProcesses(sort) {
  const column = COLUMNS.find((candidate) => {
    return (
      dasherize(candidate.resourcesPath ?? candidate.key) ===
      sort.replace('-', '')
    );
  });

  let rows = [...PROCESSES];

  if (column) {
    const property = column.resourcesPath ?? column.key;
    rows.sort((a, b) => {
      return compare(a[property], b[property]);
    });

    if (sort.startsWith('-')) {
      rows.reverse();
    }
  }

  rows.meta = META;

  return rows;
}
