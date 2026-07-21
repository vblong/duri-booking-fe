import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClientStoreGaleryComponent } from './client-store-galery.component';

describe('ClientStoreGaleryComponent', () => {
  let component: ClientStoreGaleryComponent;
  let fixture: ComponentFixture<ClientStoreGaleryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ClientStoreGaleryComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ClientStoreGaleryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
