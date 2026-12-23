import { HttpErrorResponse } from '@angular/common/http';

/** Mensaje para mostrar al usuario: el que manda la API o, si no respondió ella, uno genérico. */
export function errorMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    if (typeof error.error?.detail === 'string') {
      return error.error.detail;
    }
    if (error.status === 0 || error.status >= 502) {
      return 'El servidor no respondió. Espera un momento e inténtalo otra vez.';
    }
  }
  return 'Algo falló y no se guardó. Inténtalo otra vez.';
}
