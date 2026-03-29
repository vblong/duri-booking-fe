import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JoinWaitListComponent } from './join-wait-list.component';

describe('JoinWaitListComponent', () => {
  let component: JoinWaitListComponent;
  let fixture: ComponentFixture<JoinWaitListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [JoinWaitListComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(JoinWaitListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
