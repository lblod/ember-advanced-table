# Changelog

## 0.0.2 (2026-12-17)

### :rocket: Enhancement

- Support no data message for the data table
- Create a static field service so consumers are not required to work with the database implementation

### :house: Internal

- Moved ember-drag-sort to be a dependency (addon is responsible instead of the consumer app)
- README has simplified way of implementing with the static-field service
- Fixed lint

## 0.0.1 (2026-12-11)

### :bug: Bug Fix

- Fixed woodpecker test step

### :house: Internal

- Bumped ember-concurrency to v5
- Fixed test relying on isFixed resetting to DB value

## 0.0.0 (2026-12-04)

### :rocket: Enhancement

- Initial release: advanced table component, configurable columns modal, help tooltip, Woodpecker release/test-pr pipelines
