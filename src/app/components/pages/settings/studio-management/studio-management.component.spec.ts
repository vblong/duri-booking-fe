import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StudioManagementComponent } from './studio-management.component';

describe('StudioManagementComponent', () => {
  let component: StudioManagementComponent;
  let fixture: ComponentFixture<StudioManagementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StudioManagementComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StudioManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
