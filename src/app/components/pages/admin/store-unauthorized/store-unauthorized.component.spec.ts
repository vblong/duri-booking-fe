import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StoreUnauthorizedComponent } from './store-unauthorized.component';

describe('StoreUnauthorizedComponent', () => {
  let component: StoreUnauthorizedComponent;
  let fixture: ComponentFixture<StoreUnauthorizedComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StoreUnauthorizedComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StoreUnauthorizedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
