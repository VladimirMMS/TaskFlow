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
  templateUrl: './task-filters.component.html',
  styleUrls: ['./task-filters.component.scss']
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
