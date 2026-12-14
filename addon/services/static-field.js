import { toStaticField } from '../utils/local-storage-table-column';
import FieldService from './field';

export default class StaticFieldService extends FieldService {
  staticFields = [];

  async loadFields(context) {
    this.availableFields = this.staticFields
      .filter((field) => field.context === context)
      .map((field) => toStaticField(field, context));
    this.loadedContext = context;

    return this.availableFields;
  }
}
