import { CommonModule } from '@angular/common';
import { Component, DestroyRef, EventEmitter, OnInit, Output, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { combineLatest } from 'rxjs';
import { debounceTime, distinctUntilChanged, startWith } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

export type TaskFilterStatus = 'all' | 'completed' | 'pending';
export type TaskSortOption = 'title' | 'dueDate';

@Component({
  selector: 'app-task-filters',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <section class="filters" aria-label="Task filters">
      <label for="search">Search by title</label>
      <input id="search" type="search" [formControl]="searchControl" placeholder="Type to filter tasks" />

      <label for="status">Status</label>
      <select id="status" [formControl]="statusControl">
        <option value="all">All</option>
        <option value="completed">Completed</option>
        <option value="pending">Pending</option>
      </select>

      <label for="sort">Sort by</label>
      <select id="sort" [formControl]="sortControl">
        <option value="title">Title</option>
        <option value="dueDate">Date</option>
      </select>
    </section>
  `,
  styles: [
    `
      @use 'styles/variables' as *;
      @use 'styles/mixins' as *;

      .filters {
        @include card;

        display: grid;
        gap: $space-2;
        grid-template-columns: 1fr;
        margin-bottom: $space-5;
        padding: $space-4;
      }

      label {
        font-size: 0.85rem;
        color: $color-muted;
      }

      input,
      select {
        border: 1px solid $color-border;
        border-radius: $radius-sm;
        padding: $space-2 $space-3;
      }

      @media (min-width: 768px) {
        .filters {
          grid-template-columns: repeat(3, minmax(0, 1fr));
          align-items: end;
        }
      }
    `
  ]
})
export class TaskFiltersComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);

  readonly searchControl = new FormControl<string>('', { nonNullable: true });
  readonly statusControl = new FormControl<TaskFilterStatus>('all', { nonNullable: true });
  readonly sortControl = new FormControl<TaskSortOption>('title', { nonNullable: true });

  @Output() readonly searchChange = new EventEmitter<string>();
  @Output() readonly statusChange = new EventEmitter<TaskFilterStatus>();
  @Output() readonly sortChange = new EventEmitter<TaskSortOption>();

  ngOnInit(): void {
    this.searchControl.valueChanges
      .pipe(startWith(this.searchControl.value), debounceTime(300), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => this.searchChange.emit(value.trim().toLowerCase()));

    combineLatest([
      this.statusControl.valueChanges.pipe(startWith(this.statusControl.value)),
      this.sortControl.valueChanges.pipe(startWith(this.sortControl.value))
    ])
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(([status, sort]) => {
        this.statusChange.emit(status);
        this.sortChange.emit(sort);
      });
  }
}
