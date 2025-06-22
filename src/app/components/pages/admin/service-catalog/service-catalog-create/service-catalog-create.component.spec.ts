import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServiceCatalogCreateComponent } from './service-catalog-create.component';

describe('ServiceCatalogCreateComponent', () => {
  let component: ServiceCatalogCreateComponent;
  let fixture: ComponentFixture<ServiceCatalogCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ServiceCatalogCreateComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ServiceCatalogCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
