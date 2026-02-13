import { TestBed } from '@angular/core/testing';
import { take } from 'rxjs/operators';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(AuthService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should store token on successful login', (done) => {
    service.login('tester@taskflow.dev', 'password').subscribe(() => {
      const token = localStorage.getItem('taskflow_token');
      expect(token).toBeTruthy();
      done();
    });
  });

  it('should clear state on logout', (done) => {
    service.login('tester@taskflow.dev', 'password').subscribe(() => {
      service.logout();
      expect(localStorage.getItem('taskflow_token')).toBeNull();
      expect(service.getCurrentClaims()).toBeNull();
      done();
    });
  });

  it('should emit authentication state correctly', (done) => {
    const emissions: boolean[] = [];

    service.isAuthenticated$.pipe(take(2)).subscribe({
      next: (state) => emissions.push(state),
      complete: () => {
        expect(emissions).toEqual([false, true]);
        done();
      }
    });

    service.login('tester@taskflow.dev', 'password').subscribe();
  });
});
