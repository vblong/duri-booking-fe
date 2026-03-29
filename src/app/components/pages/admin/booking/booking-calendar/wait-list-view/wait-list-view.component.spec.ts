import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WaitListViewComponent } from './wait-list-view.component';

describe('WaitListViewComponent', () => {
  let component: WaitListViewComponent;
  let fixture: ComponentFixture<WaitListViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WaitListViewComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WaitListViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
