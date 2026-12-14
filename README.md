# @lblod/ember-advanced-table

An Ember addon that adds configurable columns on top of [Appuniversum's `AuDataTable`](https://github.com/appuniversum/ember-appuniversum).

The base component stays `AuDataTable`, so everything you already do with the Appuniversum component keeps working. On top of that you get a sticky first column, a column-configuration modal, services and models to store that configuration per user.

## Installation

```bash
ember install @lblod/ember-advanced-table
```

Or with npm:

```bash
npm install --save-dev @lblod/ember-advanced-table
```

The addon ships its own styles in `vendor.css`, so no extra import is needed. It does assume the host app loads the Appuniversum styles:

```scss
@use "@appuniversum/ember-appuniversum/styles";
```

> **Note:** addon styles land in `vendor.css`, which is loaded _before_ your app styles. Rules in the host app win on equal specificity.

## Compatibility

| Dependency                         | Supported versions |
| ---------------------------------- | ------------------ |
| Node.js                            | v18 or above       |
| `ember-source`                     | v5.12 or above     |
| `ember-data`                       | v4.12 or above     |
| `@appuniversum/ember-appuniversum` | v3.18 or v4.6      |
| `ember-concurrency`                | v5                 |
| `ember-drag-sort`                  | v5                 |

All of these are peer dependencies: the host app installs them.

## What you get

- **`<AdvancedTable>`** — an `AuDataTable` wrapper that renders rows from a column definition instead of hand-written `<th>`/`<td>` markup.
- **A sticky first column** — mark a column as `isFixed` and it stays in view while the rest of the table scrolls horizontally.
- **Sortable headers** — per column, backed by `AuDataTableThSortable`.
- **A column-configuration modal** — pick which columns are shown, drag them into order, pin one of them to the front, and reset to defaults.
- **Attached columns** — a field can render as a tooltip or an icon on another column instead of taking a column of its own.
- **Persistence** — `field` and `table-column` models plus a serializer, so a user's column choices are saved through your JSON:API backend.

## Usage

### A basic table

```hbs
<AdvancedTable
  @model={{this.processes}}
  @columns={{this.columns}}
  @sort={{this.sort}}
  @onSortChange={{this.onSortChange}}
  @page={{this.page}}
  @onPageChange={{this.onPageChange}}
>
  <:cell as |row column|>
    {{get row column.key}}
  </:cell>
</AdvancedTable>
```

A column is a plain object:

```js
columns = [
  { key: "title", label: "Titel", isSortable: true, isFixed: true },
  { key: "classification", label: "Relevant voor", isSortable: true },
  {
    key: "modified",
    label: "Laatst aangepast op",
    isSortable: true,
    resourcesPath: "modifiedAt", // attribute to sort on, when it differs from `key`
  },
];
```

When `@columns` is empty the component renders a warning alert instead of an empty table.

#### Arguments

| Argument          | Type    | Default | Description                                                       |
| ----------------- | ------- | ------- | ----------------------------------------------------------------- |
| `@model`          | array   | `[]`    | The rows to render. Pagination metadata is read by `AuDataTable`. |
| `@columns`        | array   | `[]`    | Column definitions (see above).                                   |
| `@isLoading`      | boolean | `false` | Shows the `AuDataTable` loading state.                            |
| `@hasMessage`     | boolean | `false` | Renders the `:message` block instead of the rows.                 |
| `@hidePagination` | boolean | `false` | Hides the pagination controls.                                    |
| `@page`           | number  | `0`     | Current page.                                                     |
| `@onPageChange`   | action  | —       | Called with the new page.                                         |
| `@size`           | number  | `20`    | Page size.                                                        |
| `@onSizeChange`   | action  | —       | Called with the new page size.                                    |
| `@sort`           | string  | `''`    | Current sorting, e.g. `modified-at` or `-modified-at`.            |
| `@onSortChange`   | action  | —       | Called with the new sorting.                                      |

#### Named blocks

| Block      | Parameters      | Description                                                                       |
| ---------- | --------------- | --------------------------------------------------------------------------------- |
| `:cell`    | `row`, `column` | Rendered for every cell. The first column is rendered as a `<th scope="row">`.    |
| `:message` | —               | Rendered in place of the rows when `@hasMessage` is true (empty state, error, …). |

### Configurable columns

The configuration flow is backend-driven: the addon reads `field` and `table-column` resources, turns them into a working configuration, and writes the user's changes back.

**1. Load the fields and initialize the configuration**, typically in a route:

```js
export default class ProcessesRoute extends Route {
  @service("field") fieldService;
  @service("column-configuration") columnConfigurationService;

  async beforeModel() {
    await this.fieldService.loadFields(FIELD_CONTEXT);
  }

  setupController(controller, model, transition) {
    super.setupController(controller, model, transition);

    this.columnConfigurationService.initialize(
      this.fieldService.availableFieldsFor(FIELD_CONTEXT),
      FIELD_CONTEXT,
    );
  }
}
```

`FIELD_CONTEXT` is a URI that groups the fields belonging to one table, so several tables can live side by side in the same app.

**2. Feed the configured columns to the table:**

```js
get columns() {
  return this.columnConfigurationService.columns;
}
```

**3. Render the modal:**

```hbs
<AuModalContainer />
<AuToasterContainer />

<ConfigurableColumns::Modal
  @isModalOpen={{this.isColumnModalOpen}}
  @closeModal={{this.closeColumnModal}}
  @context={{this.fieldContext}}
/>
```

`AuModalContainer` and `AuToasterContainer` come from Appuniversum; the modal needs the first to render and the second to report save failures.

`isColumnModalOpen` and `closeColumnModal` live on your own controller or component:

```js
import Component from "@glimmer/component";

import { tracked } from "@glimmer/tracking";
import { action } from "@ember/object";

export default class MyComponent extends Component {
  @tracked isColumnModalOpen = false;

  @action
  closeColumnModal() {
    this.isColumnModalOpen = false;
  }
}
```

Open it with a button in your template:

```hbs
<AuButton
  @skin="link"
  @icon="gear"
  {{on "click" (fn (mut this.isColumnModalOpen) true)}}
>Kolommen aanpassen</AuButton>
```

Saving writes the changed `table-column` records only. Resetting to the defaults clears `order`, `isVisible` and `isFixed` on every record so the backend defaults take over again.

### Static configuration (no backend)

`loadFields` is the only place the `field` service touches the store, so you can override it to populate `availableFields` from a plain array instead, shaped like what the default implementation produces:

```js
// app/services/field.js
import FieldService from "@lblod/ember-advanced-table/services/field";

const STATIC_FIELDS = [
  {
    key: "title",
    context: FIELD_CONTEXT,
    label: "Titel",
    category: "Algemeen",
    order: 0,
    isDefault: true,
    isSortable: true,
    isFixed: true,
  },
  // ...
];

export default class StaticFieldService extends FieldService {
  async loadFields(context) {
    this.availableFields = STATIC_FIELDS.filter(
      (field) => field.context === context,
    ).map((field) => toStaticField(field, context));
    this.loadedContext = context;

    return this.availableFields;
  }
}
```

`column-configuration`'s `saveConfiguration()` still expects each field's `tableColumn` to expose `save()`, `hasDirtyAttributes` and `resetToDefaults()`, and the default `FieldService#toField` exposes `order`/`isVisible`/`isFixed` as getters that read live off `tableColumn` — not as plain values — so reloading reflects whatever was last saved. The addon ships `toStaticField` to build that same shape over `LocalStorageTableColumn`, so you don't have to write it (and its getters) yourself:

```js
import { toStaticField } from "@lblod/ember-advanced-table/utils/local-storage-table-column";

toStaticField(field, context);
```

It reads and writes one `localStorage` entry per `context`, keyed by field `key`. Because the addon has no notion of accounts, this is scoped to the browser, not the logged-in user: everyone who logs in on that browser shares the same saved layout for a context. If different accounts sharing a browser need their own layout, persist through the backend `table-column` resources instead.

## Components

| Component                              | Description                                                                                                                         |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `<AdvancedTable>`                      | The table itself.                                                                                                                   |
| `<ConfigurableColumns::Modal>`         | Full configuration modal, with save/cancel. Takes `@isModalOpen`, `@closeModal`, `@context` and `@canEditFixedColumn`.              |
| `<ConfigurableColumns::SelectColumns>` | The left-hand pane: searchable, category-grouped checkbox list of available columns. Takes `@context`.                              |
| `<ConfigurableColumns::ManageColumns>` | The right-hand pane: the fixed column plus the drag-sortable list of scrolling columns. Takes `@context` and `@canEditFixedColumn`. |

`SelectColumns` and `ManageColumns` can be used on their own if you want a different layout than the shipped modal.

`@canEditFixedColumn` defaults to `true`. Pass `false` to hide the pin and unpin buttons, so the fixed column is shown but cannot be changed from the modal.

## Services

### `field`

Loads and exposes the table's field definitions.

| Member                            | Description                                                               |
| --------------------------------- | ------------------------------------------------------------------------- |
| `loadFields(context)`             | Queries the `table-column` resources for a context and caches the result. |
| `availableFieldsFor(context)`     | All fields of a context, in order.                                        |
| `fixedFieldsFor(context)`         | Fields that are pinned.                                                   |
| `attachedFieldsFor(context, key)` | Fields attached to the column `key`.                                      |
| `dynamicFieldsFor(context)`       | Fields that are neither fixed nor attached.                               |

It also exports the helpers `isAttachedField`, `isFixedField`, `mainFieldKeyOf` and `byDefaultOrder`.

### `column-configuration`

Holds the draft and the saved configuration.

| Member                                                                    | Description                                                                                      |
| ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `initialize(fields, context)`                                             | Builds the configuration from the loaded fields.                                                 |
| `columns`                                                                 | The saved configuration as column definitions for `<AdvancedTable>`, including `attachedFields`. |
| `setSelectedColumns(keys)` / `deselectColumn(key)` / `toggleAllColumns()` | Change which columns are selected.                                                               |
| `reorderColumns(keys)`                                                    | Reorder the scrolling columns.                                                                   |
| `pinColumn(key)` / `unpinColumn(key)`                                     | Set or clear the single fixed column.                                                            |
| `resetConfiguration()`                                                    | Return the draft to the backend defaults.                                                        |
| `revertConfiguration()`                                                   | Drop the draft and go back to the last saved state.                                              |
| `saveConfiguration()`                                                     | Persist the changed `table-column` records.                                                      |
| `isConfigurationChanged` / `isDefaultConfiguration`                       | State flags, used to enable the save and reset buttons.                                          |

## Models

The addon ships two models and a serializer. Your backend is expected to expose them as JSON:API resources.

### `field`

The definition of a column, shared across users.

| Attribute       | Type   | Description                                         |
| --------------- | ------ | --------------------------------------------------- |
| `key`           | string | Identifier, also used to read the value from a row. |
| `context`       | string | URI of the table this field belongs to.             |
| `label`         | string | Column header.                                      |
| `category`      | string | Grouping in the selection pane.                     |
| `order`         | number | Default position.                                   |
| `resourcesPath` | string | Attribute to sort on, when it differs from `key`.   |

### `table-column`

How a field behaves in a table, and what the user did with it.

| Attribute    | Type     | Writable | Description                                                |
| ------------ | -------- | -------- | ---------------------------------------------------------- |
| `order`      | number   | yes      | The user's position for this column.                       |
| `isVisible`  | boolean  | yes      | Whether the user selected this column.                     |
| `isFixed`    | boolean  | yes      | Whether this is the sticky first column.                   |
| `helpText`   | string   | no       | Text for the tooltip next to the column name.              |
| `isSortable` | boolean  | no       | Whether the header can sort.                               |
| `isDefault`  | boolean  | no       | Whether the column is shown out of the box.                |
| `field`      | relation | no       | The field this column renders.                             |
| `tooltipFor` | relation | no       | Renders as a tooltip on another column instead of its own. |
| `iconFor`    | relation | no       | Renders as an icon on another column instead of its own.   |

The serializer only writes `order`, `isVisible` and `isFixed` back; everything else is read-only.

## Demo

The dummy app shows all of this: a basic table, a table with a fixed first column, and a table driven by the configuration modal with mocked resources.

```bash
npm install
npm start
```

Then visit [http://localhost:4200](http://localhost:<PORT>).

## Contributing

See the [Contributing](CONTRIBUTING.md) guide for details.

## License

This project is licensed under the [MIT License](LICENSE.md).
