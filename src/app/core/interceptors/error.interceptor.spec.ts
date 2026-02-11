import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { errorInterceptor } from './error.interceptor';
import { ToastService } from '../../shared/services/toast.service';

describe('errorInterceptor', () => {
  let httpClient: HttpClient;
  let httpMock: HttpTestingController;
  let toastService: jest.Mocked<ToastService>;

  beforeEach(() => {
    const toastServiceMock = {
      error: jest.fn()
    };

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([errorInterceptor])),
        provideHttpClientTesting(),
        { provide: ToastService, useValue: toastServiceMock }
      ]
    });

    httpClient = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    toastService = TestBed.inject(ToastService) as jest.Mocked<ToastService>;
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should handle 400 error', (done) => {
    httpClient.get('/test').subscribe({
      error: (err) => {
        expect(err.message).toBe('Petición inválida. Por favor, verifica los campos.');
        expect(toastService.error).toHaveBeenCalledWith('Petición inválida. Por favor, verifica los campos.');
        done();
      }
    });

    const req = httpMock.expectOne('/test');
    req.flush('Bad Request', { status: 400, statusText: 'Bad Request' });
  });

  it('should handle 404 error', (done) => {
    httpClient.get('/test').subscribe({
      error: (err) => {
        expect(err.message).toBe('Recurso no encontrado.');
        expect(toastService.error).toHaveBeenCalledWith('Recurso no encontrado.');
        done();
      }
    });

    const req = httpMock.expectOne('/test');
    req.flush('Not Found', { status: 404, statusText: 'Not Found' });
  });

  it('should handle 500 error', (done) => {
    httpClient.get('/test').subscribe({
      error: (err) => {
        expect(err.message).toBe('Error interno del servidor. Inténtalo más tarde.');
        expect(toastService.error).toHaveBeenCalledWith('Error interno del servidor. Inténtalo más tarde.');
        done();
      }
    });

    const req = httpMock.expectOne('/test');
    req.flush('Internal Server Error', { status: 500, statusText: 'Internal Server Error' });
  });

  it('should handle 0 error (network error)', (done) => {
    httpClient.get('/test').subscribe({
      error: (err) => {
        expect(err.message).toBe('No se pudo conectar con el servidor. Revisa tu conexión.');
        expect(toastService.error).toHaveBeenCalledWith('No se pudo conectar con el servidor. Revisa tu conexión.');
        done();
      }
    });

    const req = httpMock.expectOne('/test');
    req.error(new ProgressEvent('error'), { status: 0 });
  });

  it('should handle other errors', (done) => {
    httpClient.get('/test').subscribe({
      error: (err) => {
        expect(err.message).toContain('Error 403');
        expect(toastService.error).toHaveBeenCalledWith(expect.stringContaining('Error 403'));
        done();
      }
    });

    const req = httpMock.expectOne('/test');
    req.flush('Forbidden', { status: 403, statusText: 'Forbidden' });
  });
});
