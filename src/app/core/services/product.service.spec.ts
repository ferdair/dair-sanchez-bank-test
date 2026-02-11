import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { ProductService } from './product.service';
import { Product, ProductResponse } from '../models/product.model';

describe('ProductService', () => {
  let service: ProductService;
  let httpMock: HttpTestingController;
  const baseUrl = '/bp/products';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ProductService,
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(ProductService);
    httpMock = TestBed.inject(HttpTestingController);
    console.log('httpMock injected:', !!httpMock);
  });

  afterEach(() => {
    if (httpMock) {
      httpMock.verify();
    }
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should fetch products and map to data array', () => {
    const mockResponse: ProductResponse = {
      data: [
        { id: '1', name: 'Product 1', description: 'Desc 1', logo: 'logo1.png', date_release: '2025-01-01', date_revision: '2026-01-01' },
      ],
    };

    service.getProducts().subscribe((products) => {
      expect(products.length).toBe(1);
      expect(products).toEqual(mockResponse.data);
    });

    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('should verify product ID', () => {
    service.verifyProductId('test-id').subscribe((exists) => {
      expect(exists).toBe(true);
    });

    const req = httpMock.expectOne(`${baseUrl}/verification/test-id`);
    expect(req.request.method).toBe('GET');
    req.flush(true);
  });

  it('should create a product', () => {
    const newProduct: Product = { id: '2', name: 'New', description: 'New desc', logo: 'logo.png', date_release: '2025-01-01', date_revision: '2026-01-01' };

    service.createProduct(newProduct).subscribe((product) => {
      expect(product).toEqual(newProduct);
    });

    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('POST');
    req.flush(newProduct);
  });

  it('should update a product', () => {
    const updatedProduct: Product = { id: '1', name: 'Updated', description: 'Updated desc', logo: 'logo.png', date_release: '2025-01-01', date_revision: '2026-01-01' };

    service.updateProduct('1', updatedProduct).subscribe((product) => {
      expect(product).toEqual(updatedProduct);
    });

    const req = httpMock.expectOne(`${baseUrl}/1`);
    expect(req.request.method).toBe('PUT');
    req.flush(updatedProduct);
  });

  it('should delete a product', () => {
    service.deleteProduct('1').subscribe(() => {
      expect(true).toBe(true);
    });

    const req = httpMock.expectOne(`${baseUrl}/1`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });

  it('should handle client-side error', (done) => {
    const errorEvent = new ErrorEvent('Network error', {
      message: 'Client error message',
    });

    service.getProducts().subscribe({
      error: (error) => {
        expect(error.message).toBe('Error: Client error message');
        done();
      },
    });

    const req = httpMock.expectOne(baseUrl);
    req.error(errorEvent);
  });

  it('should handle server-side error', (done) => {
    service.getProducts().subscribe({
      error: (error) => {
        expect(error.message).toContain('Error Code: 500');
        done();
      },
    });

    const req = httpMock.expectOne(baseUrl);
    req.flush('Error', { status: 500, statusText: 'Internal Server Error' });
  });
});
