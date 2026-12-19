import {
  AfterViewInit,
  Component,
  DestroyRef,
  ElementRef,
  HostListener,
  QueryList,
  ViewChildren,
  inject,
  input,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslocoPipe } from '@jsverse/transloco';
import { Studio } from '../../../../../models/studio.model';
import { ImageUrlPipe } from '../../../../../pipes/image-url.pipe';
import { UserRelationship } from '../../../../../services/studio-employee.service';

const MAX_DESCRIPTION_LINES = 3;

@Component({
  selector: 'app-client-store-team-overview',
  imports: [ImageUrlPipe, TranslocoPipe],
  templateUrl: './client-store-team-overview.component.html',
  styleUrl: './client-store-team-overview.component.scss',
})
export class ClientStoreTeamOverviewComponent implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);

  studio = input.required<Studio>();
  employees = input.required<UserRelationship[]>();

  @ViewChildren('description')
  private descriptionElements!: QueryList<ElementRef<HTMLElement>>;

  protected readonly expandedEmployeeIds = signal<ReadonlySet<string>>(
    new Set(),
  );
  protected readonly truncatedEmployeeIds = signal<ReadonlySet<string>>(
    new Set(),
  );

  public ngAfterViewInit(): void {
    this.measureDescriptions();
    this.descriptionElements.changes
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.measureDescriptions());
  }

  @HostListener('window:resize')
  protected onWindowResize(): void {
    this.measureDescriptions();
  }

  protected toggleDescription(employeeId: string): void {
    this.expandedEmployeeIds.update((current) => {
      const next = new Set(current);
      if (next.has(employeeId)) next.delete(employeeId);
      else next.add(employeeId);
      return next;
    });
  }

  protected getInitials(employee: UserRelationship): string {
    const name = (
      employee.relationShip.alias || employee.name
    )?.trim();

    if (!name) return '?';

    return name
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join('');
  }

  private measureDescriptions(): void {
    const truncated = new Set<string>();
    for (const elementRef of this.descriptionElements) {
      const element = elementRef.nativeElement;
      const employeeId = element.dataset['employeeId'];
      if (!employeeId) continue;

      const style = getComputedStyle(element);
      const lineHeight =
        Number.parseFloat(style.lineHeight) ||
        Number.parseFloat(style.fontSize) * 1.5;
      if (!lineHeight) continue;

      const collapsedHeight = lineHeight * MAX_DESCRIPTION_LINES;
      if (element.scrollHeight > collapsedHeight + 1) {
        truncated.add(employeeId);
      }
    }

    this.truncatedEmployeeIds.set(truncated);
    this.expandedEmployeeIds.update((expanded) => {
      const next = new Set(
        [...expanded].filter((employeeId) => truncated.has(employeeId)),
      );
      return next.size === expanded.size ? expanded : next;
    });
  }
}
