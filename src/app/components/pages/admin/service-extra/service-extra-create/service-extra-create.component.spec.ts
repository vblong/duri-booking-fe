import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServiceExtraCreateComponent } from './service-extra-create.component';

describe('ServiceExtraCreateComponent', () => {
  let component: ServiceExtraCreateComponent;
  let fixture: ComponentFixture<ServiceExtraCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ServiceExtraCreateComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ServiceExtraCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
