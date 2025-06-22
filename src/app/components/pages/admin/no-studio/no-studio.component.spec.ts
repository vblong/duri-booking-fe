import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NoStudioComponent } from './no-studio.component';

describe('NoStudioComponent', () => {
  let component: NoStudioComponent;
  let fixture: ComponentFixture<NoStudioComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NoStudioComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NoStudioComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
