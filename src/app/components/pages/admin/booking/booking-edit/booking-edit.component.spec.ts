import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { StudioPermission } from '../../../../../guards/studio-role-permission.list';
import { BookingTypeService } from '../../../../../services/booking-type.service';
import { BookingService } from '../../../../../services/booking.service';
import { ClientBookingService } from '../../../../../services/client-booking.service';
import { CustomerTagStore } from '../../../../../services/customer-tag.stores';
import { NotificationService } from '../../../../../services/notification.service';
import { StudioEmployeeStore } from '../../../../../services/studio-employee.store';
import { StudioRolePermissionService } from '../../../../../services/studio-role-permission.service';
import { StudioStore } from '../../../../../services/studio.store';
import { BookingEditComponent } from './booking-edit.component';

describe('BookingEditComponent', () => {
  let fixture: ComponentFixture<BookingEditComponent>;
  let canReadContact: boolean;

  beforeEach(async () => {
    canReadContact = true;
    await TestBed.configureTestingModule({
      imports: [
        BookingEditComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        { provide: MAT_DIALOG_DATA, useValue: {} },
        { provide: MatDialogRef, useValue: {} },
        { provide: MatDialog, useValue: {} },
        { provide: BookingService, useValue: {} },
        { provide: ClientBookingService, useValue: {} },
        { provide: BookingTypeService, useValue: {} },
        { provide: NotificationService, useValue: {} },
        { provide: StudioEmployeeStore, useValue: { employees: signal([]) } },
        { provide: CustomerTagStore, useValue: { items: signal([]) } },
        { provide: StudioStore, useValue: { getActive: signal(null) } },
        {
          provide: StudioRolePermissionService,
          useValue: {
            hasPermission: (permission: string) =>
              Promise.resolve(
                permission === StudioPermission.CUSTOMER_CONTACT_READ && canReadContact,
              ),
          },
        },
      ],
    }).compileComponents();
  });

  async function render(phone: string | null | undefined, email: string | null | undefined) {
    fixture = TestBed.createComponent(BookingEditComponent);
    fixture.componentInstance.booking = {
      customerPhone: phone,
      customerEmail: email,
      bookingTime: '2026-01-01T10:00:00Z',
      bookingEndTime: '2026-01-01T11:00:00Z',
      serviceCatalogs: [],
    };
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  it('renders links to call and email the customer', async () => {
    await render('+49123456789', 'customer@example.com');

    const phone = fixture.nativeElement.querySelector('a[href^="tel:"]');
    const email = fixture.nativeElement.querySelector('a[href^="mailto:"]');
    expect(phone?.getAttribute('href')).toBe('tel:+49123456789');
    expect(email?.getAttribute('href')).toBe('mailto:customer@example.com');
    expect(phone?.getAttribute('aria-label')).toBeTruthy();
    expect(email?.getAttribute('aria-label')).toBeTruthy();
  });

  it('vertically aligns each contact link with its text', async () => {
    await render('+49123456789', 'customer@example.com');

    const links: NodeListOf<HTMLAnchorElement> =
      fixture.nativeElement.querySelectorAll('.contact-info a');
    expect(links.length).toBe(2);
    for (const link of links) {
      const text = Array.from(link.parentElement!.childNodes).find(
        (node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim(),
      );
      expect(text).toBeDefined();
      const range = document.createRange();
      range.selectNode(text!);
      const textBounds = range.getBoundingClientRect();
      const linkBounds = link.getBoundingClientRect();
      const textCenter = textBounds.top + textBounds.height / 2;
      const linkCenter = linkBounds.top + linkBounds.height / 2;
      expect(Math.abs(textCenter - linkCenter)).toBeLessThan(3);
    }
  });

  it('only renders links for contact values that exist', async () => {
    for (const missing of [null, undefined, '']) {
      await render(missing, 'customer@example.com');
      expect(fixture.nativeElement.querySelector('a[href^="tel:"]')).toBeNull();
      expect(fixture.nativeElement.querySelector('a[href^="mailto:"]')).not.toBeNull();
      fixture.destroy();

      await render('+49123456789', missing);
      expect(fixture.nativeElement.querySelector('a[href^="tel:"]')).not.toBeNull();
      expect(fixture.nativeElement.querySelector('a[href^="mailto:"]')).toBeNull();
      fixture.destroy();
    }
  });

  it('does not expose contact links without permission', async () => {
    canReadContact = false;
    await render('+49123456789', 'customer@example.com');
    expect(fixture.nativeElement.querySelector('a[href^="tel:"]')).toBeNull();
    expect(fixture.nativeElement.querySelector('a[href^="mailto:"]')).toBeNull();
  });
});
