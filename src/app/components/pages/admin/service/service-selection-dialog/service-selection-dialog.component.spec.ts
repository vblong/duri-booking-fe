import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServiceSelectionDialogComponent } from './service-selection-dialog.component';

describe('ServiceSelectionDialogComponent', () => {
  let component: ServiceSelectionDialogComponent;
  let fixture: ComponentFixture<ServiceSelectionDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ServiceSelectionDialogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ServiceSelectionDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
