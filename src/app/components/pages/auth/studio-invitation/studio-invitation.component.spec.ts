import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StudioInvitationComponent } from './studio-invitation.component';

describe('StudioInvitationComponent', () => {
  let component: StudioInvitationComponent;
  let fixture: ComponentFixture<StudioInvitationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StudioInvitationComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StudioInvitationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
