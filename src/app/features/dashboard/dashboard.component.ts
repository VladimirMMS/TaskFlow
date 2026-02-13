import { CommonModule, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, combineLatest, of } from 'rxjs';
import { catchError, finalize, map, shareReplay, switchMap, tap } from 'rxjs/operators';
import { AuthService } from '../../core/auth/auth.service';
import { TaskService } from '../../core/services/task.service';
import { Task } from '../../shared/models/task.model';
import { TaskFilterStatus, TaskFiltersComponent, TaskSortOption } from './components/task-filters/task-filters.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, DatePipe, TaskFiltersComponent],
  template: `
    <section class="dashboard">
      <header class="dashboard__header">
        <div>
          <h1>Task Dashboard</h1>
          <p>Manage your daily flow with visibility and focus.</p>
        </div>
        <button type="button" (click)="logout()">Logout</button>
      </header>

      <app-task-filters
        (searchChange)="onSearchChange($event)"
        (statusChange)="onStatusChange($event)"
        (sortChange)="onSortChange($event)"
      />

      <div *ngIf="loading$ | async" class="state state--loading" role="status" aria-live="polite">Loading tasks...</div>
      <div *ngIf="error$ | async as error" class="state state--error">{{ error }}</div>

      <div class="task-grid" *ngIf="visibleTasks$ | async as tasks">
        <article class="task-card" *ngFor="let task of tasks; trackBy: trackByTaskId">
          <h2>{{ task.title }}</h2>
          <p>User #{{ task.userId }}</p>
          <div class="task-meta">
            <span [class.completed]="task.completed">{{ task.completed ? 'Completed' : 'Pending' }}</span>
            <span>{{ task.dueDate | date: 'mediumDate' }}</span>
          </div>
        </article>
      </div>

      <footer class="pagination" *ngIf="totalPages$ | async as totalPages">
        <button type="button" (click)="previousPage()" [disabled]="(page$ | async) === 1">Previous</button>
        <span>Page {{ page$ | async }} / {{ totalPages }}</span>
        <button type="button" (click)="nextPage(totalPages)" [disabled]="(page$ | async) === totalPages">Next</button>
      </footer>
    </section>
  `,
  styles: [
    `
      @use 'styles/variables' as *;
      @use 'styles/mixins' as *;

      .dashboard {
        padding: $space-4;
        max-width: 1200px;
        margin: 0 auto;
      }

      .dashboard__header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: $space-6;
      }

      .dashboard__header h1 {
        margin: 0 0 $space-2;
      }

      .dashboard__header p {
        margin: 0;
        color: $color-muted;
      }

      button {
        border: 0;
        border-radius: $radius-sm;
        background: $color-primary;
        color: #fff;
        padding: $space-2 $space-4;
        cursor: pointer;
        transition: opacity 0.2s ease;
      }

      button:disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }

      .state {
        margin-bottom: $space-4;
        padding: $space-3;
        border-radius: $radius-sm;
      }

      .state--loading {
        background: $color-primary-soft;
      }

      .state--error {
        color: $color-danger;
        background: #fee2e2;
      }

      .task-grid {
        display: grid;
        gap: $space-4;
        grid-template-columns: 1fr;
      }

      .task-card {
        @include card;

        padding: $space-4;
      }

      .task-card h2 {
        margin: 0 0 $space-2;
        font-size: 1rem;
        text-transform: capitalize;
      }

      .task-card p {
        margin: 0 0 $space-3;
        color: $color-muted;
      }

      .task-meta {
        display: flex;
        justify-content: space-between;
        font-size: 0.9rem;
      }

      .completed {
        color: $priority-low;
        font-weight: 600;
      }

      .pagination {
        margin-top: $space-6;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: $space-4;
      }

      @media (min-width: 768px) and (max-width: 1024px) {
        .task-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }

      @media (min-width: 1025px) {
        .task-grid {
          grid-template-columns: repeat(3, minmax(0, 1fr));
        }
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardComponent {
  private readonly refresh$ = new BehaviorSubject<void>(undefined);
  private readonly pageSubject = new BehaviorSubject<number>(1);
  private readonly loadingSubject = new BehaviorSubject<boolean>(true);
  private readonly errorSubject = new BehaviorSubject<string | null>(null);
  private readonly searchSubject = new BehaviorSubject<string>('');
  private readonly statusSubject = new BehaviorSubject<TaskFilterStatus>('all');
  private readonly sortSubject = new BehaviorSubject<TaskSortOption>('title');

  readonly page$ = this.pageSubject.asObservable();
  readonly loading$ = this.loadingSubject.asObservable();
  readonly error$ = this.errorSubject.asObservable();

  readonly tasks$ = this.refresh$.pipe(
    tap(() => {
      this.loadingSubject.next(true);
      this.errorSubject.next(null);
    }),
    switchMap(() =>
      this.taskService.getTasks().pipe(
        map((tasks) => tasks.filter((task) => task.userId === 1)),
        catchError(() => {
          this.errorSubject.next('Unable to load tasks. Please try again later.');
          return of([] as Task[]);
        }),
        finalize(() => this.loadingSubject.next(false))
      )
    ),
    shareReplay({ bufferSize: 1, refCount: true })
  );

  readonly filteredTasks$ = combineLatest([
    this.tasks$,
    this.searchSubject.asObservable(),
    this.statusSubject.asObservable(),
    this.sortSubject.asObservable()
  ]).pipe(
    map(([tasks, search, status, sort]) => {
      const bySearch = tasks.filter((task) => task.title.toLowerCase().includes(search));
      const byStatus = bySearch.filter((task) => {
        if (status === 'completed') {
          return task.completed;
        }

        if (status === 'pending') {
          return !task.completed;
        }

        return true;
      });

      return [...byStatus].sort((first, second) => {
        if (sort === 'title') {
          return first.title.localeCompare(second.title);
        }

        return (first.dueDate?.getTime() ?? 0) - (second.dueDate?.getTime() ?? 0);
      });
    }),
    tap(() => this.pageSubject.next(1))
  );

  readonly visibleTasks$ = combineLatest([this.filteredTasks$, this.page$]).pipe(
    map(([tasks, page]) => {
      const start = (page - 1) * 10;
      return tasks.slice(start, start + 10);
    })
  );

  readonly totalPages$ = this.filteredTasks$.pipe(map((tasks) => Math.max(1, Math.ceil(tasks.length / 10))));

  constructor(
    private readonly taskService: TaskService,
    private readonly authService: AuthService,
    private readonly router: Router
  ) {}

  onSearchChange(search: string): void {
    this.searchSubject.next(search);
  }

  onStatusChange(status: TaskFilterStatus): void {
    this.statusSubject.next(status);
  }

  onSortChange(sort: TaskSortOption): void {
    this.sortSubject.next(sort);
  }

  trackByTaskId(_index: number, task: Task): number {
    return task.id;
  }

  previousPage(): void {
    const currentPage = this.pageSubject.value;
    if (currentPage > 1) {
      this.pageSubject.next(currentPage - 1);
    }
  }

  nextPage(totalPages: number): void {
    const currentPage = this.pageSubject.value;
    if (currentPage < totalPages) {
      this.pageSubject.next(currentPage + 1);
    }
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
