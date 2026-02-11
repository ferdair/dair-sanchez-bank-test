import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ProductListComponent } from './product-list.component';
import { ProductService } from '../../../../core/services/product.service';
import { of, throwError } from 'rxjs';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

describe('ProductListComponent', () => {
  let component: ProductListComponent;
  let fixture: ComponentFixture<ProductListComponent>;
  let productServiceMock: any;

  beforeEach(async () => {
    productServiceMock = {
      getProducts: jest.fn().mockReturnValue(of([])),
      deleteProduct: jest.fn().mockReturnValue(of(null))
    };

    await TestBed.configureTestingModule({
      imports: [ProductListComponent],
      providers: [
        { provide: ProductService, useValue: productServiceMock },
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProductListComponent);
    component = fixture.componentInstance;
    // We don't call detectChanges here to control when ngOnInit runs in specific tests
    // or we handle the timer if we do. 
    // Actually, fixture.detectChanges() is usually called here.
  });

  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should load products on init', fakeAsync(() => {
    const products = [{ id: '1', name: 'Test', logo: 'test.png' } as any];
    productServiceMock.getProducts.mockReturnValue(of(products));
    
    fixture.detectChanges(); // triggers ngOnInit -> loadProducts
    
    // Initial state
    expect(component.loading()).toBe(true);
    
    tick(1000); // Wait for the stabilizing timer
    
    expect(component.products()).toEqual(products);
    expect(component.loading()).toBe(false);
  }));

  it('should filter products correctly', () => {
    component.products.set([
      { id: '1', name: 'Apple', description: 'Red', logo: 'apple.png' } as any,
      { id: '2', name: 'Banana', description: 'Yellow', logo: 'banana.png' } as any
    ]);
    
    component.searchQuery.set('apple');
    expect(component.filteredProducts().length).toBe(1);
    expect(component.filteredProducts()[0].name).toBe('Apple');
  });

  it('should open delete modal', () => {
    const product = { id: '1', name: 'Test' } as any;
    component.openDeleteModal(product);
    
    expect(component.showDeleteModal()).toBe(true);
    expect(component.productToDelete()).toEqual(product);
  });

  it('should close delete modal', () => {
    component.showDeleteModal.set(true);
    component.closeDeleteModal();
    expect(component.showDeleteModal()).toBe(false);
    expect(component.productToDelete()).toBeNull();
  });

  it('should confirm delete and reload products', fakeAsync(() => {
    const product = { id: '1', name: 'Test' } as any;
    component.productToDelete.set(product);
    const toastServiceMock = (component as any).toastService;
    const successSpy = jest.spyOn(toastServiceMock, 'success');
    const loadSpy = jest.spyOn(component, 'loadProducts');
    
    component.confirmDelete();
    
    expect(productServiceMock.deleteProduct).toHaveBeenCalledWith('1');
    expect(successSpy).toHaveBeenCalledWith('Producto eliminado correctamente');
    expect(loadSpy).toHaveBeenCalled();
    expect(component.showDeleteModal()).toBe(false);
  }));

  it('should handle pagination controls', () => {
    component.products.set(Array.from({ length: 15 }, (_, i) => ({ id: `${i}`, name: `P${i}` } as any)));
    component.pageSize.set(5);
    
    expect(component.totalPages()).toBe(3);
    
    component.nextPage();
    expect(component.currentPage()).toBe(2);
    
    component.prevPage();
    expect(component.currentPage()).toBe(1);
    
    component.goToPage(3);
    expect(component.currentPage()).toBe(3);
    
    component.onPageSizeChange(10);
    expect(component.pageSize()).toBe(10);
    expect(component.currentPage()).toBe(1);
  });

  it('should toggle menu and stop propagation', () => {
    const event = { stopPropagation: jest.fn() } as any;
    component.toggleMenu('1', event);
    expect(component.activeMenuId()).toBe('1');
    expect(event.stopPropagation).toHaveBeenCalled();
    
    component.toggleMenu('1', event);
    expect(component.activeMenuId()).toBeNull();
  });

  it('should detect external images', () => {
    expect(component.isExternalImage('http://test.com/img.png')).toBe(true);
    expect(component.isExternalImage('https://test.com/img.png')).toBe(true);
    expect(component.isExternalImage('local.png')).toBe(false);
    expect(component.isExternalImage(null)).toBe(false);
  });

  it('should track failed logos', () => {
    component.handleImageError('id1');
    expect(component.failedLogos().has('id1')).toBe(true);
  });

  it('should close menu on window click', () => {
    component.activeMenuId.set('1');
    window.dispatchEvent(new Event('click'));
    expect(component.activeMenuId()).toBeNull();
  });

  it('should handle onSearchChange', () => {
    component.currentPage.set(5);
    component.onSearchChange('test');
    expect(component.searchQuery()).toBe('test');
    expect(component.currentPage()).toBe(1);
  });

  it('should handle loadProducts error', fakeAsync(() => {
    productServiceMock.getProducts.mockReturnValue(throwError(() => new Error('API Error')));
    
    component.loadProducts();
    tick(1000);
    
    expect(component.loading()).toBe(false);
  }));
});
