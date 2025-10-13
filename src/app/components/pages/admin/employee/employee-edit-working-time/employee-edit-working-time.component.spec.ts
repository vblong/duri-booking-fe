import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeeEditWorkingTimeComponent } from './employee-edit-working-time.component';

describe('EmployeeEditWorkingTimeComponent', () => {
  let component: EmployeeEditWorkingTimeComponent;
  let fixture: ComponentFixture<EmployeeEditWorkingTimeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmployeeEditWorkingTimeComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EmployeeEditWorkingTimeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
