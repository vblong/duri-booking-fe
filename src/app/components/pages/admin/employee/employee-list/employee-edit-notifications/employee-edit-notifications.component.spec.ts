import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeeEditNotificationsComponent } from './employee-edit-notifications.component';

describe('EmployeeEditNotificationsComponent', () => {
  let component: EmployeeEditNotificationsComponent;
  let fixture: ComponentFixture<EmployeeEditNotificationsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmployeeEditNotificationsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EmployeeEditNotificationsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
