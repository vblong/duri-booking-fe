import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServiceExtraEditEmployeeComponent } from './service-extra-edit-employee.component';

describe('ServiceExtraEditEmployeeComponent', () => {
  let component: ServiceExtraEditEmployeeComponent;
  let fixture: ComponentFixture<ServiceExtraEditEmployeeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ServiceExtraEditEmployeeComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ServiceExtraEditEmployeeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
