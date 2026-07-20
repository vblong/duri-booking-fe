import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClientStoreTeamOverviewComponent } from './client-store-team-overview.component';

describe('ClientStoreTeamOverviewComponent', () => {
  let component: ClientStoreTeamOverviewComponent;
  let fixture: ComponentFixture<ClientStoreTeamOverviewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ClientStoreTeamOverviewComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ClientStoreTeamOverviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
