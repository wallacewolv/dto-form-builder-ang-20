import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';

import { DynamicFormComponent } from '../../core/components/dynamic-form/dynamic-form.component';
import { CreateMovieDto } from '../../domain/movie/dto/movie.dto';
import { movieSchema } from '../../domain/movie/movie.schema';

@Component({
  selector: 'app-movie',
  standalone: true,
  templateUrl: './movie.component.html',
  styleUrls: ['./movie.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DynamicFormComponent],
})
export class MovieComponent {
  data = input<Partial<CreateMovieDto>>({});
  schema = movieSchema();
  title = computed(() => (Object.keys(this.data()).length ? 'Editar Filme' : 'Novo Filme'));

  private readonly liveValue = signal<Partial<CreateMovieDto>>({});
  preview = computed(() => JSON.stringify(this.liveValue(), null, 2));

  onValueChange(dto: Partial<CreateMovieDto>): void {
    this.liveValue.set(dto);
    // Exemplos de reação por campo:
    // if (dto.title)     console.log('Título mudou:', dto.title);
    // if (dto.genres)    console.log('Gêneros selecionados:', dto.genres);
    // if (dto.startDate) console.log('Período iniciando em:', dto.startDate);
  }

  onSubmit(dto: CreateMovieDto): void {
    console.log('Filme salvo:', dto);
  }
}
