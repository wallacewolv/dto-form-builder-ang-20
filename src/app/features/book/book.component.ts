import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { DynamicFormComponent } from '../../core/components/dynamic-form/dynamic-form.component';
import { CreateBookDto } from '../../domain/book/dto/book.dto';
import { bookSchema } from '../../domain/book/book.schema';

@Component({
  selector: 'app-book',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DynamicFormComponent],
  template: `
    <h2>{{ title() }}</h2>
    <app-dynamic-form [schema]="schema" [initialData]="data()" (formSubmit)="onSubmit($event)" />
  `,
})
export class BookComponent {
  data = input<Partial<CreateBookDto>>({});
  schema = bookSchema();
  title = computed(() => (Object.keys(this.data()).length ? 'Editar Livro' : 'Novo Livro'));

  onSubmit(dto: CreateBookDto): void {
    console.log('Livro salvo:', dto);
    // sua chamada de API aqui
  }
}
