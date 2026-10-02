import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeeEditRoleComponent } from './employee-edit-role.component';

describe('EmployeeEditRoleComponent', () => {
  let component: EmployeeEditRoleComponent;
  let fixture: ComponentFixture<EmployeeEditRoleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmployeeEditRoleComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EmployeeEditRoleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
