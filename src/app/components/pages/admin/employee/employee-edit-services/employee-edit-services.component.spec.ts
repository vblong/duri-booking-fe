import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeeEditServicesComponent } from './employee-edit-services.component';

describe('EmployeeEditServicesComponent', () => {
  let component: EmployeeEditServicesComponent;
  let fixture: ComponentFixture<EmployeeEditServicesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmployeeEditServicesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EmployeeEditServicesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
