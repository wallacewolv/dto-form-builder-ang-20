import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormArray, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { merge, startWith } from 'rxjs';

import { createFormFromSchema, normalizeOptions } from '../../utils/forms/form-from-schema';
import { FormSchema } from '../../utils/forms/form-schema.types';
import { DynamicFieldComponent } from './dynamic-field.component';

@Component({
  selector: 'app-dynamic-form',
  standalone: true,
  templateUrl: './dynamic-form.component.html',
  styleUrls: ['./dynamic-form.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, DynamicFieldComponent, MatButtonModule],
})
export class DynamicFormComponent<T = any> {
  schema = input.required<FormSchema>();
  initialData = input<Record<string, any>>({});

  /** Emitido no submit válido com o DTO processado */
  formSubmit = output<T>();

  /** Emitido a cada mudança de qualquer campo com o DTO parcial atual */
  valueChange = output<Partial<T>>();

  private readonly destroyRef = inject(DestroyRef);
  protected readonly isSubmitted = signal(false);
  private readonly formVersion = signal(0);

  // Reconstrói o FormGroup quando schema ou initialData mudam
  form = computed(() => createFormFromSchema(this.schema(), this.initialData()));

  /** Valor processado do form — atualiza reativamente a cada input */
  readonly currentValue = computed<Partial<T>>(() => {
    this.formVersion(); // dependência reativa
    return this.buildDto(this.form());
  });

  formErrors = computed(() => {
    this.formVersion();
    const errors = this.form().errors;
    if (!errors) return [];
    return Object.keys(errors).map(
      (key) => this.schema().formErrorMessages?.[key] ?? `Erro: ${key}`,
    );
  });

  constructor() {
    // Assina valueChanges + statusChanges para atualizar formVersion
    effect((onCleanup) => {
      const form = this.form();
      const sub = merge(form.valueChanges, form.statusChanges)
        .pipe(startWith(null), takeUntilDestroyed(this.destroyRef))
        .subscribe(() => {
          this.formVersion.update((v) => v + 1);
          this.valueChange.emit(this.buildDto(form));
        });
      onCleanup(() => sub.unsubscribe());
    });
  }

  handleSubmit(): void {
    this.isSubmitted.set(true);
    const form = this.form();
    if (form.valid) {
      this.formSubmit.emit(this.buildDto(form));
    } else {
      form.markAllAsTouched();
    }
  }

  /** Converte checkbox-group de boolean[] → string[] */
  private buildDto(form: FormGroup): T {
    const raw: Record<string, any> = form.getRawValue();

    for (const field of this.schema().fields) {
      if (field.type === 'checkbox-group') {
        const options = normalizeOptions(field.options ?? []);
        const fa = form.get(field.key) as FormArray;
        raw[field.key] = options.filter((_, i) => fa.at(i).value).map((o) => o.value);
      }
    }

    return raw as T;
  }
}
