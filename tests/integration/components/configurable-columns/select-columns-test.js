import { module, test } from 'qunit';
import { setupRenderingTest } from 'dummy/tests/helpers';
import { click, fillIn, render, settled } from '@ember/test-helpers';
import { hbs } from 'ember-cli-htmlbars';

const CONTEXT = 'processes';

const FIELDS = [
  {
    key: 'title',
    context: CONTEXT,
    label: 'Titel',
    category: 'Algemeen',
    order: 1,
    defaultOrder: 1,
    isDefault: true,
    isFixed: true,
  },
  {
    key: 'description',
    context: CONTEXT,
    label: 'Beschrijving',
    category: 'Algemeen',
    order: 2,
    defaultOrder: 2,
    isDefault: true,
  },
  {
    key: 'organization',
    context: CONTEXT,
    label: 'Opgeladen door',
    category: 'Herkomst',
    order: 3,
    defaultOrder: 3,
    isDefault: true,
  },
  {
    key: 'organizationIcon',
    context: CONTEXT,
    label: 'Icoon opgeladen door',
    category: 'Herkomst',
    order: 4,
    defaultOrder: 4,
    isDefault: true,
    iconFor: 'organization',
  },
  {
    key: 'created',
    context: CONTEXT,
    label: 'Aangemaakt op',
    category: 'Herkomst',
    order: 5,
    defaultOrder: 5,
  },
];

const TEMPLATE = hbs`<ConfigurableColumns::SelectColumns @context={{this.context}} />`;

module(
  'Integration | Component | configurable-columns/select-columns',
  function (hooks) {
    setupRenderingTest(hooks);

    hooks.beforeEach(function () {
      this.fieldService = this.owner.lookup('service:field');
      this.fieldService.availableFields = FIELDS;

      this.columnConfiguration = this.owner.lookup(
        'service:column-configuration',
      );
      this.columnConfiguration.initialize(FIELDS, CONTEXT);

      this.setProperties({ context: CONTEXT });
    });

    test('it renders a checkbox per field, grouped by category', async function (assert) {
      await render(TEMPLATE);

      assert.dom('.au-c-control-group').exists({ count: 2 });
      assert.dom('input[type="checkbox"]').exists({ count: 5 });
      assert.dom().includesText('Algemeen');
      assert.dom().includesText('Herkomst');
      assert.dom('input[value="organizationIcon"]').exists();
    });

    test('it checks the columns that are in the draft configuration', async function (assert) {
      await render(TEMPLATE);

      assert.dom('input[value="title"]').isChecked();
      assert.dom('input[value="description"]').isChecked();
      assert.dom('input[value="created"]').isNotChecked();
    });

    test('the search input filters the fields on their label', async function (assert) {
      await render(TEMPLATE);

      await fillIn('#input-column-field-name', 'aangemaakt');

      assert.dom('input[type="checkbox"]').exists({ count: 1 });
      assert.dom('input[value="created"]').exists();
      assert.dom('.au-c-control-group').exists({ count: 1 });

      await fillIn('#input-column-field-name', '');

      assert.dom('input[type="checkbox"]').exists({ count: 5 });
    });

    test('the search input matches nothing when no label contains the query', async function (assert) {
      await render(TEMPLATE);

      await fillIn('#input-column-field-name', 'bestaat niet');

      assert.dom('input[type="checkbox"]').doesNotExist();
    });

    test('a fixed column cannot be toggled', async function (assert) {
      await render(TEMPLATE);

      assert.dom('input[value="title"]').isDisabled();
      assert.dom('input[value="description"]').isNotDisabled();
    });

    test('an attached field cannot be toggled while its column is unselected', async function (assert) {
      this.columnConfiguration.deselectColumn('organization');

      await render(TEMPLATE);

      assert.dom('input[value="organizationIcon"]').isDisabled();
    });

    test('checking a column adds it to the draft configuration', async function (assert) {
      await render(TEMPLATE);

      await click('input[value="created"]');

      assert.true(this.columnConfiguration.isColumnSelected('created'));
      assert.dom('input[value="created"]').isChecked();
    });

    test('unchecking a column removes it from the draft configuration', async function (assert) {
      await render(TEMPLATE);

      await click('input[value="description"]');

      assert.false(this.columnConfiguration.isColumnSelected('description'));
      assert.dom('input[value="description"]').isNotChecked();
    });

    test('the toggle button selects and deselects every column', async function (assert) {
      await render(TEMPLATE);

      assert.dom('button').hasText('Selecteer alle kolommen');

      await click('button');

      assert.true(this.columnConfiguration.areAllColumnsSelected);
      assert.dom('button').hasText('Deselecteer alle kolommen');
      assert.dom('input[value="created"]').isChecked();

      await click('button');

      assert.dom('input[value="title"]').isChecked('a fixed column stays');
      assert.dom('input[value="description"]').isNotChecked();
      assert.dom('input[value="created"]').isNotChecked();
    });

    test('it follows the draft when the service changes outside the component', async function (assert) {
      await render(TEMPLATE);

      this.columnConfiguration.setSelectedColumns(['created']);
      await settled();

      assert.dom('input[value="created"]').isChecked();
      assert.dom('input[value="description"]').isNotChecked();
    });
  },
);
