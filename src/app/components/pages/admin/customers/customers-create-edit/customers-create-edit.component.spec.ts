import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomersCreateEditComponent } from './customers-create-edit.component';

describe('CustomersCreateEditComponent', () => {
  let component: CustomersCreateEditComponent;
  let fixture: ComponentFixture<CustomersCreateEditComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CustomersCreateEditComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomersCreateEditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
