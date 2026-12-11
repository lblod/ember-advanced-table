'use strict';

const { addPlugin, hasPlugin } = require('ember-cli-babel-plugin-helpers');

const AsyncArrowTaskPlugin =
  require.resolve('ember-concurrency/async-arrow-task-transform');

module.exports = {
  name: require('./package').name,

  included() {
    this._super.included.apply(this, arguments);

    if (!hasPlugin(this, AsyncArrowTaskPlugin)) {
      addPlugin(this, AsyncArrowTaskPlugin, {
        before: ['@babel/plugin-proposal-decorators'],
      });
    }
  },
};
