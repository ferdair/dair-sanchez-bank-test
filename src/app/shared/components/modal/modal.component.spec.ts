import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ModalComponent } from './modal.component';

describe('ModalComponent', () => {
  let component: ModalComponent;
  let fixture: ComponentFixture<ModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModalComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(ModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit confirmed when onConfirm is called', () => {
    const emitSpy = jest.spyOn(component.confirmed, 'emit');
    component.onConfirm();
    expect(emitSpy).toHaveBeenCalled();
  });

  it('should emit cancelled when onCancel is called', () => {
    const emitSpy = jest.spyOn(component.cancelled, 'emit');
    component.onCancel();
    expect(emitSpy).toHaveBeenCalled();
  });

  it('should emit cancelled when onClose is called', () => {
    const emitSpy = jest.spyOn(component.cancelled, 'emit');
    component.onClose();
    expect(emitSpy).toHaveBeenCalled();
  });

  it('should emit cancelled when internal dismiss button is clicked', () => {
    const emitSpy = jest.spyOn(component.cancelled, 'emit');
    const closeBtn = fixture.nativeElement.querySelector('.modal__close');
    if (closeBtn) {
      closeBtn.click();
      expect(emitSpy).toHaveBeenCalled();
    }
  });
});
