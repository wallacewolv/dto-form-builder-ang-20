import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { FormArray, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { startWith } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { FormSchema } from '../../utils/forms/form-schema.types';
import { createFormFromSchema, normalizeOptions } from '../../utils/forms/form-from-schema';
import { DynamicFieldComponent } from './dynamic-field.component';

@Component({
  selector: 'app-dynamic-form',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, DynamicFieldComponent, MatButtonModule],
  template: `
    <form
      [formGroup]="form()"
      (ngSubmit)="handleSubmit()"
      [class]="schema().style?.wrapperClass"
      [style]="schema().style?.styles"
    >
      @for (field of schema().fields; track field.key) {
        <app-dynamic-field [field]="field" [control]="form().get(field.key)!" />
      }

      @if (formErrors().length > 0 && isSubmitted()) {
        <div class="form-errors">
          @for (err of formErrors(); track err) {
            <p class="form-error">{{ err }}</p>
          }
        </div>
      }

      <button mat-raised-button color="primary" type="submit">
        {{ schema().submitLabel ?? 'Salvar' }}
      </button>
    </form>
  `,
  styleUrls: ['./dynamic-form.component.scss'],
})
export class DynamicFormComponent<T = any> {
  schema = input.required<FormSchema>();
  initialData = input<Record<string, any>>({});
  formSubmit = output<T>();

  private readonly destroyRef = inject(DestroyRef);
  protected readonly isSubmitted = signal(false);
  private readonly formStatus = signal<string>('VALID');

  // Reconstrói o FormGroup quando schema ou initialData mudam
  form = computed(() => createFormFromSchema(this.schema(), this.initialData()));

  formErrors = computed(() => {
    this.formStatus(); // dependência reativa
    const errors = this.form().errors;
    if (!errors) return [];
    return Object.keys(errors).map(
      (key) => this.schema().formErrorMessages?.[key] ?? `Erro de validação: ${key}`,
    );
  });

  constructor() {
    // Assina statusChanges para reatividade zoneless
    effect((onCleanup) => {
      const form = this.form();
      const sub = form.statusChanges
        .pipe(startWith(form.status), takeUntilDestroyed(this.destroyRef))
        .subscribe(() => this.formStatus.set(form.status));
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

  /** Converte checkbox-group de boolean[] → string[] antes de emitir */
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
