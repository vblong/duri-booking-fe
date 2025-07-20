import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServiceSelectionServiceExtraComponent } from './service-selection-service-extra.component';

describe('ServiceSelectionServiceExtraComponent', () => {
  let component: ServiceSelectionServiceExtraComponent;
  let fixture: ComponentFixture<ServiceSelectionServiceExtraComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ServiceSelectionServiceExtraComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ServiceSelectionServiceExtraComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
