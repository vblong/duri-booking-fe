import {
  AfterViewInit,
  Component,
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
import { AppModule } from '../../../../app.module';
import { WEEKDATES_LOWERCASE } from '../../../../constants';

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
  color: string;
  title?: string;
  people?: string;
  timeStr?: string;
  width?: number;
  height?: number;
  left?: number;
  zIndex: number;
}
@Component({
  selector: 'app-day-view',
  imports: [AppModule],
  templateUrl: './day-view.component.html',
  styleUrl: './day-view.component.scss',
  encapsulation: ViewEncapsulation.None,
})
export class DayViewComponent implements OnInit, AfterViewInit {
  private readonly renderer = inject(Renderer2);

  @ViewChild('events', { static: true }) eventsElement!: ElementRef;
  @ViewChild('containerRef', { static: true }) containerElement!: ElementRef;
  @ViewChildren('block') blockElements!: QueryList<ElementRef>;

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

  shift = 0;
  ticks: Tick[] = [];
  startMinutes = 0;
  endMinutes = (this.END_HOUR - this.START_HOUR) * 60;
  dividerElements: HTMLElement[] = [];
  eventElements: HTMLElement[] = [];

  get dateStr(): string {
    if (!this.currentDate) return '';
    const y = this.currentDate.getFullYear();
    const m = this.currentDate.getMonth() + 1;
    const d = this.currentDate.getDate();
    const weekdate = this.currentDate.toLocaleDateString('de-DE', {
      weekday: 'short',
    });
    return `${weekdate} ${d.toString().padStart(2, '0')}.${m
      .toString()
      .padStart(2, '0')}.${y.toString().padStart(2, '0')}`;
  }
  ngOnInit(): void {
    this.preprocess();
  }

  public setGroupEvent(ge: GroupEvents[]) {
    this.groupEvents = ge;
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
      for (let i = active.length - 1; i >= 0; i--) {
        if (active[i].end <= event.start) active.splice(i, 1);
      }

      const usedColumns = new Set(active.map((e) => e.zIndex));
      let col = 0;
      while (usedColumns.has(col)) col++;
      event.zIndex = col;
      active.push(event);
    }
    return sorted;
  }

  createEventElements(eventList: Event[], employeeIndex: number) {
    let maxColumn = 0;
    for (const e of eventList) maxColumn = Math.max(maxColumn, e.zIndex ?? 0);
    for (const e of eventList) {
      const result = this.getEventBlockElement(e.start);
      if (result) {
        this.createEventElement(
          result.blockElement,
          e,
          result.tick,
          maxColumn,
          employeeIndex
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

  createEventElement(
    block: ElementRef<any>,
    event: Event,
    tick: any,
    maxColumn: number,
    employeeIndex: number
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
    const groupWidth = 1 / this.groupEvents.length;

    // Calculate top
    const relativeTop = (event.start - tick.from) / (tick.to - tick.from);
    node.style.top = `${relativeTop * 100}%`;

    // Calculate left
    const groupPosition = employeeIndex / this.groupEvents.length;
    const colWidth = groupWidth / (maxColumn + 1);
    const relativeLeft = (groupPosition + event.zIndex * colWidth) * 100;
    node.style.left = `${relativeLeft}%`;

    // Calculate width
    const ownColumn = 1 / (maxColumn + 1);
    let relativeWidth = groupWidth;
    if (maxColumn + 1 > 1 && event.zIndex)
      relativeWidth = relativeWidth * ownColumn;
    relativeWidth *= 100;
    node.style.width = `calc(${relativeWidth}% - 10px)`;

    // Calculate height
    const eventDuration = event.end - event.start;
    const relativeHeight = (eventDuration / 60) * rect.height;
    node.style.height = `${relativeHeight}px`;

    // Customized CSS to position each event
    node.style.zIndex = `${(event.zIndex ?? 0) + 1}`;
    node.style.color = this.darkenHexColor(event.color ?? 'white', 0.5);
    node.style.backgroundColor = event.color ?? 'white';
    node.style.borderLeftColor = this.darkenHexColor(event.color ?? 'white');
    node.classList.add('zoom');
    block.nativeElement.appendChild(node);
    this.eventElements.push(node);
    requestAnimationFrame(() => {
      node.classList.add('show-zoom');
    });
    this.renderer.listen(node, 'click', (clickEvent) => {
      clickEvent.stopPropagation();
      this.eventClicked.emit(event.id);
    });
  }

  private darkenHexColor(hex: string, factor = 0.8): string {
    // Remove the leading # if present
    hex = hex.replace('#', '');

    // Parse R, G, B
    const r = Number.parseInt(hex.substring(0, 2), 16);
    const g = Number.parseInt(hex.substring(2, 4), 16);
    const b = Number.parseInt(hex.substring(4, 6), 16);

    // Apply darkening factor
    const newR = Math.max(Math.floor(r * factor), 0);
    const newG = Math.max(Math.floor(g * factor), 0);
    const newB = Math.max(Math.floor(b * factor), 0);

    // Convert back to hex, ensuring 2-digit values
    const toHex = (v: number) => v.toString(16).padStart(2, '0');
    return `#${toHex(newR)}${toHex(newG)}${toHex(newB)}`;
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
}
