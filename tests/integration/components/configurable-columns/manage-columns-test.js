import { module, test } from 'qunit';
import { setupRenderingTest } from 'dummy/tests/helpers';
import { click, render } from '@ember/test-helpers';
import { hbs } from 'ember-cli-htmlbars';

const CONTEXT = 'processes';

const FIELDS = [
  {
    key: 'title',
    context: CONTEXT,
    label: 'Titel',
    order: 1,
    defaultOrder: 1,
    isDefault: true,
    isFixed: true,
  },
  {
    key: 'description',
    context: CONTEXT,
    label: 'Beschrijving',
    order: 2,
    defaultOrder: 2,
    isDefault: true,
  },
  {
    key: 'organization',
    context: CONTEXT,
    label: 'Opgeladen door',
    order: 3,
    defaultOrder: 3,
    isDefault: true,
  },
  {
    key: 'organizationIcon',
    context: CONTEXT,
    label: 'Icoon opgeladen door',
    order: 4,
    defaultOrder: 4,
    isDefault: true,
    iconFor: 'organization',
  },
  {
    key: 'created',
    context: CONTEXT,
    label: 'Aangemaakt op',
    order: 5,
    defaultOrder: 5,
  },
];

const TEMPLATE = hbs`<ConfigurableColumns::ManageColumns @context={{this.context}} />`;

function normalize(text) {
  return text.replace(/\s+/g, ' ').trim();
}

function fixedPane(element) {
  return element.querySelectorAll(
    '.cc-manage-columns-grid > .au-o-grid__item',
  )[0];
}

function scrollablePane(element) {
  return element.querySelector('.cc-scrollable-list');
}

function rowFor(pane, label) {
  return [...pane.querySelectorAll('.cc-draggable-field-container')].find(
    (row) => row.textContent.includes(label),
  );
}

function buttonFor(row, label) {
  return [...row.querySelectorAll('button')].find(
    (button) => normalize(button.textContent) === label,
  );
}

function restoreButton(element) {
  return [...element.querySelectorAll('button')].find(
    (button) => normalize(button.textContent) === 'Kolommen herstellen',
  );
}

module(
  'Integration | Component | configurable-columns/manage-columns',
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

    test('it lists the fixed column apart from the scrollable ones', async function (assert) {
      await render(TEMPLATE);

      assert.dom(fixedPane(this.element)).includesText('Titel');
      assert.dom(scrollablePane(this.element)).includesText('Beschrijving');
      assert.dom(scrollablePane(this.element)).includesText('Opgeladen door');
      assert.dom(scrollablePane(this.element)).doesNotIncludeText('Titel');
    });

    test('it leaves out the columns that are not selected', async function (assert) {
      await render(TEMPLATE);

      assert.dom().doesNotIncludeText('Aangemaakt op');
    });

    test('it shows an empty state when no column is pinned', async function (assert) {
      this.columnConfiguration.unpinColumn('title');

      await render(TEMPLATE);

      assert
        .dom(fixedPane(this.element))
        .includesText('Er is geen vaste kolom geselecteerd.');
      assert.dom(scrollablePane(this.element)).includesText('Titel');
    });

    test('pinning a column moves it to the fixed pane', async function (assert) {
      await render(TEMPLATE);

      const row = rowFor(scrollablePane(this.element), 'Opgeladen door');
      await click(buttonFor(row, 'Kolom vastzetten'));

      assert.true(this.columnConfiguration.isColumnFixed('organization'));
      assert.dom(fixedPane(this.element)).includesText('Opgeladen door');
      assert
        .dom(scrollablePane(this.element))
        .doesNotIncludeText('Opgeladen door');
    });

    test('unpinning the fixed column moves it to the scrollable ones', async function (assert) {
      await render(TEMPLATE);

      const row = rowFor(fixedPane(this.element), 'Titel');
      await click(buttonFor(row, 'Kolom losmaken'));

      assert.false(this.columnConfiguration.isColumnFixed('title'));
      assert.true(this.columnConfiguration.isColumnSelected('title'));
      assert.dom(scrollablePane(this.element)).includesText('Titel');
      assert
        .dom(fixedPane(this.element))
        .includesText('Er is geen vaste kolom geselecteerd.');
    });

    test('removing a column deselects it', async function (assert) {
      await render(TEMPLATE);

      const row = rowFor(scrollablePane(this.element), 'Beschrijving');
      await click(buttonFor(row, 'Kolom verwijderen'));

      assert.false(this.columnConfiguration.isColumnSelected('description'));
      assert.dom().doesNotIncludeText('Beschrijving');
    });

    test('it lists the fields attached to the fixed column, without an unpin button', async function (assert) {
      await render(TEMPLATE);

      const organization = rowFor(
        scrollablePane(this.element),
        'Opgeladen door',
      );
      await click(buttonFor(organization, 'Kolom vastzetten'));

      const attached = rowFor(fixedPane(this.element), 'Icoon opgeladen door');

      assert.ok(attached, 'the attached field follows its column');
      assert.strictEqual(
        buttonFor(attached, 'Kolom losmaken'),
        undefined,
        'an attached field cannot be unpinned on its own',
      );
    });

    test('restoring the columns brings a removed column back', async function (assert) {
      await render(TEMPLATE);

      const row = rowFor(scrollablePane(this.element), 'Beschrijving');
      await click(buttonFor(row, 'Kolom verwijderen'));

      assert.dom().doesNotIncludeText('Beschrijving');

      await click(restoreButton(this.element));

      assert.dom(scrollablePane(this.element)).includesText('Beschrijving');
      assert.true(this.columnConfiguration.isDefaultConfiguration);
    });
  },
);
