import { ValidatorFn } from '@angular/forms';

export type FieldType =
  | 'text'
  | 'number'
  | 'date'
  | 'textarea'
  | 'toggle'
  | 'boolean'
  | 'select'
  | 'array' // FormArray de primitivos com add/remove
  | 'checkbox-group' // FormArray de boolean[] → string[]
  | 'group'; // FormGroup aninhado

export interface FieldStyle {
  wrapperClass?: string;
  inputClass?: string;
  styles?: Record<string, string>;
}

export interface FieldOption {
  label: string;
  value: any;
}

export interface FormFieldSchema {
  key: string;
  type: FieldType;
  label?: string;
  placeholder?: string;
  defaultValue?: any;
  required?: boolean;
  disabled?: boolean;
  validators?: ValidatorFn[];
  style?: FieldStyle;
  // 'array': tipo e label de cada item
  itemType?: 'text' | 'number' | 'date';
  itemLabel?: string;
  // 'group' | aninhados: sub-campos
  fields?: FormFieldSchema[];
  // 'select' | 'checkbox-group': opções
  options?: string[] | FieldOption[];
  // Mensagens de erro customizadas por chave de validador
  errorMessages?: Record<string, string>;
}

export interface FormSchema {
  fields: FormFieldSchema[];
  style?: FieldStyle;
  validators?: ValidatorFn[];
  submitLabel?: string;
  // Mensagens para erros a nível de FormGroup
  formErrorMessages?: Record<string, string>;
}
