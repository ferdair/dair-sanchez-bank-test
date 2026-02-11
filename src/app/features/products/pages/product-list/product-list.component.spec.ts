import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ProductListComponent } from './product-list.component';
import { ProductService } from '../../../../core/services/product.service';
import { of } from 'rxjs';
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
});
