import { module, test } from 'qunit';
import { setupRenderingTest } from 'dummy/tests/helpers';
import { click, render, settled } from '@ember/test-helpers';
import { hbs } from 'ember-cli-htmlbars';
import Service from '@ember/service';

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
    key: 'created',
    context: CONTEXT,
    label: 'Aangemaakt op',
    category: 'Algemeen',
    order: 3,
    defaultOrder: 3,
  },
];

const TEMPLATE = hbs`
  <ConfigurableColumns::Modal
    @isModalOpen={{this.isModalOpen}}
    @context={{this.context}}
    @closeModal={{this.closeModal}}
  />
`;

class FailingTableColumn {
  order = null;
  isVisible = null;
  isFixed = null;
  hasDirtyAttributes = true;

  resetToDefaults() {
    this.order = null;
    this.isVisible = null;
    this.isFixed = null;
  }

  async save() {
    throw new Error('the backend refused the configuration');
  }
}

function normalize(text) {
  return text.replace(/\s+/g, ' ').trim();
}

function footerButton(container, label) {
  return [
    ...container.querySelectorAll('[data-test-modal-footer] button'),
  ].find((button) => normalize(button.textContent) === label);
}

function selectedKeys(service) {
  return service.selectedColumns.map((column) => column.key);
}

module(
  'Integration | Component | configurable-columns/modal',
  function (hooks) {
    setupRenderingTest(hooks);

    hooks.beforeEach(function () {
      this.modalContainer = document.createElement('div');
      this.modalContainer.setAttribute('data-au-modal-container', '');
      document.body.appendChild(this.modalContainer);

      this.fieldService = this.owner.lookup('service:field');
      this.fieldService.availableFields = FIELDS;

      this.columnConfiguration = this.owner.lookup(
        'service:column-configuration',
      );
      this.columnConfiguration.initialize(FIELDS, CONTEXT);

      this.setProperties({
        context: CONTEXT,
        isModalOpen: true,
        closeModal: () => {},
      });
    });

    hooks.afterEach(function () {
      this.modalContainer.remove();
    });

    test('it renders nothing while the modal is closed', async function (assert) {
      this.setProperties({ isModalOpen: false, closeModal: () => {} });

      await render(TEMPLATE);

      assert.dom('[data-test-modal]', this.modalContainer).doesNotExist();
    });

    test('it renders both column panes while the modal is open', async function (assert) {
      this.setProperties({ closeModal: () => {} });

      await render(TEMPLATE);

      assert.dom('[data-test-modal]', this.modalContainer).exists();
      assert
        .dom('[data-test-modal-title]', this.modalContainer)
        .hasText('Kolommen aanpassen');
      assert
        .dom('[data-test-modal-body]', this.modalContainer)
        .includesText('Kies gewenste kolommen');
      assert
        .dom('[data-test-modal-body]', this.modalContainer)
        .includesText('Geselecteerde kolommen');
    });

    test('Bewaren is disabled while the draft matches the saved configuration', async function (assert) {
      this.setProperties({ closeModal: () => {} });

      await render(TEMPLATE);

      assert.dom(footerButton(this.modalContainer, 'Bewaren')).isDisabled();
      assert
        .dom(footerButton(this.modalContainer, 'Annuleren'))
        .isNotDisabled();
    });

    test('Bewaren becomes available once the draft changes', async function (assert) {
      this.setProperties({ closeModal: () => {} });

      await render(TEMPLATE);

      this.columnConfiguration.deselectColumn('description');
      await settled();

      assert.dom(footerButton(this.modalContainer, 'Bewaren')).isNotDisabled();
    });

    test('Annuleren reverts the draft and closes the modal', async function (assert) {
      this.setProperties({
        closeModal: () => assert.step('closeModal'),
      });

      await render(TEMPLATE);

      this.columnConfiguration.deselectColumn('description');
      await settled();

      await click(footerButton(this.modalContainer, 'Annuleren'));

      assert.true(this.columnConfiguration.isColumnSelected('description'));
      assert.verifySteps(['closeModal']);
    });

    test('Bewaren promotes the draft and closes the modal', async function (assert) {
      this.setProperties({
        closeModal: () => assert.step('closeModal'),
      });

      await render(TEMPLATE);

      this.columnConfiguration.deselectColumn('description');
      await settled();

      await click(footerButton(this.modalContainer, 'Bewaren'));

      assert.deepEqual(selectedKeys(this.columnConfiguration), ['title']);
      assert.verifySteps(['closeModal']);
    });

    test('a failing save keeps the modal open and reports the error', async function (assert) {
      class StubToaster extends Service {
        error(message, title) {
          assert.step(`toaster:${title}`);
        }
      }

      this.owner.register('service:toaster', StubToaster);

      const fields = FIELDS.map((field) => {
        return { ...field, tableColumn: new FailingTableColumn() };
      });

      this.fieldService.availableFields = fields;
      this.columnConfiguration.initialize(fields, 'failing-context');
      this.setProperties({
        context: 'failing-context',
        closeModal: () => assert.step('closeModal'),
      });

      await render(TEMPLATE);

      this.columnConfiguration.deselectColumn('description');
      await settled();

      await click(footerButton(this.modalContainer, 'Bewaren'));

      assert.dom('[data-test-modal]', this.modalContainer).exists();
      assert.true(
        this.columnConfiguration.isColumnSelected('title'),
        'the draft survives the failure',
      );
      assert.deepEqual(
        selectedKeys(this.columnConfiguration),
        ['title', 'description'],
        'the saved configuration is untouched',
      );
      assert.verifySteps(['toaster:Kolommen']);
    });
  },
);
