import { AbstractControl, FormArray, ValidatorFn, Validators } from '@angular/forms';
import { FormSchema } from '../../core/utils/forms/form-schema.types';

const today = () => new Date().toISOString().substring(0, 10);

const MOVIE_GENRES = [
  'Ação',
  'Comédia',
  'Drama',
  'Ficção Científica',
  'Romance',
  'Terror',
  'Animação',
  'Documentário',
];

function atLeastOneGenreValidator(control: AbstractControl) {
  return (control as FormArray).controls.some((c) => c.value) ? null : { required: true };
}

function dateRangeValidator(): ValidatorFn {
  return (group: AbstractControl) => {
    const start = group.get('startDate')?.value;
    const end = group.get('endDate')?.value;
    return start && end && start > end ? { dateRange: true } : null;
  };
}

export function movieSchema(): FormSchema {
  return {
    validators: [dateRangeValidator()],
    submitLabel: 'Salvar Filme',
    style: { wrapperClass: 'movie-form' },
    formErrorMessages: {
      dateRange: 'O início do período deve ser anterior ao fim do período.',
    },
    fields: [
      {
        key: 'title',
        type: 'text',
        label: 'Título',
        required: true,
        validators: [Validators.maxLength(150)],
        errorMessages: {
          required: 'O título é obrigatório.',
          maxlength: 'O título pode ter no máximo 150 caracteres.',
        },
        onValueChange: (val: string) => console.log('[Movie] Título:', val),
      },
      {
        key: 'genres',
        type: 'checkbox-group',
        label: 'Gêneros',
        options: MOVIE_GENRES,
        validators: [atLeastOneGenreValidator],
        errorMessages: {
          required: 'Selecione pelo menos um gênero.',
        },
        onValueChange: (val: string[]) => console.log('[Movie] Gêneros selecionados:', val),
      },
      {
        key: 'details',
        type: 'textarea',
        label: 'Detalhes',
        required: true,
        errorMessages: {
          required: 'Os detalhes são obrigatórios.',
        },
        onValueChange: (val: string) => console.log('[Movie] Detalhes:', val),
      },
      {
        key: 'releaseDate',
        type: 'date',
        label: 'Data de Lançamento',
        required: true,
        defaultValue: today(),
        errorMessages: {
          required: 'A data de lançamento é obrigatória.',
        },
        onValueChange: (val: string) => console.log('[Movie] Data de lançamento:', val),
      },
      {
        key: 'startDate',
        type: 'date',
        label: 'Início do Período',
        required: true,
        errorMessages: {
          required: 'A data de início é obrigatória.',
        },
        onValueChange: (val: string) => console.log('[Movie] Início do período:', val),
      },
      {
        key: 'endDate',
        type: 'date',
        label: 'Fim do Período',
        required: true,
        errorMessages: {
          required: 'A data de fim é obrigatória.',
        },
        onValueChange: (val: string) => console.log('[Movie] Fim do período:', val),
      },
      {
        key: 'isFavorite',
        type: 'toggle',
        label: 'Favorito',
        defaultValue: false,
        onValueChange: (val: boolean) => console.log('[Movie] Favorito:', val ? 'Sim' : 'Não'),
      },
      {
        key: 'comments',
        type: 'array',
        label: 'Comentários',
        itemType: 'text',
        itemLabel: 'Comentário',
        defaultValue: [],
        onValueChange: (val: string[]) => console.log('[Movie] Comentários:', val),
      },
    ],
  };
}
