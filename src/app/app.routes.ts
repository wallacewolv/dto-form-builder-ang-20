import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'books',
    loadComponent: () => import('./features/book/book.component').then((m) => m.BookComponent),
  },
  {
    path: 'movies',
    loadComponent: () => import('./features/movie/movie.component').then((m) => m.MovieComponent),
  },
  { path: '', redirectTo: 'books', pathMatch: 'full' },
];
