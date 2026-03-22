import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServiceInfoDialogComponent } from './service-info-dialog.component';

describe('ServiceInfoDialogComponent', () => {
  let component: ServiceInfoDialogComponent;
  let fixture: ComponentFixture<ServiceInfoDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ServiceInfoDialogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ServiceInfoDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
