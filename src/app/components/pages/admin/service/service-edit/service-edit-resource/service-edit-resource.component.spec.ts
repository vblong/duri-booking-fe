import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServiceEditResourceComponent } from './service-edit-resource.component';

describe('ServiceEditResourceComponent', () => {
  let component: ServiceEditResourceComponent;
  let fixture: ComponentFixture<ServiceEditResourceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ServiceEditResourceComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ServiceEditResourceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
