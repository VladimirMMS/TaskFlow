import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';

export interface UserClaims {
  sub: string;
  email: string;
  name: string;
  roles: string[];
  exp: number;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly tokenStorageKey = 'taskflow_token';
  private readonly claimsSubject = new BehaviorSubject<UserClaims | null>(this.getClaimsFromStorage());

  readonly claims$ = this.claimsSubject.asObservable();
  readonly isAuthenticated$ = this.claims$.pipe(map((claims) => this.isTokenValid(claims)));

  login(email: string, _password: string): Observable<boolean> {
    const claims: UserClaims = {
      sub: crypto.randomUUID(),
      email,
      name: email.split('@')[0] || 'TaskFlow User',
      roles: ['user'],
      exp: Math.floor(Date.now() / 1000) + 60 * 60
    };

    const token = this.createFakeToken(claims);
    localStorage.setItem(this.tokenStorageKey, token);
    this.claimsSubject.next(claims);

    return of(true);
  }

  logout(): void {
    localStorage.removeItem(this.tokenStorageKey);
    this.claimsSubject.next(null);
  }

  getToken(): string | null {
    const token = localStorage.getItem(this.tokenStorageKey);

    if (!token) {
      return null;
    }

    const claims = this.decodeToken(token);

    if (!this.isTokenValid(claims)) {
      this.logout();
      return null;
    }

    return token;
  }

  getCurrentClaims(): UserClaims | null {
    const token = this.getToken();
    return token ? this.decodeToken(token) : null;
  }

  private getClaimsFromStorage(): UserClaims | null {
    const token = localStorage.getItem(this.tokenStorageKey);

    if (!token) {
      return null;
    }

    const claims = this.decodeToken(token);

    if (!this.isTokenValid(claims)) {
      localStorage.removeItem(this.tokenStorageKey);
      return null;
    }

    return claims;
  }

  private isTokenValid(claims: UserClaims | null): claims is UserClaims {
    if (!claims) {
      return false;
    }

    return claims.exp > Math.floor(Date.now() / 1000);
  }

  private createFakeToken(claims: UserClaims): string {
    return btoa(JSON.stringify(claims));
  }

  private decodeToken(token: string): UserClaims | null {
    try {
      const parsed = JSON.parse(atob(token)) as UserClaims;
      return parsed;
    } catch {
      return null;
    }
  }
}
