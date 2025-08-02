import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServiceGroupInfoComponent } from './service-group-info.component';

describe('ServiceGroupInfoComponent', () => {
  let component: ServiceGroupInfoComponent;
  let fixture: ComponentFixture<ServiceGroupInfoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ServiceGroupInfoComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ServiceGroupInfoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
