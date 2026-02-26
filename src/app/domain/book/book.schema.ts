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
      },
      {
        key: 'author',
        type: 'text',
        label: 'Autor',
        required: true,
        errorMessages: { required: 'O autor é obrigatório.' },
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
      },
      {
        key: 'publishedDate',
        type: 'date',
        label: 'Data de Publicação',
        defaultValue: today(),
      },
      {
        key: 'available',
        type: 'toggle',
        label: 'Disponível',
        defaultValue: true,
      },
      {
        key: 'genres',
        type: 'array',
        label: 'Gêneros',
        itemType: 'text',
        itemLabel: 'Gênero',
        defaultValue: [],
      },
    ],
  };
}
