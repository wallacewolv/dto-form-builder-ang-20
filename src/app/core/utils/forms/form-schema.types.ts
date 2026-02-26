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
  itemType?: 'text' | 'number' | 'date'; // 'array': tipo e label de cada item
  itemLabel?: string;
  fields?: FormFieldSchema[]; // 'group' | aninhados: sub-campos
  options?: string[] | FieldOption[]; // 'select' | 'checkbox-group': opções
  errorMessages?: Record<string, string>; // Mensagens de erro customizadas por chave de validador
  /** Callback chamado a cada mudança de valor deste campo */
  onValueChange?: (value: any) => void;
}

export interface FormSchema {
  fields: FormFieldSchema[];
  style?: FieldStyle;
  validators?: ValidatorFn[];
  submitLabel?: string;
  formErrorMessages?: Record<string, string>; // Mensagens para erros a nível de FormGroup
}
