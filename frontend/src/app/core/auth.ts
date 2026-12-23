import { HttpClient, HttpInterceptorFn } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, Observable, tap, throwError } from 'rxjs';
import { Profile, Session } from './models';

const TOKEN_KEY = 'battlework.token';

@Injectable({ providedIn: 'root' })
export class Auth {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  readonly token = signal(localStorage.getItem(TOKEN_KEY));
  readonly user = signal<Profile | null>(null);
  readonly loggedIn = computed(() => this.token() !== null);

  login(email: string, password: string): Observable<Session> {
    return this.http
      .post<Session>('/api/auth/login', { email, password })
      .pipe(tap((session) => this.start(session)));
  }

  register(name: string, email: string, password: string): Observable<Session> {
    return this.http
      .post<Session>('/api/auth/register', { name, email, password })
      .pipe(tap((session) => this.start(session)));
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    this.token.set(null);
    this.user.set(null);
    this.router.navigateByUrl('/login');
  }

  private start(session: Session): void {
    localStorage.setItem(TOKEN_KEY, session.token);
    this.token.set(session.token);
    this.user.set(session.user);
  }
}

/** Firma las llamadas a la API y cierra la sesión cuando el token ya no sirve. */
export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(Auth);
  const token = auth.token();
  if (!token || request.url.startsWith('/api/auth/')) {
    return next(request);
  }
  return next(request.clone({ setHeaders: { Authorization: `Bearer ${token}` } })).pipe(
    catchError((error) => {
      if (error.status === 401) {
        auth.logout();
      }
      return throwError(() => error);
    }),
  );
};

export const onlyLoggedIn: CanActivateFn = () =>
  inject(Auth).loggedIn() || inject(Router).parseUrl('/login');

export const onlyLoggedOut: CanActivateFn = () =>
  !inject(Auth).loggedIn() || inject(Router).parseUrl('/postulaciones');
