import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RoleCreateEditDialogComponent } from './role-create-edit-dialog.component';

describe('RoleCreateEditDialogComponent', () => {
  let component: RoleCreateEditDialogComponent;
  let fixture: ComponentFixture<RoleCreateEditDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RoleCreateEditDialogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RoleCreateEditDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
