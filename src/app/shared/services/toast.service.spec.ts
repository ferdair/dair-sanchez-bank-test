import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ToastService } from './toast.service';

describe('ToastService', () => {
  let service: ToastService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ToastService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should add a toast and remove it after duration', fakeAsync(() => {
    service.show('Test message', 'success', 3000);
    
    expect(service.toasts().length).toBe(1);
    expect(service.toasts()[0].message).toBe('Test message');
    expect(service.toasts()[0].type).toBe('success');

    tick(3000);
    expect(service.toasts().length).toBe(0);
  }));

  it('should not auto-remove if duration is 0', fakeAsync(() => {
    service.show('Permanent', 'info', 0);
    
    expect(service.toasts().length).toBe(1);
    tick(10000);
    expect(service.toasts().length).toBe(1);
  }));

  it('should support success wrapper', () => {
    service.success('Success message');
    expect(service.toasts()[0].type).toBe('success');
    expect(service.toasts()[0].message).toBe('Success message');
  });

  it('should support error wrapper', () => {
    service.error('Error message');
    expect(service.toasts()[0].type).toBe('error');
    expect(service.toasts()[0].message).toBe('Error message');
  });

  it('should remove toast by id', () => {
    service.show('T1');
    const id = service.toasts()[0].id;
    service.remove(id);
    expect(service.toasts().length).toBe(0);
  });
});
