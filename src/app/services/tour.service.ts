import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

export interface Destination {
  id: number;
  name: string;
  location: string;
  type: string;
  price: number;
  rating: number;
  image: string;
  description: string;
  tags: string[];
}

export interface TourPackage {
  id: number;
  name: string;
  destination: string;
  duration: string;
  pricePerPerson: number;
  description: string;
}

@Injectable({
  providedIn: 'root'
})
export class TourService {
  private apiUrl = 'http://localhost:3000/api';

  // Fallback data for tour packages (since they are static for now)
  private tourPackages: TourPackage[] = [
    { id: 1, name: 'Classic Explorer', destination: 'Santorini, Greece', duration: '7 days', pricePerPerson: 1299, description: 'Guided island-hopping with accommodation & meals.' },
    { id: 2, name: 'Temple Trail', destination: 'Kyoto, Japan', duration: '5 days', pricePerPerson: 989, description: 'Immersive cultural walks through ancient Kyoto.' },
    { id: 3, name: 'Andean Discovery', destination: 'Machu Picchu, Peru', duration: '8 days', pricePerPerson: 1450, description: 'Expert-guided trek to the Inca citadel.' },
    { id: 4, name: 'Island Bliss', destination: 'Bali, Indonesia', duration: '6 days', pricePerPerson: 750, description: 'Beaches, temples, and Balinese spa retreats.' },
    { id: 5, name: 'Wild Patagonia', destination: 'Patagonia, Argentina', duration: '10 days', pricePerPerson: 1800, description: 'Wilderness camping and glacier trekking.' }
  ];

  constructor(private http: HttpClient) { }

  getDestinations(): Observable<Destination[]> {
    return this.http.get<Destination[]>(`${this.apiUrl}/destinations`).pipe(
      catchError(error => {
        console.error('Error fetching destinations:', error);
        return of([]); // Return empty array on error
      })
    );
  }

  getTourPackages(): Observable<TourPackage[]> {
    return of(this.tourPackages);
  }

  submitBooking(bookingData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/bookings`, bookingData).pipe(
      catchError(error => {
        console.error('Error submitting booking:', error);
        throw error;
      })
    );
  }
}
