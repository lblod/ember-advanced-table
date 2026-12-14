function storageKey(context) {
  return `ember-advanced-table:table-columns:${context}`;
}

function readAll(context) {
  try {
    return JSON.parse(window.localStorage.getItem(storageKey(context))) ?? {};
  } catch {
    return {};
  }
}

function writeOne(context, key, value) {
  const all = readAll(context);
  all[key] = value;
  window.localStorage.setItem(storageKey(context), JSON.stringify(all));
}

// Saves the config per table context in the browser, for persistent storage move to the database resources
export default class LocalStorageTableColumn {
  constructor(context, key, defaults = {}) {
    this._context = context;
    this._key = key;

    const stored = readAll(context)[key];

    this.order = stored?.order ?? defaults.order ?? null;
    this.isVisible = stored?.isVisible ?? defaults.isVisible ?? null;
    this.isFixed = stored?.isFixed ?? defaults.isFixed ?? null;

    this._saved = {
      order: this.order,
      isVisible: this.isVisible,
      isFixed: this.isFixed,
    };
  }

  get hasDirtyAttributes() {
    return (
      this.order !== this._saved.order ||
      this.isVisible !== this._saved.isVisible ||
      this.isFixed !== this._saved.isFixed
    );
  }

  resetToDefaults() {
    this.order = null;
    this.isVisible = null;
  }

  async save() {
    this._saved = {
      order: this.order,
      isVisible: this.isVisible,
      isFixed: this.isFixed,
    };
    writeOne(this._context, this._key, this._saved);
  }
}

export function toStaticField(staticField, context) {
  const tableColumn = new LocalStorageTableColumn(
    context,
    staticField.key,
    staticField,
  );

  return {
    ...staticField,
    tableColumn,

    get order() {
      return tableColumn.order;
    },
    get isVisible() {
      return tableColumn.isVisible;
    },
    get isFixed() {
      return tableColumn.isFixed;
    },
  };
}
