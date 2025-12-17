import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeeLinkEmailComponent } from './employee-link-email.component';

describe('EmployeeLinkEmailComponent', () => {
  let component: EmployeeLinkEmailComponent;
  let fixture: ComponentFixture<EmployeeLinkEmailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmployeeLinkEmailComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EmployeeLinkEmailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
