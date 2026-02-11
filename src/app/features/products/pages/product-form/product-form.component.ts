import { Component, OnInit, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { 
  ReactiveFormsModule, 
  FormBuilder, 
  FormGroup, 
  Validators, 
  AbstractControl, 
  ValidationErrors 
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductService } from '../../../../core/services/product.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { catchError, map, of, first, Observable } from 'rxjs';

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './product-form.component.html',
  styleUrl: './product-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly productService = inject(ProductService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly toastService = inject(ToastService);

  productForm: FormGroup;
  isEdit = signal(false);

  constructor() {
    this.productForm = this.fb.group({
      id: ['', [
        Validators.required, 
        Validators.minLength(3), 
        Validators.maxLength(10)
      ], [this.idValidator.bind(this)]],
      name: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(100)]],
      description: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(200)]],
      logo: ['', [Validators.required]],
      date_release: ['', [Validators.required, this.dateReleaseValidator]],
      date_revision: [{ value: '', disabled: false }, [Validators.required]],
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit.set(true);
      this.loadProductForEdit(id);
    }
  }

  loadProductForEdit(id: string): void {
    // In a real app we might fetch the specific product
    // For now we'll mock or the requirements imply editing is possible
    this.productService.getProducts().subscribe(products => {
      const prod = products.find(p => p.id === id);
      if (prod) {
        // Format dates for input type="date" (YYYY-MM-DD)
        const formatted = {
          ...prod,
          date_release: prod.date_release.split('T')[0],
          date_revision: prod.date_revision.split('T')[0]
        };
        this.productForm.patchValue(formatted);
        this.productForm.get('id')?.disable();
      }
    });
  }

  isInvalid(controlName: string): boolean {
    const control = this.productForm.get(controlName);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  updateRevisionDate(): void {
    const releaseDateVal = this.productForm.get('date_release')?.value;
    if (releaseDateVal) {
      const releaseDate = new Date(releaseDateVal);
      const revisionDate = new Date(releaseDate);
      revisionDate.setFullYear(releaseDate.getFullYear() + 1);
      
      this.productForm.get('date_revision')?.setValue(revisionDate.toISOString().split('T')[0]);
    }
  }

  onSubmit(): void {
    if (this.productForm.invalid) return;

    const product = this.productForm.getRawValue();
    const obs$ = this.isEdit() 
      ? this.productService.updateProduct(product.id, product)
      : this.productService.createProduct(product);

    obs$.subscribe({
      next: () => {
        this.toastService.success(this.isEdit() ? 'Producto actualizado correctamente' : 'Producto creado correctamente');
        this.router.navigate(['/products']);
      },
      error: (err) => {
        console.error(err);
        this.toastService.error('Error al guardar el producto');
      }
    });
  }

  onReset(): void {
    if (!this.isEdit()) {
      this.productForm.reset();
    } else {
      const currentId = this.productForm.get('id')?.value;
      this.productForm.reset();
      this.productForm.patchValue({ id: currentId });
      this.productForm.get('id')?.disable();
    }
  }

  // Validators
  private idValidator(control: AbstractControl): Observable<ValidationErrors | null> {
    if (this.isEdit()) return of(null);
    if (!control.value) return of(null);

    return this.productService.verifyProductId(control.value).pipe(
      map(exists => (exists ? { duplicatedId: true } : null)),
      catchError(() => of(null)),
      first()
    );
  }

  private dateReleaseValidator(control: AbstractControl): ValidationErrors | null {
    if (!control.value) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const selectedDate = new Date(control.value);
    selectedDate.setHours(0, 0, 0, 0);

    return selectedDate < today ? { pastDate: true } : null;
  }
}
