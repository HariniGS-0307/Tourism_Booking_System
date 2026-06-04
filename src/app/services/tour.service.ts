import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { DESTINATIONS, TOUR_PACKAGES, Destination, TourPackage, StoredBooking } from '../data/travel-data';

export type { Destination, TourPackage } from '../data/travel-data';

@Injectable({
  providedIn: 'root'
})
export class TourService {
  private readonly destinationsStorageKey = 'wandervista.destinations';
  private readonly bookingsStorageKey = 'wandervista.bookings';

  constructor() {
    this.ensureSeedData();
  }

  getDestinations(): Observable<Destination[]> {
    return of(this.readDestinations()).pipe(
      map(destinations => [...destinations].sort((left, right) => left.id - right.id)),
      catchError(() => of([...DESTINATIONS]))
    );
  }

  getTourPackages(): Observable<TourPackage[]> {
    return of([...TOUR_PACKAGES]);
  }

  submitBooking(bookingData: any): Observable<any> {
    const bookings = this.readBookings();
    const savedBooking: StoredBooking = {
      ...bookingData,
      date: bookingData.date?.toString?.() ?? bookingData.date,
      createdAt: new Date().toISOString()
    };

    bookings.unshift(savedBooking);
    localStorage.setItem(this.bookingsStorageKey, JSON.stringify(bookings));
    localStorage.setItem('wandervista.pendingPayment', JSON.stringify({
      amount: bookingData.total,
      tour: bookingData.tour?.name || 'Tour Package',
      booking: savedBooking
    }));

    return of({
      message: 'Booking stored locally',
      booking: savedBooking
    });
  }

  getStoredBookingSummary(): { amount: number; tour: string } | null {
    if (typeof window === 'undefined') {
      return null;
    }

    const rawSummary = localStorage.getItem('wandervista.pendingPayment');
    if (!rawSummary) {
      return null;
    }

    try {
      const parsed = JSON.parse(rawSummary) as { amount?: number; tour?: string };
      if (typeof parsed.amount === 'number' && parsed.tour) {
        return { amount: parsed.amount, tour: parsed.tour };
      }
    } catch {
      return null;
    }

    return null;
  }

  private ensureSeedData() {
    if (typeof window === 'undefined') {
      return;
    }

    if (!localStorage.getItem(this.destinationsStorageKey)) {
      localStorage.setItem(this.destinationsStorageKey, JSON.stringify(DESTINATIONS));
    }

    if (!localStorage.getItem(this.bookingsStorageKey)) {
      localStorage.setItem(this.bookingsStorageKey, JSON.stringify([]));
    }
  }

  private readDestinations(): Destination[] {
    if (typeof window === 'undefined') {
      return [...DESTINATIONS];
    }

    const raw = localStorage.getItem(this.destinationsStorageKey);
    if (!raw) {
      return [...DESTINATIONS];
    }

    try {
      const parsed = JSON.parse(raw) as Destination[];
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : [...DESTINATIONS];
    } catch {
      return [...DESTINATIONS];
    }
  }

  private readBookings(): StoredBooking[] {
    if (typeof window === 'undefined') {
      return [];
    }

    const raw = localStorage.getItem(this.bookingsStorageKey);
    if (!raw) {
      return [];
    }

    try {
      const parsed = JSON.parse(raw) as StoredBooking[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
}
