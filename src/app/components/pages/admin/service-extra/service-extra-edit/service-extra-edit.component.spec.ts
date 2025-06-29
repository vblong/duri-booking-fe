import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServiceExtraEditComponent } from './service-extra-edit.component';

describe('ServiceExtraEditComponent', () => {
  let component: ServiceExtraEditComponent;
  let fixture: ComponentFixture<ServiceExtraEditComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ServiceExtraEditComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ServiceExtraEditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
