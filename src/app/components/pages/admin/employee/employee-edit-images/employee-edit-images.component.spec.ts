import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeeEditImagesComponent } from './employee-edit-images.component';

describe('EmployeeEditImagesComponent', () => {
  let component: EmployeeEditImagesComponent;
  let fixture: ComponentFixture<EmployeeEditImagesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmployeeEditImagesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EmployeeEditImagesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
