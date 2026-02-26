import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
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

import { normalizeOptions } from '../../utils/forms/form-from-schema';
import { FormFieldSchema } from '../../utils/forms/form-schema.types';

@Component({
  selector: 'app-dynamic-field',
  standalone: true,
  templateUrl: './dynamic-field.component.html',
  styleUrls: ['./dynamic-field.component.scss'],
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
})
export class DynamicFieldComponent implements OnInit {
  field = input.required<FormFieldSchema>();
  control = input.required<AbstractControl>();

  private readonly destroyRef = inject(DestroyRef);
  private readonly refreshToken = signal(0);

  // ── Casts tipados ────────────────────────────────────────────────
  asControl = computed(() => this.control() as FormControl);
  asArray = computed(() => this.control() as FormArray);
  asGroup = computed(() => this.control() as FormGroup);

  // ── Signal reativo do valor do controle (primitivos e selects) ───
  fieldValue = signal<any>(null);

  // ── Signals derivados para tipos compostos ───────────────────────
  arrayControls = computed(() => {
    this.refreshToken();
    return (this.control() as FormArray).controls as FormControl[];
  });

  arrayValues = computed(() => {
    this.refreshToken();
    return (this.control() as FormArray).controls
      .map((c) => c.value)
      .filter((v) => v !== '' && v !== null);
  });

  selectedCheckboxLabels = computed(() => {
    this.refreshToken();
    const opts = normalizeOptions(this.field().options ?? []);
    return (this.control() as FormArray).controls
      .map((c, i) => (c.value ? opts[i]?.label : null))
      .filter(Boolean) as string[];
  });

  arrayInvalid = signal(false);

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

  ngOnInit(): void {
    this.setupValueTracking();
  }

  private setupValueTracking(): void {
    const control = this.control();
    const field = this.field();

    // Primitivos e select: assina valueChanges e inicializa
    if (!['array', 'checkbox-group', 'group'].includes(field.type)) {
      control.valueChanges
        .pipe(startWith(control.value), takeUntilDestroyed(this.destroyRef))
        .subscribe((val) => {
          this.fieldValue.set(val);
          field.onValueChange?.(val);
        });
    }

    // Array e checkbox-group: assina cada item e o array inteiro
    if (field.type === 'array' || field.type === 'checkbox-group') {
      const fa = control as FormArray;

      fa.valueChanges
        .pipe(startWith(fa.value), takeUntilDestroyed(this.destroyRef))
        .subscribe((val: any[]) => {
          this.refreshToken.update((v) => v + 1);
          this.arrayInvalid.set(fa.invalid && fa.touched);

          const processed =
            field.type === 'checkbox-group'
              ? normalizeOptions(field.options ?? [])
                  .filter((_, i) => val[i])
                  .map((o) => o.value)
              : val.filter((v) => v !== '' && v !== null);

          field.onValueChange?.(processed);
        });
    }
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
    fa.push(
      new FormControl(
        { value: '', disabled: this.field().disabled ?? false },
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
