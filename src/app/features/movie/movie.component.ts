import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DynamicFormComponent } from '../../core/components/dynamic-form/dynamic-form.component';
import { CreateMovieDto } from '../../domain/movie/dto/movie.dto';
import { movieSchema } from '../../domain/movie/movie.schema';

@Component({
  selector: 'app-movie',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DynamicFormComponent],
  template: `
    <h2>Cadastrar Filme</h2>
    <app-dynamic-form [schema]="schema" (formSubmit)="onSubmit($event)" />
  `,
})
export class MovieComponent {
  schema = movieSchema();

  onSubmit(dto: CreateMovieDto): void {
    console.log('Filme salvo:', dto);
  }
}
