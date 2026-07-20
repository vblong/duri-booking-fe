import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClientStoreOverviewComponent } from './client-store-overview.component';

describe('ClientStoreOverviewComponent', () => {
  let component: ClientStoreOverviewComponent;
  let fixture: ComponentFixture<ClientStoreOverviewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ClientStoreOverviewComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ClientStoreOverviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
