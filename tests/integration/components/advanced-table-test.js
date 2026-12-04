import { module, test } from 'qunit';
import { setupRenderingTest } from 'dummy/tests/helpers';
import { click, render } from '@ember/test-helpers';
import { hbs } from 'ember-cli-htmlbars';

const COLUMNS = [
  { key: 'title', label: 'Titel', isSortable: true, isFixed: true },
  { key: 'status', label: 'Status', isSortable: false },
];

const MODEL = [
  { title: 'Eerste proces', status: 'Actief' },
  { title: 'Tweede proces', status: 'Gearchiveerd' },
];

module('Integration | Component | advanced-table', function (hooks) {
  setupRenderingTest(hooks);

  test('it warns when no columns are configured', async function (assert) {
    await render(hbs`<AdvancedTable @columns={{this.columns}} />`);

    assert.dom('.au-c-advanced-table').doesNotExist();
    assert.dom('.au-c-alert').exists('falls back to the alert');
    assert.dom().includesText('Er werden geen kolommen geselecteerd.');
  });

  test('it renders a header and a row per model entry', async function (assert) {
    this.setProperties({ columns: COLUMNS, model: MODEL });

    await render(hbs`
      <AdvancedTable @columns={{this.columns}} @model={{this.model}}>
        <:cell as |row column|>{{get row column.key}}</:cell>
      </AdvancedTable>
    `);

    assert.dom('.au-c-advanced-table').exists();
    assert.dom().includesText('Titel');
    assert.dom().includesText('Status');
    assert.dom('tbody tr').exists({ count: 2 });
    assert.dom().includesText('Eerste proces');
    assert.dom().includesText('Gearchiveerd');
  });

  test('the leading cell of each row is a row header', async function (assert) {
    this.setProperties({ columns: COLUMNS, model: MODEL });

    await render(hbs`
      <AdvancedTable @columns={{this.columns}} @model={{this.model}}>
        <:cell as |row column|>{{get row column.key}}</:cell>
      </AdvancedTable>
    `);

    assert.dom('tbody tr:first-child th[scope="row"]').exists();
    assert.dom('tbody tr:first-child th[scope="row"]').hasText('Eerste proces');
    assert.dom('tbody tr:first-child td').hasText('Actief');
  });

  test('a fixed column turns on the sticky modifier', async function (assert) {
    this.setProperties({ columns: COLUMNS, model: MODEL });
    await render(hbs`
      <AdvancedTable @columns={{this.columns}} @model={{this.model}}>
        <:cell as |row column|>{{get row column.key}}</:cell>
      </AdvancedTable>
    `);
    assert.dom('.au-c-advanced-table--sticky-first-column').exists();

    this.set(
      'columns',
      COLUMNS.map((column) => ({ ...column, isFixed: false })),
    );
    assert.dom('.au-c-advanced-table--sticky-first-column').doesNotExist();
  });

  test('it yields the message block instead of the body', async function (assert) {
    this.setProperties({ columns: COLUMNS, model: MODEL });

    await render(hbs`
      <AdvancedTable @columns={{this.columns}} @model={{this.model}} @hasMessage={{true}}>
        <:message><tr><td>Geen resultaten</td></tr></:message>
        <:cell as |row column|>{{get row column.key}}</:cell>
      </AdvancedTable>
    `);

    assert.dom().includesText('Geen resultaten');
    assert.dom().doesNotIncludeText('Eerste proces');
  });

  test('a sortable column sorts on resourcesPath when it has one', async function (assert) {
    this.setProperties({
      columns: [
        {
          key: 'title',
          label: 'Titel',
          isSortable: true,
          resourcesPath: 'processTitle',
        },
        { key: 'status', label: 'Status', isSortable: true },
      ],
      model: MODEL,
    });

    await render(hbs`
      <AdvancedTable @columns={{this.columns}} @model={{this.model}} @sort="process-title">
        <:cell as |row column|>{{get row column.key}}</:cell>
      </AdvancedTable>
    `);

    assert.dom('thead th.sortable:first-child').hasClass('sorted');
    assert.dom('thead th.sortable:last-child').doesNotHaveClass('sorted');
  });

  test('a sortable column falls back to its key', async function (assert) {
    this.setProperties({
      columns: [
        {
          key: 'title',
          label: 'Titel',
          isSortable: true,
          resourcesPath: 'processTitle',
        },
        { key: 'status', label: 'Status', isSortable: true },
      ],
      model: MODEL,
    });

    await render(hbs`
      <AdvancedTable @columns={{this.columns}} @model={{this.model}} @sort="status">
        <:cell as |row column|>{{get row column.key}}</:cell>
      </AdvancedTable>
    `);

    assert.dom('thead th.sortable:last-child').hasClass('sorted');
    assert
      .dom('thead th.sortable:first-child')
      .doesNotHaveClass('sorted', 'resourcesPath wins over key');
  });

  test('clicking a sort button reports the new sorting', async function (assert) {
    this.setProperties({
      columns: COLUMNS,
      model: MODEL,
      onSortChange: (sort) => assert.step(`sort:${sort}`),
    });

    await render(hbs`
      <AdvancedTable
        @columns={{this.columns}}
        @model={{this.model}}
        @sort=""
        @onSortChange={{this.onSortChange}}
      >
        <:cell as |row column|>{{get row column.key}}</:cell>
      </AdvancedTable>
    `);

    await click('thead th.sortable:first-child button');

    assert.verifySteps(['sort:title']);
  });
});
