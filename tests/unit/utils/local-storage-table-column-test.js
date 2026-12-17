import { module, test } from 'qunit';

import LocalStorageTableColumn, {
  toStaticField,
} from '@lblod/ember-advanced-table/utils/local-storage-table-column';

module('Unit | Utility | local-storage-table-column', function (hooks) {
  hooks.beforeEach(function () {
    window.localStorage.clear();
  });

  test('falls back to the given defaults when nothing is stored', function (assert) {
    const tableColumn = new LocalStorageTableColumn('ctx', 'title', {
      order: 1,
      isVisible: true,
      isFixed: false,
    });

    assert.strictEqual(tableColumn.order, 1);
    assert.true(tableColumn.isVisible);
    assert.false(tableColumn.isFixed);
    assert.false(tableColumn.hasDirtyAttributes);
  });

  test('is dirty once a property changes, and clean again after save', async function (assert) {
    const tableColumn = new LocalStorageTableColumn('ctx', 'title', {
      order: 1,
    });

    tableColumn.order = 2;
    assert.true(tableColumn.hasDirtyAttributes);

    await tableColumn.save();
    assert.false(tableColumn.hasDirtyAttributes);
  });

  test('persists across instances, scoped by context and key', async function (assert) {
    const first = new LocalStorageTableColumn('ctx', 'title', { order: 1 });
    first.order = 5;
    await first.save();

    const reloaded = new LocalStorageTableColumn('ctx', 'title', {
      order: 1,
    });
    assert.strictEqual(reloaded.order, 5);

    const otherContext = new LocalStorageTableColumn('other-ctx', 'title', {
      order: 1,
    });
    assert.strictEqual(otherContext.order, 1);
  });

  test('resetToDefaults clears order and isVisible, but not isFixed', function (assert) {
    const tableColumn = new LocalStorageTableColumn('ctx', 'title', {
      order: 1,
      isVisible: true,
      isFixed: true,
    });

    tableColumn.resetToDefaults();

    assert.strictEqual(tableColumn.order, null);
    assert.strictEqual(tableColumn.isVisible, null);
    assert.true(tableColumn.isFixed);
  });

  module('toStaticField', function () {
    test('reflects a value written via tableColumn.save() without reconstructing the field', async function (assert) {
      const field = toStaticField(
        { key: 'title', order: 1, isVisible: true, isFixed: false },
        'ctx',
      );

      field.tableColumn.order = 5;
      await field.tableColumn.save();

      assert.strictEqual(field.order, 5);
    });
  });
});
