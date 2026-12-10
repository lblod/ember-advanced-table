'use strict';

const getChannelURL = require('ember-source-channel-url');
const { embroiderSafe, embroiderOptimized } = require('@embroider/test-setup');

module.exports = async function () {
  return {
    scenarios: [
      {
        name: 'ember-lts-5.12',
        npm: {
          devDependencies: {
            'ember-source': '~5.12.0',
          },
        },
      },
      {
        // Both majors allowed by the appuniversum peerDependency. v3 is a v1
        // addon, v4 a v2 addon, so they are worth covering separately.
        name: 'appuniversum-3',
        npm: {
          devDependencies: {
            '@appuniversum/ember-appuniversum': '^3.18.0',
          },
        },
      },
      {
        name: 'appuniversum-4',
        npm: {
          devDependencies: {
            '@appuniversum/ember-appuniversum': '^4.6.1',
          },
        },
      },
      {
        name: 'ember-release',
        npm: {
          devDependencies: {
            'ember-source': await getChannelURL('release'),
          },
        },
      },
      {
        name: 'ember-beta',
        npm: {
          devDependencies: {
            'ember-source': await getChannelURL('beta'),
          },
        },
      },
      {
        name: 'ember-canary',
        npm: {
          devDependencies: {
            'ember-source': await getChannelURL('canary'),
          },
        },
      },
      embroiderSafe(),
      embroiderOptimized(),
    ],
  };
};
