import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import {
  AbstractControl,
  FormArray,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { startWith } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { FormFieldSchema } from '../../utils/forms/form-schema.types';
import { normalizeOptions } from '../../utils/forms/form-from-schema';

@Component({
  selector: 'app-dynamic-field',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCheckboxModule,
    MatSlideToggleModule,
    MatButtonModule,
    MatIconModule,
    // Auto-referência para suporte a 'group' recursivo
    DynamicFieldComponent,
  ],
  template: `
    <div [class]="field().style?.wrapperClass" [style]="field().style?.styles">
      <!-- ── TEXT / NUMBER / DATE / TEXTAREA ─────────────────────── -->
      @if (isInputField()) {
        <mat-form-field
          appearance="outline"
          [class]="'full-width ' + (field().style?.inputClass ?? '')"
        >
          <mat-label>{{ field().label }}</mat-label>
          @if (field().type === 'textarea') {
            <textarea
              matInput
              [formControl]="asControl()"
              [placeholder]="field().placeholder ?? ''"
            ></textarea>
          } @else {
            <input
              matInput
              [type]="inputType()"
              [formControl]="asControl()"
              [placeholder]="field().placeholder ?? ''"
            />
          }
          <mat-error>{{ firstError() }}</mat-error>
        </mat-form-field>
      }

      <!-- ── SELECT ───────────────────────────────────────────────── -->
      @if (field().type === 'select') {
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>{{ field().label }}</mat-label>
          <mat-select [formControl]="asControl()">
            @for (opt of normalizedOptions(); track opt.value) {
              <mat-option [value]="opt.value">{{ opt.label }}</mat-option>
            }
          </mat-select>
          <mat-error>{{ firstError() }}</mat-error>
        </mat-form-field>
      }

      <!-- ── TOGGLE ───────────────────────────────────────────────── -->
      @if (field().type === 'toggle') {
        <mat-slide-toggle [formControl]="asControl()">{{ field().label }}</mat-slide-toggle>
      }

      <!-- ── BOOLEAN (single checkbox) ───────────────────────────── -->
      @if (field().type === 'boolean') {
        <mat-checkbox [formControl]="asControl()">{{ field().label }}</mat-checkbox>
      }

      <!-- ── CHECKBOX-GROUP ───────────────────────────────────────── -->
      @if (field().type === 'checkbox-group') {
        <div class="field-block">
          <label class="field-label">{{ field().label }}</label>
          <div class="checkbox-group">
            @for (opt of normalizedOptions(); track opt.value; let i = $index) {
              <mat-checkbox [formControl]="getArrayItem(i)">{{ opt.label }}</mat-checkbox>
            }
          </div>
          @if (arrayHasError()) {
            <span class="field-error">{{ firstError() }}</span>
          }
        </div>
      }

      <!-- ── ARRAY (primitivos com add/remove) ────────────────────── -->
      @if (field().type === 'array') {
        <div class="field-block">
          <label class="field-label">{{ field().label }}</label>
          @for (ctrl of arrayControls(); track $index; let i = $index) {
            <div class="array-row">
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>{{ (field().itemLabel ?? 'Item') + ' ' + (i + 1) }}</mat-label>
                <input matInput [formControl]="getArrayItem(i)" />
              </mat-form-field>
              <button mat-icon-button type="button" (click)="removeItem(i)" aria-label="Remover">
                <mat-icon>close</mat-icon>
              </button>
            </div>
          }
          <button mat-stroked-button type="button" (click)="addItem()">
            <mat-icon>add</mat-icon> Adicionar {{ field().itemLabel ?? 'Item' }}
          </button>
        </div>
      }

      <!-- ── GROUP (FormGroup aninhado, recursivo) ─────────────────── -->
      @if (field().type === 'group') {
        <fieldset class="field-group">
          @if (field().label) {
            <legend>{{ field().label }}</legend>
          }
          @for (sub of field().fields ?? []; track sub.key) {
            <app-dynamic-field [field]="sub" [control]="getSubControl(sub.key)" />
          }
        </fieldset>
      }
    </div>
  `,
  styleUrls: ['./dynamic-field.component.scss'],
})
export class DynamicFieldComponent {
  field = input.required<FormFieldSchema>();
  control = input.required<AbstractControl>();

  private readonly destroyRef = inject(DestroyRef);
  private readonly refreshToken = signal(0);

  // ── Casts tipados ────────────────────────────────────────────────
  asControl = computed(() => this.control() as FormControl);
  asArray = computed(() => this.control() as FormArray);
  asGroup = computed(() => this.control() as FormGroup);

  // ── Estado reativo do array/checkbox-group ───────────────────────
  arrayHasError = signal(false);

  arrayControls = computed(() => {
    this.refreshToken(); // dependência para forçar re-render ao adicionar/remover
    return (this.control() as FormArray).controls as FormControl[];
  });

  // ── Derivados ────────────────────────────────────────────────────
  isInputField = computed(() =>
    (['text', 'number', 'date', 'textarea'] as string[]).includes(this.field().type),
  );

  inputType = computed(() => {
    switch (this.field().type) {
      case 'number':
        return 'number';
      case 'date':
        return 'date';
      default:
        return 'text';
    }
  });

  normalizedOptions = computed(() => normalizeOptions(this.field().options ?? []));

  firstError = computed(() => {
    const errors = this.control().errors;
    if (!errors) return '';
    const key = Object.keys(errors)[0];
    return this.field().errorMessages?.[key] ?? 'Campo inválido';
  });

  constructor() {
    // Assina statusChanges do FormArray para erros reativos (checkbox-group)
    effect((onCleanup) => {
      const type = this.field().type;
      if (type !== 'checkbox-group' && type !== 'array') return;

      const fa = this.asArray();
      const sub = fa.statusChanges
        .pipe(startWith(fa.status), takeUntilDestroyed(this.destroyRef))
        .subscribe(() => this.arrayHasError.set(fa.invalid && fa.touched));

      onCleanup(() => sub.unsubscribe());
    });
  }

  // ── Helpers ──────────────────────────────────────────────────────
  getArrayItem(index: number): FormControl {
    return (this.control() as FormArray).at(index) as FormControl;
  }

  getSubControl(key: string): AbstractControl {
    return (this.control() as FormGroup).get(key)!;
  }

  addItem(): void {
    const fa = this.control() as FormArray;
    const defaultVal = this.field().defaultValue?.[0] ?? '';
    fa.push(
      new FormControl(
        { value: defaultVal, disabled: this.field().disabled ?? false },
        { nonNullable: true },
      ),
    );
    this.refreshToken.update((v) => v + 1);
  }

  removeItem(index: number): void {
    (this.control() as FormArray).removeAt(index);
    this.refreshToken.update((v) => v + 1);
  }
}
