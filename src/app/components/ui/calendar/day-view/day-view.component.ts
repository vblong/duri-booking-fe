import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  ElementRef,
  EventEmitter,
  inject,
  Input,
  OnInit,
  Output,
  QueryList,
  Renderer2,
  ViewChild,
  ViewChildren,
  ViewEncapsulation,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { ALL_LANGUAGES } from '../../../../../../transloco.config';
import { DeviceService } from '../../../../services/device.service';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

export interface GroupEvents {
  groupId: string;
  header: string;
  events: Event[];
}

export interface Tick {
  label: string;
  value: any;
  from: number;
  to: number;
}

export interface Event {
  id: string;
  name?: string;
  start: number;
  end: number;
  borderColor: string;
  backgroundColor: string;
  fontColor: string;
  title?: string;
  people?: string;
  timeStr?: string;
  width?: number;
  height?: number;
  left?: number;
  zIndex: number;
  clickable?: boolean;
  tags?: string[];
  serviceColors?: { color: string; label: string }[];
}

const MAX_SERVICE_DOTS = 3;
@Component({
  selector: 'app-day-view',
  imports: [MatIconModule, TranslocoPipe, MatButtonModule],
  templateUrl: './day-view.component.html',
  styleUrl: './day-view.component.scss',
  encapsulation: ViewEncapsulation.None,
})
export class DayViewComponent implements OnInit, AfterViewInit {
  private readonly renderer = inject(Renderer2);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly transloco = inject(TranslocoService);
  private readonly deviceService = inject(DeviceService);
  private readonly df = inject(DestroyRef);

  @ViewChild('events', { static: true }) eventsElement!: ElementRef;
  @ViewChild('containerRef', { static: true }) containerElement!: ElementRef;
  @ViewChildren('block') blockElements!: QueryList<ElementRef>;

  @Input() showCurrentTimeLine: boolean = true;
  @Input() groupEvents: GroupEvents[] = [];
  @Input() START_HOUR = 9;
  @Input() END_HOUR = 21;
  private _currentDate!: Date;
  @Input() set currentDate(input: Date) {
    const today = new Date();
    const d1 = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const d2 = new Date(input.getFullYear(), input.getMonth(), input.getDate());

    const diffTime = d2.getTime() - d1.getTime(); // difference in milliseconds
    const diffDays = diffTime / (1000 * 60 * 60 * 24); // convert to days

    this.shift = diffDays;
    this._currentDate = input;
  }
  get currentDate(): Date {
    return this._currentDate;
  }

  @Output() eventClicked: EventEmitter<string> = new EventEmitter();
  @Output() timeClicked: EventEmitter<{
    groupId: string;
    time: number;
    timeLabel: string;
  }> = new EventEmitter();
  @Output() dayShifted: EventEmitter<number> = new EventEmitter();
  @Output() dayResetted: EventEmitter<void> = new EventEmitter();

  mobile: boolean = false;
  shift = 0;
  ticks: Tick[] = [];
  startMinutes = 0;
  endMinutes = (this.END_HOUR - this.START_HOUR) * 60;
  dividerElements: HTMLElement[] = [];
  eventElements: HTMLElement[] = [];
  currentTimeElements: HTMLElement[] = [];

  calendarContainerHeight = '90vh';
  blockWrapperHeight = '75vh';
  blockWrapperScrollEnabled: boolean = false;
  isDragging = false;
  startX = 0;
  scrollLeft = 0;
  moved = false;
  employeeDivWidth: string = `100%`;

  get dateStr(): string {
    if (!this.currentDate) return '';
    const y = this.currentDate.getFullYear();
    const m = this.currentDate.getMonth() + 1;
    const d = this.currentDate.getDate();
    const lang = this.transloco.getActiveLang();
    const locale = ALL_LANGUAGES.find((e) => e.key === lang);
    const weekdate = this.currentDate.toLocaleDateString(
      locale?.locale ?? 'de-DE',
      {
        weekday: 'short',
      },
    );
    return `${weekdate} ${d.toString().padStart(2, '0')}.${m
      .toString()
      .padStart(2, '0')}.${y.toString().padStart(2, '0')}`;
  }

  ngOnInit(): void {
    this.deviceService.isMobile$
      .pipe(takeUntilDestroyed(this.df))
      .subscribe((value: boolean) => (this.mobile = value));
    this.preprocess();
  }

  public setGroupEvent(ge: GroupEvents[]) {
    this.groupEvents = ge;
    this.employeeDivWidth = `${(1 / ge.length) * 100}%`;
    if (this.mobile) {
      this.blockWrapperScrollEnabled = this.groupEvents.length > 5;
    } else {
      this.blockWrapperScrollEnabled = this.groupEvents.length > 10;
    }
    this.loadCalendarSettings();
    this.preprocess();
    this.processEvents();
  }

  preprocess() {
    this.ticks = this.preprocessTicks();
    this.groupEvents = this.groupEvents.map((e) => ({
      ...e,
      events: this.preprocessEvents(e.events),
      ticks: this.preprocessTicks(),
    }));
    if (this.showCurrentTimeLine) {
      this.cdr.detectChanges();
      for (const e of this.currentTimeElements) e.remove();
      this.currentTimeElements = [];
      this.preprocessCurrentTimeLine();
    }
  }

  preprocessDivider(index: number) {
    for (const e of this.blockElements) {
      let node = document.createElement('div');
      node.className = 'divider';
      node.style.position = 'absolute';
      node.style.width = `1px`;
      node.style.height = `100%`;
      node.style.top = `0%`;
      node.style.left = `${((index + 1) / this.groupEvents.length) * 100}%`;
      node.style.borderLeftColor = 'black';
      e.nativeElement.appendChild(node);
      this.dividerElements.push(node);
    }
  }

  preprocessTicks() {
    const ticks: Tick[] = [];
    for (let s = this.START_HOUR - 1; s <= this.END_HOUR; s++) {
      const from = (s + 1) * 60;
      const to = (s + 2) * 60;
      if (s < this.START_HOUR) ticks.push({ label: '', value: s, from, to });
      else
        ticks.push({
          label: `${s.toString().padStart(2, '0')}:00`,
          value: s,
          from,
          to,
        });
    }
    return ticks;
  }

  preprocessEvents(eventList: Event[]) {
    // Determine column
    const sorted = [...eventList].sort((a, b) => a.start - b.start);
    const active: Event[] = [];
    for (const event of sorted) {
      if (!event.clickable) {
        event.zIndex = -1;
        continue;
      }

      for (let i = active.length - 1; i >= 0; i--) {
        if (active[i].end <= event.start) active.splice(i, 1);
      }

      const usedColumns = new Set(
        active.filter((e) => e.clickable).map((e) => e.zIndex),
      );
      let col = 0;
      while (usedColumns.has(col)) col++;
      event.zIndex = col;
      active.push(event);
    }
    return sorted;
  }

  private preprocessCurrentTimeLine() {
    const now = new Date();
    if (this.currentDate.getDate() !== now.getDate()) return;
    const hours = now.getHours() + 1;
    const min = now.getMinutes();
    const startMinutes = hours * 60 + min;
    const calendarMaxMinutes = (this.END_HOUR + 1) * 60 + 60;
    if (startMinutes >= calendarMaxMinutes) return; // out of bound

    // get the block
    const foundBlock = this.getEventBlockElement(startMinutes);
    if (!foundBlock) return;
    const blockElement = foundBlock.blockElement;
    const tick = foundBlock.tick;

    let node = document.createElement('div');
    node.className = 'current-time-line';
    const groupWidth = 1 / this.groupEvents.length;

    // Calculate top
    const relativeTop = (startMinutes - tick.from) / (tick.to - tick.from);
    node.style.top = `${relativeTop * 100}%`;

    // Calculate left
    const groupPosition = 0 / this.groupEvents.length;
    const colWidth = groupWidth * this.groupEvents.length;
    const relativeLeft = (groupPosition + 0 * colWidth) * 100;
    node.style.left = `${relativeLeft}%`;

    // Calculate width
    let relativeWidth = groupWidth * this.groupEvents.length;
    relativeWidth *= 100;
    node.style.width = `${relativeWidth}%`;

    // Get saved color
    const backgroundColor = localStorage.getItem('currentTimeColor');
    if (backgroundColor) node.style.backgroundColor = backgroundColor;

    blockElement.nativeElement.appendChild(node);
    this.currentTimeElements.push(node);
  }

  createEventElements(eventList: Event[], employeeIndex: number) {
    let maxColumn = 0;
    for (const e of eventList)
      maxColumn = Math.max(maxColumn, Math.max(e.zIndex, 0));
    for (const e of eventList) {
      const result = this.getEventBlockElement(e.start);
      if (result) {
        this.createEventElement(
          result.blockElement,
          e,
          result.tick,
          maxColumn,
          employeeIndex,
        );
      }
    }
  }

  getEventBlockElement(startMinutes: number) {
    for (const t of this.ticks) {
      if (startMinutes >= t.from && startMinutes <= t.to) {
        const blockId = `block-${t.value}`;
        for (const e of this.blockElements) {
          if (blockId === e.nativeElement.id) {
            return { blockElement: e, tick: t };
          }
        }
      }
    }
    return null;
  }

  private createEventElement(
    block: ElementRef<any>,
    event: Event,
    tick: any,
    maxColumn: number,
    employeeIndex: number,
  ) {
    const rect = block.nativeElement.getBoundingClientRect();
    let node = document.createElement('div');
    node.className = 'event';
    node.innerHTML = `<span class='title'>${event.name}</span>`;
    if (event.timeStr) {
      node.innerHTML += `<div class="event-info"><span class='material-icons'>access_time</span><span>${event.timeStr}</span></div>`;
    }
    if (event.people) {
      node.innerHTML += `<div class="event-info"><span class='material-icons'>person</span><span>${event.people}</span></div>`;
    }
    if (event.tags) {
      const tagElements = event.tags
        .map((val: string) => `<div class='event-tag'>${val}</div>`)
        .join('');
      node.innerHTML += `
      <div class="event-info tag">
      ${tagElements}
      </div>`;
    }
    this.appendServiceDots(node, event);
    const groupWidth = 1 / this.groupEvents.length;

    // Calculate top
    const relativeTop = (event.start - tick.from) / (tick.to - tick.from);
    node.style.top = `${relativeTop * 100}%`;

    // Calculate left
    const groupPosition = employeeIndex / this.groupEvents.length;
    const colWidth = groupWidth / (maxColumn + 1);
    const relativeLeft =
      (groupPosition + Math.max(0, event.zIndex) * colWidth) * 100;
    node.style.left = `${relativeLeft}%`;

    // Calculate width
    const ownColumn = 1 / (maxColumn + 1);
    let relativeWidth = groupWidth;
    if (maxColumn + 1 > 1 && Math.max(event.zIndex, 0))
      relativeWidth = relativeWidth * ownColumn;
    relativeWidth *= 100;
    node.style.width = `calc(${relativeWidth}% - 10px)`;

    // Calculate height
    const eventDuration = event.end - event.start;
    const relativeHeight = (eventDuration / 60) * rect.height;
    node.style.height = `${relativeHeight}px`;

    // Customized CSS to position each event
    node.style.zIndex = `${(event.zIndex ?? 0) + 1}`;
    node.style.color = event.fontColor;
    node.style.backgroundColor = event.backgroundColor;
    if (event.zIndex > -1) node.style.borderLeftColor = event.borderColor;
    node.classList.add('zoom');
    block.nativeElement.appendChild(node);
    this.eventElements.push(node);
    requestAnimationFrame(() => {
      node.classList.add('show-zoom');
    });
    if (event.clickable)
      this.renderer.listen(node, 'click', (clickEvent) => {
        clickEvent.stopPropagation();
        this.eventClicked.emit(event.id);
      });
  }

  private appendServiceDots(node: HTMLElement, event: Event) {
    const colors = event.serviceColors ?? [];
    if (!colors.length) return;
    const shown = colors.slice(0, MAX_SERVICE_DOTS);
    const extra = colors.length - shown.length;

    const container = document.createElement('div');
    container.className = 'service-dots';
    container.setAttribute('role', 'img');
    container.setAttribute(
      'aria-label',
      colors.map((c) => c.label).join(', '),
    );
    for (const c of shown) {
      const dot = document.createElement('span');
      dot.className = 'service-dot';
      dot.style.backgroundColor = c.color;
      dot.title = c.label;
      container.appendChild(dot);
    }
    if (extra > 0) {
      const more = document.createElement('span');
      more.className = 'service-dots-more';
      more.textContent = `+${extra}`;
      more.title = colors
        .slice(MAX_SERVICE_DOTS)
        .map((c) => c.label)
        .join(', ');
      container.appendChild(more);
    }
    node.classList.add('has-service-dots');
    node.style.setProperty(
      '--service-dots-count',
      `${shown.length + (extra > 0 ? 1 : 0)}`,
    );
    node.appendChild(container);
  }

  ngAfterViewInit(): void {
    this.processEvents();
  }

  private processEvents() {
    requestAnimationFrame(() => {
      // delete old dividers
      for (const d of this.dividerElements) d.remove();
      this.dividerElements = [];
      for (const e of this.eventElements) e.remove();
      this.eventElements = [];
      for (const [index, ee] of this.groupEvents.entries()) {
        this.preprocessDivider(index);
        this.createEventElements(ee.events, index);
      }
    });
  }

  public onBlockClicked(event: MouseEvent, time: number, timeLabel: string) {
    if (this.moved) return;

    const nGroups = this.groupEvents.length;
    const el = event.currentTarget as HTMLElement;
    const rect = el.getBoundingClientRect();
    const x = event.clientX - rect.left; // x coordinate inside element
    const blockWidth = rect.width / nGroups;
    const index = Math.min(Math.floor(x / blockWidth), nGroups);
    this.timeClicked.emit({
      groupId: this.groupEvents[index].groupId,
      time: time,
      timeLabel: timeLabel,
    });
  }

  public onShiftDay(by: number) {
    this.shift += by;
    this.dayShifted.emit(by);
  }

  private loadCalendarSettings() {
    const calendarHeight = localStorage.getItem('calendarContainerHeight');
    if (calendarHeight) {
      this.calendarContainerHeight = `${calendarHeight}vh`;
      this.blockWrapperHeight = `${Number.parseInt(calendarHeight) - 5}vh`;
    }
  }

  onMouseDown(event: MouseEvent) {
    const target = event.currentTarget as HTMLElement;

    this.isDragging = true;
    this.moved = false;

    this.startX = event.pageX - target.offsetLeft;
    this.scrollLeft = target.scrollLeft;
  }

  onMouseMove(event: MouseEvent) {
    if (!this.isDragging) return;

    const target = event.currentTarget as HTMLElement;

    event.preventDefault();

    const x = event.pageX - target.offsetLeft;
    const walk = x - this.startX;

    // detect real drag
    if (Math.abs(walk) > 5) {
      this.moved = true;
    }

    target.scrollLeft = this.scrollLeft - walk;
  }

  onMouseUp() {
    this.isDragging = false;
  }
}
