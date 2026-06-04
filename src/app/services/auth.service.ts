import { Injectable } from '@angular/core';
import { Observable, BehaviorSubject, of } from 'rxjs';
import { DEFAULT_USERS, StoredUser } from '../data/travel-data';

export interface User {
  name: string;
  email: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly usersStorageKey = 'wandervista.users';
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor() {
    this.seedUsers();
    this.restoreSession();
  }

  register(userData: any): Observable<any> {
    const users = this.readUsers();
    const normalizedEmail = userData.email.trim().toLowerCase();
    const existingUser = users.find(user => user.email.toLowerCase() === normalizedEmail);

    if (existingUser) {
      return new Observable(observer => {
        observer.error(new Error('User already exists'));
      });
    }

    const newUser: StoredUser = {
      name: userData.name.trim(),
      email: normalizedEmail,
      password: userData.password
    };

    users.push(newUser);
    localStorage.setItem(this.usersStorageKey, JSON.stringify(users));

    return of({
      message: 'User registered successfully',
      user: { name: newUser.name, email: newUser.email }
    });
  }

  login(credentials: any): Observable<any> {
    const users = this.readUsers();
    const normalizedEmail = credentials.email.trim().toLowerCase();
    const user = users.find(entry => entry.email.toLowerCase() === normalizedEmail);

    if (!user || user.password !== credentials.password) {
      return new Observable(observer => {
        observer.error(new Error('Invalid credentials'));
      });
    }

    const sessionUser = { name: user.name, email: user.email };
    localStorage.setItem('currentUser', JSON.stringify(sessionUser));
    this.currentUserSubject.next(sessionUser);

    return of({ message: 'Login successful', user: sessionUser });
  }

  logout() {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('currentUser');
    }
    this.currentUserSubject.next(null);
  }

  get isLoggedIn(): boolean {
    return this.currentUserSubject.value !== null;
  }

  private seedUsers() {
    if (typeof window === 'undefined') {
      return;
    }

    if (!localStorage.getItem(this.usersStorageKey)) {
      localStorage.setItem(this.usersStorageKey, JSON.stringify(DEFAULT_USERS));
    }
  }

  private readUsers(): StoredUser[] {
    if (typeof window === 'undefined') {
      return [...DEFAULT_USERS];
    }

    const rawUsers = localStorage.getItem(this.usersStorageKey);
    if (!rawUsers) {
      return [...DEFAULT_USERS];
    }

    try {
      const parsed = JSON.parse(rawUsers) as StoredUser[];
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : [...DEFAULT_USERS];
    } catch {
      return [...DEFAULT_USERS];
    }
  }

  private restoreSession() {
    if (typeof window === 'undefined') {
      return;
    }

    const savedUser = localStorage.getItem('currentUser');
    if (!savedUser) {
      return;
    }

    try {
      this.currentUserSubject.next(JSON.parse(savedUser));
    } catch {
      localStorage.removeItem('currentUser');
    }
  }
}
