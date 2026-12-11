import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { environment } from '../../../environments/environment';

export type Role = 'Agent' | 'Buyer';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  login(userName: string, password: string, role: Role) {
    return this.http.post<{ token: string }>(`${environment.apiUrl}/auth/login`, {
      userName,
      password,
      role
    }).pipe(tap(result => localStorage.setItem('access_token', result.token)));
  }

  logout(): void {
    localStorage.removeItem('access_token');
    void this.router.navigate(['/']);
  }

  get token(): string | null {
    return localStorage.getItem('access_token');
  }

  get role(): Role | null {
    const token = this.token;
    if (!token) return null;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.role ?? payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] ?? null;
    } catch {
      return null;
    }
  }

  get isLoggedIn(): boolean {
    return Boolean(this.token);
  }
}
