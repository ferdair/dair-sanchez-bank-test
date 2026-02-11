import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { ToastService } from '../../shared/services/toast.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const toastService = inject(ToastService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let errorMessage = '';

      if (error.status === 400) {
        errorMessage = 'Petición inválida. Por favor, verifica los campos.';
      } else if (error.status === 404) {
        errorMessage = 'Recurso no encontrado.';
      } else if (error.status === 500) {
        errorMessage = 'Error interno del servidor. Inténtalo más tarde.';
      } else if (error.status === 0) {
        errorMessage = 'No se pudo conectar con el servidor. Revisa tu conexión.';
      } else {
        errorMessage = `Error ${error.status}: ${error.message}`;
      }

      toastService.error(errorMessage);
      console.error(errorMessage);
      return throwError(() => new Error(errorMessage));
    })
  );
};
