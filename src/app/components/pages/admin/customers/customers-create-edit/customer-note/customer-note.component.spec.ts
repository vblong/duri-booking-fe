import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerNoteComponent } from './customer-note.component';

describe('CustomerNoteComponent', () => {
  let component: CustomerNoteComponent;
  let fixture: ComponentFixture<CustomerNoteComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CustomerNoteComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomerNoteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
