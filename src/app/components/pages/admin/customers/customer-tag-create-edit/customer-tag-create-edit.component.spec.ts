import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerTagCreateEditComponent } from './customer-tag-create-edit.component';

describe('CustomerTagCreateEditComponent', () => {
  let component: CustomerTagCreateEditComponent;
  let fixture: ComponentFixture<CustomerTagCreateEditComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CustomerTagCreateEditComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomerTagCreateEditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
