import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MetadataCreateEditComponent } from './metadata-create-edit.component';

describe('MetadataEditComponent', () => {
  let component: MetadataCreateEditComponent;
  let fixture: ComponentFixture<MetadataCreateEditComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MetadataCreateEditComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(MetadataCreateEditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
