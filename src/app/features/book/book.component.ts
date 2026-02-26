import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { DynamicFormComponent } from '../../core/components/dynamic-form/dynamic-form.component';
import { CreateBookDto } from '../../domain/book/dto/book.dto';
import { bookSchema } from '../../domain/book/book.schema';

@Component({
  selector: 'app-book',
  standalone: true,
  templateUrl: './book.component.html',
  styleUrls: ['./book.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DynamicFormComponent],
})
export class BookComponent {
  data = input<Partial<CreateBookDto>>({});
  schema = bookSchema();
  title = computed(() => (Object.keys(this.data()).length ? 'Editar Livro' : 'Novo Livro'));

  private readonly liveValue = signal<Partial<CreateBookDto>>({});
  preview = computed(() => JSON.stringify(this.liveValue(), null, 2));

  onValueChange(dto: Partial<CreateBookDto>): void {
    this.liveValue.set(dto);
    // Aqui você pode reagir a qualquer campo individualmente:
    // if (dto.price !== undefined) console.log('Preço mudou:', dto.price);
  }

  onSubmit(dto: CreateBookDto): void {
    console.log('Livro salvo:', dto);
  }
}
