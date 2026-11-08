import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';

import { StoreUnauthorizedComponent } from './store-unauthorized.component';

describe('StoreUnauthorizedComponent', () => {
  let component: StoreUnauthorizedComponent;
  let fixture: ComponentFixture<StoreUnauthorizedComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        StoreUnauthorizedComponent,
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              Administration: {
                Store: {
                  Unauthorized: {
                    Title: 'Access denied',
                    Message:
                      "You don't have permission to view this page. Please contact your store owner or manager to request access.",
                  },
                },
              },
            },
          },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(StoreUnauthorizedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show the translated title and message', () => {
    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('h2')?.textContent).toContain('Access denied');
    expect(element.querySelector('p')?.textContent).toContain(
      'contact your store owner or manager',
    );
  });
});
