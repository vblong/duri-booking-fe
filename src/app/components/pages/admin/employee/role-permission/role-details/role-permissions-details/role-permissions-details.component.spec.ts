import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RolePermissionsDetailsComponent } from './role-permissions-details.component';

describe('RolePermissionsDetailsComponent', () => {
  let component: RolePermissionsDetailsComponent;
  let fixture: ComponentFixture<RolePermissionsDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RolePermissionsDetailsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RolePermissionsDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
