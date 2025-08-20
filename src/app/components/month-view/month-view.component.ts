import { Component, Input, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EventListComponent } from '../event-list/event-list.component';
import { EventService } from '../../services/event.service';

@Component({
  selector: 'app-month-view',
  standalone: true,
  imports: [CommonModule, EventListComponent],
  templateUrl: './month-view.component.html',
  styleUrls: ['./month-view.component.css']
})
export class MonthViewComponent implements OnInit, OnChanges {
  @Input() date!: Date;

  days: Date[] = [];
  /** Map: 'YYYY-MM-DD' -> string[] */
  events: { [key: string]: string[] } = {};
  selectedDate: Date | null = null;

  constructor(private eventService: EventService) {}

  ngOnInit() {
    this.generateCalendar();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['date']) {
      this.generateCalendar();
      // keep selectedDate in current month if possible
      if (this.selectedDate && (this.selectedDate.getMonth() !== this.date.getMonth() ||
                                this.selectedDate.getFullYear() !== this.date.getFullYear())) {
        this.selectedDate = null;
      }
    }
  }

  private generateCalendar(): void {
    this.days = this.getDaysInMonth();
    this.loadEventsForMonth();
  }

  selectDate(day: Date) {
    this.selectedDate = day;
  }

  /** Public so template can use it safely if needed */
  toDateString(date: Date): string {
    const y = date.getFullYear();
    const m = (date.getMonth() + 1).toString().padStart(2, '0');
    const d = date.getDate().toString().padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  getDaysInMonth(): Date[] {
    const out: Date[] = [];
    const y = this.date.getFullYear();
    const m = this.date.getMonth();
    const numDays = new Date(y, m + 1, 0).getDate();
    for (let i = 1; i <= numDays; i++) {
      out.push(new Date(y, m, i));
    }
    return out;
  }

  loadEventsForMonth(): void {
    this.events = {};
    this.days.forEach((day) => {
      const key = this.toDateString(day);
      const dayEvents = this.eventService.getEvents(key);
      if (dayEvents.length > 0) this.events[key] = dayEvents;
    });
  }

  addEvent(day: Date, ev?: Event) {
    // prevent parent click from also selecting day when pressing the button
    if (ev) ev.stopPropagation();
    const eventText = prompt('Enter event:');
    if (eventText) {
      const key = this.toDateString(day);
      this.eventService.addEvent(key, eventText);
      this.loadEventsForMonth();
      // if this day is selected, keep panel in sync
      if (this.selectedDate && this.toDateString(this.selectedDate) === key) {
        // no extra action needed; panel reads from events map
      }
    }
  }

  removeEvent(day: Date, eventText: string) {
    const key = this.toDateString(day);
    this.eventService.removeEvent(key, eventText);
    this.loadEventsForMonth();
  }

  checkEventCount(day: Date): number {
    const key = this.toDateString(day);
    return this.eventService.getEvents(key).length;
  }

  hasEvents(day: Date): boolean {
    return this.checkEventCount(day) > 0;
  }
}
