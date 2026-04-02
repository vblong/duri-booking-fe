import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PolicyEditorComponent } from './policy-editor.component';

describe('PolicyEditorComponent', () => {
  let component: PolicyEditorComponent;
  let fixture: ComponentFixture<PolicyEditorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PolicyEditorComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PolicyEditorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
