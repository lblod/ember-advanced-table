import { module, test } from 'qunit';
import { setupRenderingTest } from 'dummy/tests/helpers';
import { render } from '@ember/test-helpers';
import { hbs } from 'ember-cli-htmlbars';
import HelpTooltip from '@lblod/ember-advanced-table/components/help-tooltip';

module('Integration | Component | help-tooltip', function (hooks) {
  setupRenderingTest(hooks);

  test('it is private to the addon', function (assert) {
    assert.strictEqual(
      this.owner.factoryFor('component:help-tooltip'),
      undefined,
      'no app re-export, so a consuming app cannot resolve it by name',
    );
  });

  test('it renders nothing without text', async function (assert) {
    this.setProperties({ HelpTooltip });

    await render(hbs`<this.HelpTooltip />`);

    assert.dom('button').doesNotExist();
  });

  test('it renders a trigger when given text', async function (assert) {
    this.setProperties({ HelpTooltip, text: 'Uitleg bij deze kolom' });

    await render(hbs`<this.HelpTooltip @text={{this.text}} />`);

    assert.dom('button').exists();
  });
});
