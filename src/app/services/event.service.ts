import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class EventService {
  private storageKey = 'events';
  private events: { [key: string]: string[] } = {};

  constructor() {
    this.loadEvents();
  }

  private saveEvents(): void {
    localStorage.setItem(this.storageKey, JSON.stringify(this.events));
  }

  private loadEvents(): void {
    const stored = localStorage.getItem(this.storageKey);
    if (stored) {
      try {
        this.events = JSON.parse(stored);
      } catch {
        this.events = {};
      }
    }
  }

  addEvent(dateKey: string, event: string): void {
    if (!this.events[dateKey]) this.events[dateKey] = [];
    this.events[dateKey].push(event);
    this.saveEvents();
  }

  getEvents(dateKey: string): string[] {
    return this.events[dateKey] || [];
  }

  removeEvent(dateKey: string, event: string): void {
    if (!this.events[dateKey]) return;
    this.events[dateKey] = this.events[dateKey].filter(e => e !== event);
    if (this.events[dateKey].length === 0) delete this.events[dateKey];
    this.saveEvents();
  }
}
