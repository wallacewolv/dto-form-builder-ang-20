import {
  AbstractControl,
  FormArray,
  FormControl,
  FormGroup,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { FormFieldSchema, FormSchema } from './form-schema.types';

export function createFormFromSchema(
  schema: FormSchema,
  data: Record<string, any> = {},
): FormGroup {
  const controls: Record<string, AbstractControl> = {};

  for (const field of schema.fields) {
    controls[field.key] = buildControl(field, data[field.key]);
  }

  return new FormGroup(controls, { validators: schema.validators });
}

function buildControl(field: FormFieldSchema, value?: any): AbstractControl {
  const validators: ValidatorFn[] = [
    ...(field.required ? [Validators.required] : []),
    ...(field.validators ?? []),
  ];
  const disabled = field.disabled ?? false;

  switch (field.type) {
    case 'group': {
      return createFormFromSchema({ fields: field.fields ?? [] }, value ?? {});
    }

    case 'array': {
      const items = (value ?? field.defaultValue ?? []).map(
        (v: any) => new FormControl({ value: v, disabled }, { nonNullable: true }),
      );
      return new FormArray(items, validators);
    }

    case 'checkbox-group': {
      const options = normalizeOptions(field.options ?? []);
      const selected: any[] = value ?? field.defaultValue ?? [];
      const controls = options.map((opt) => new FormControl(selected.includes(opt.value)));
      return new FormArray(controls, validators);
    }

    case 'boolean':
    case 'toggle':
      return new FormControl(
        { value: value ?? field.defaultValue ?? false, disabled },
        { nonNullable: true, validators },
      );

    case 'number':
      return new FormControl(
        { value: value ?? field.defaultValue ?? 0, disabled },
        { nonNullable: true, validators },
      );

    default:
      return new FormControl(
        { value: value ?? field.defaultValue ?? '', disabled },
        { nonNullable: true, validators },
      );
  }
}

export function normalizeOptions(
  options: string[] | { label: string; value: any }[],
): { label: string; value: any }[] {
  return options.map((o) => (typeof o === 'string' ? { label: o, value: o } : o));
}
