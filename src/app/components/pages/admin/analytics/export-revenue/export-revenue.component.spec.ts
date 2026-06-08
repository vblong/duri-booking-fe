import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExportRevenueComponent } from './export-revenue.component';

describe('ExportRevenueComponent', () => {
  let component: ExportRevenueComponent;
  let fixture: ComponentFixture<ExportRevenueComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExportRevenueComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ExportRevenueComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
