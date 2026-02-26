import { Validators } from '@angular/forms';
import { FormSchema } from '../../core/utils/forms/form-schema.types';

const today = () => new Date().toISOString().substring(0, 10);

export function bookSchema(): FormSchema {
  return {
    submitLabel: 'Salvar Livro',
    style: { wrapperClass: 'book-form' },
    fields: [
      {
        key: 'title',
        type: 'text',
        label: 'Título',
        required: true,
        validators: [Validators.maxLength(200)],
        errorMessages: {
          required: 'O título é obrigatório.',
          maxlength: 'O título pode ter no máximo 200 caracteres.',
        },
        onValueChange: (val: string) => console.log('[Book] Título:', val),
      },
      {
        key: 'author',
        type: 'text',
        label: 'Autor',
        required: true,
        errorMessages: {
          required: 'O autor é obrigatório.',
        },
        onValueChange: (val: string) => console.log('[Book] Autor:', val),
      },
      {
        key: 'price',
        type: 'number',
        label: 'Preço',
        required: true,
        defaultValue: 0,
        validators: [Validators.min(0)],
        errorMessages: {
          required: 'O preço é obrigatório.',
          min: 'O preço não pode ser negativo.',
        },
        onValueChange: (val: number) => console.log('[Book] Preço:', val),
      },
      {
        key: 'publishedDate',
        type: 'date',
        label: 'Data de Publicação',
        defaultValue: today(),
        onValueChange: (val: string) => console.log('[Book] Data de publicação:', val),
      },
      {
        key: 'available',
        type: 'toggle',
        label: 'Disponível',
        defaultValue: true,
        onValueChange: (val: boolean) => console.log('[Book] Disponível:', val ? 'Sim' : 'Não'),
      },
      {
        key: 'genres',
        type: 'array',
        label: 'Gêneros',
        itemType: 'text',
        itemLabel: 'Gênero',
        defaultValue: [],
        onValueChange: (val: string[]) => console.log('[Book] Gêneros:', val),
      },
    ],
  };
}
