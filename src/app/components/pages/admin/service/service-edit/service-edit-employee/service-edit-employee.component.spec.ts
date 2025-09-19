import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServiceEditEmployeeComponent } from './service-edit-employee.component';

describe('ServiceEditEmployeeComponent', () => {
  let component: ServiceEditEmployeeComponent;
  let fixture: ComponentFixture<ServiceEditEmployeeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ServiceEditEmployeeComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ServiceEditEmployeeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
