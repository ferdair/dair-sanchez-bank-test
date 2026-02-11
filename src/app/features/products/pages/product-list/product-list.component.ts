import { 
  Component, 
  OnInit, 
  signal, 
  computed, 
  inject, 
  ChangeDetectionStrategy, 
  ChangeDetectorRef,
  HostListener 
} from '@angular/core';
import { CommonModule, NgOptimizedImage } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../../../core/services/product.service';
import { Product } from '../../../../core/models/product.model';
import { SkeletonComponent } from '../../../../shared/components/skeleton/skeleton.component';
import { RouterLink, Router } from '@angular/router';
import { ModalComponent } from '../../../../shared/components/modal/modal.component';
import { ToastService } from '../../../../shared/services/toast.service';
import { forkJoin, timer } from 'rxjs';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, FormsModule, SkeletonComponent, RouterLink, ModalComponent, NgOptimizedImage],
  templateUrl: './product-list.component.html',
  styleUrl: './product-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductListComponent implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly toastService = inject(ToastService);

  // State
  products = signal<Product[]>([]);
  loading = signal<boolean>(true);
  searchQuery = signal<string>('');
  pageSize = signal<number>(5);
  currentPage = signal<number>(1);
  activeMenuId = signal<string|null>(null);
  failedLogos = signal<Set<string>>(new Set());

  // Delete modal state
  showDeleteModal = signal(false);
  productToDelete = signal<Product | null>(null);

  // Computed
  filteredProducts = computed(() => {
    const query = this.searchQuery().toLowerCase();
    return this.products().filter(p => 
      p.name.toLowerCase().includes(query) || 
      p.description.toLowerCase().includes(query)
    );
  });

  totalPages = computed(() => {
    const total = this.filteredProducts().length;
    return Math.ceil(total / this.pageSize()) || 1;
  });

  pages = computed(() => {
    const length = this.totalPages();
    return Array.from({ length }, (_, i) => i + 1);
  });

  pagedProducts = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize();
    return this.filteredProducts().slice(start, start + this.pageSize());
  });

  @HostListener('window:click')
  onWindowClick(): void {
    this.activeMenuId.set(null);
  }

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.loading.set(true);
    // Combine API call with a 1-second timer for a smoother UX
    forkJoin([
      this.productService.getProducts(),
      timer(1000)
    ]).subscribe({
      next: ([data]) => {
        this.products.set(data);
        this.loading.set(false);
        this.cdr.markForCheck();
      },
      error: () => {
        this.loading.set(false);
        this.cdr.markForCheck();
      }
    });
  }

  onSearchChange(val: string): void {
    this.searchQuery.set(val);
    this.currentPage.set(1);
  }

  onPageSizeChange(size: any): void {
    this.pageSize.set(Number(size));
    this.currentPage.set(1);
  }

  goToPage(page: number): void {
    this.currentPage.set(page);
  }

  nextPage(): void {
    if (this.currentPage() < this.totalPages()) {
      this.currentPage.update(p => p + 1);
    }
  }

  prevPage(): void {
    if (this.currentPage() > 1) {
      this.currentPage.update(p => p - 1);
    }
  }

  toggleMenu(id: string, event: Event): void {
    event.stopPropagation();
    this.activeMenuId.set(this.activeMenuId() === id ? null : id);
  }

  openDeleteModal(product: Product): void {
    this.productToDelete.set(product);
    this.showDeleteModal.set(true);
    this.activeMenuId.set(null);
  }

  closeDeleteModal(): void {
    this.showDeleteModal.set(false);
    this.productToDelete.set(null);
  }

  confirmDelete(): void {
    const prod = this.productToDelete();
    if (prod) {
      this.productService.deleteProduct(prod.id).subscribe({
        next: () => {
          this.toastService.success('Producto eliminado correctamente');
          this.loadProducts();
          this.closeDeleteModal();
        }
      });
    }
  }

  isExternalImage(src: string | null | undefined): boolean {
    if (!src) return false;
    return src.startsWith('http://') || src.startsWith('https://');
  }

  handleImageError(id: string): void {
    this.failedLogos.update(set => {
      const newSet = new Set(set);
      newSet.add(id);
      return newSet;
    });
  }
}
