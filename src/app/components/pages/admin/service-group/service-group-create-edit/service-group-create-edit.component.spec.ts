import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServiceGroupCreateEditComponent } from './service-group-create-edit.component';

describe('ServiceGroupCreateEditComponent', () => {
  let component: ServiceGroupCreateEditComponent;
  let fixture: ComponentFixture<ServiceGroupCreateEditComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ServiceGroupCreateEditComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ServiceGroupCreateEditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
