import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddWorkingTimeComponent } from './add-working-time.component';

describe('AddWorkingTimeComponent', () => {
  let component: AddWorkingTimeComponent;
  let fixture: ComponentFixture<AddWorkingTimeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddWorkingTimeComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddWorkingTimeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
