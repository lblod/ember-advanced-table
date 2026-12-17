import { module, test } from 'qunit';
import { setupTest } from 'dummy/tests/helpers';

const FIELDS = [
  { key: 'title', context: 'processes', label: 'Titel', order: 1 },
  { key: 'elsewhere', context: 'other-context', label: 'Elders', order: 1 },
];

module('Unit | Service | static-field', function (hooks) {
  setupTest(hooks);

  hooks.beforeEach(function () {
    window.localStorage.clear();
    this.service = this.owner.lookup('service:static-field');
    this.service.staticFields = FIELDS;
  });

  module('loadFields', function () {
    test('exposes only the fields of the given context, as static fields', async function (assert) {
      const fields = await this.service.loadFields('processes');

      assert.deepEqual(
        fields.map((f) => f.key),
        ['title'],
      );
      assert.strictEqual(this.service.loadedContext, 'processes');
      assert.ok(fields[0].tableColumn);
    });
  });
});
