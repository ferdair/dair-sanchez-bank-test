import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ProductFormComponent } from './product-form.component';
import { ProductService } from '../../../../core/services/product.service';
import { of, throwError } from 'rxjs';
import { ActivatedRoute, Router, provideRouter } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

describe('ProductFormComponent', () => {
  let component: ProductFormComponent;
  let fixture: ComponentFixture<ProductFormComponent>;
  let productServiceMock: any;

  beforeEach(async () => {
    productServiceMock = {
      getProducts: jest.fn().mockReturnValue(of([])),
      verifyProductId: jest.fn().mockReturnValue(of(false)),
      createProduct: jest.fn().mockReturnValue(of({})),
      updateProduct: jest.fn().mockReturnValue(of({}))
    };

    await TestBed.configureTestingModule({
      imports: [ProductFormComponent, ReactiveFormsModule],
      providers: [
        { provide: ProductService, useValue: productServiceMock },
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProductFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should be invalid when empty', () => {
    expect(component.productForm.valid).toBeFalsy();
  });

  it('should calculate revision date correctly', () => {
    component.productForm.get('date_release')?.setValue('2025-01-01');
    component.updateRevisionDate();
    expect(component.productForm.get('date_revision')?.value).toBe('2026-01-01');
  });

  it('should validate release date is not in the past', () => {
    const control = component.productForm.get('date_release');
    control?.setValue('2000-01-01');
    expect(control?.errors?.['pastDate']).toBeTruthy();
  });

  it('should load product for edit', () => {
    const mockProducts = [{ id: '1', name: 'Test', description: 'Desc', logo: 'logo.png', date_release: '2025-01-01', date_revision: '2026-01-01' }];
    productServiceMock.getProducts.mockReturnValue(of(mockProducts));
    
    component.loadProductForEdit('1');
    
    expect(component.productForm.get('name')?.value).toBe('Test');
    expect(component.productForm.get('id')?.disabled).toBe(true);
  });

  it('should submit new product successfully', () => {
    component.isEdit.set(false);
    component.productForm.patchValue({
      id: 'test-id', 
      name: 'Valid Product Name', 
      description: 'Valid Product Description', 
      logo: 'logo.png', 
      date_release: '2029-01-01', 
      date_revision: '2030-01-01'
    });
    // Ensure async validator is done
    component.productForm.get('id')?.setErrors(null);
    
    const routerMock = (component as any).router;
    const navigateSpy = jest.spyOn(routerMock, 'navigate');
    
    component.onSubmit();
    
    expect(productServiceMock.createProduct).toHaveBeenCalled();
    expect(navigateSpy).toHaveBeenCalledWith(['/products']);
  });

  it('should submit updated product successfully', () => {
    component.isEdit.set(true);
    component.productForm.patchValue({
      id: 'test-id', 
      name: 'Valid Product Name', 
      description: 'Valid Product Description', 
      logo: 'logo.png', 
      date_release: '2029-01-01', 
      date_revision: '2030-01-01'
    });
    
    const routerMock = (component as any).router;
    const navigateSpy = jest.spyOn(routerMock, 'navigate');
    
    component.onSubmit();
    
    expect(productServiceMock.updateProduct).toHaveBeenCalled();
    expect(navigateSpy).toHaveBeenCalledWith(['/products']);
  });

  it('should handle submission error', () => {
    component.productForm.patchValue({
      id: 'test-id', 
      name: 'Valid Product Name', 
      description: 'Valid Product Description', 
      logo: 'logo.png', 
      date_release: '2029-01-01', 
      date_revision: '2030-01-01'
    });
    
    productServiceMock.createProduct.mockReturnValue(throwError(() => new Error('API Error')));
    const toastServiceMock = (component as any).toastService;
    const errorSpy = jest.spyOn(toastServiceMock, 'error');
    
    component.onSubmit();
    
    expect(errorSpy).toHaveBeenCalledWith('Error al guardar el producto');
  });

  it('should reset form and preserve ID in edit mode', () => {
    component.isEdit.set(true);
    component.productForm.get('id')?.setValue('fixed-id');
    component.productForm.get('name')?.setValue('To be cleared');
    
    component.onReset();
    
    expect(component.productForm.get('name')?.value).toBeNull();
    expect(component.productForm.get('id')?.value).toBe('fixed-id');
    expect(component.productForm.get('id')?.disabled).toBe(true);
  });

  it('should reset form in create mode', () => {
    component.isEdit.set(false);
    component.productForm.get('name')?.setValue('Test');
    component.onReset();
    expect(component.productForm.get('name')?.value).toBeNull();
  });

  it('should load product on init if id present in route', () => {
    const route = TestBed.inject(ActivatedRoute);
    jest.spyOn(route.snapshot.paramMap, 'get').mockReturnValue('123');
    const loadSpy = jest.spyOn(component, 'loadProductForEdit').mockImplementation();
    
    component.ngOnInit();
    
    expect(component.isEdit()).toBe(true);
    expect(loadSpy).toHaveBeenCalledWith('123');
  });

  it('should handle idValidator error', fakeAsync(() => {
    productServiceMock.verifyProductId.mockReturnValue(throwError(() => new Error('API Error')));
    const control = component.productForm.get('id');
    control?.setValue('some-id');
    
    tick();
    expect(control?.errors).toBeNull();
  }));

  it('should validate duplicate ID asynchronously', fakeAsync(() => {
    productServiceMock.verifyProductId.mockReturnValue(of(true));
    const control = component.productForm.get('id');
    control?.setValue('duplicate');
    
    tick(); // Wait for async validator
    
    expect(control?.errors?.['duplicatedId']).toBe(true);
  }));

  it('should return true if control is invalid and touched', () => {
    const control = component.productForm.get('name');
    control?.setValue('');
    control?.markAsTouched();
    expect(component.isInvalid('name')).toBe(true);
  });
});
