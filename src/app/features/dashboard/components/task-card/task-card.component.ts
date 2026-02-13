import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { Task } from '../../../../shared/models/task.model';

@Component({
  selector: 'app-task-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <article class="task-card" [class.is-completed]="task.completed" [class.priority-low]="task.priority === 'low'" [class.priority-medium]="task.priority === 'medium'" [class.priority-high]="task.priority === 'high'">
      <header class="task-card__header">
        <h2>{{ task.title }}</h2>
        <span class="priority">{{ task.priority }}</span>
      </header>

      <p class="meta">Due {{ task.dueDate | date: 'mediumDate' }}</p>

      <div class="actions">
        <label>
          <input type="checkbox" [checked]="task.completed" (change)="toggleTask($event)" />
          <span>{{ task.completed ? 'Completed' : 'Pending' }}</span>
        </label>

        <div class="actions__buttons">
          <button type="button" class="secondary" (click)="onEdit.emit(task)">Edit</button>
          <button type="button" class="danger" (click)="onDelete.emit(task)">Delete</button>
        </div>
      </div>
    </article>
  `,
  styleUrl: './task-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TaskCardComponent {
  @Input({ required: true }) task!: Task;

  @Output() readonly onToggle = new EventEmitter<Task>();
  @Output() readonly onDelete = new EventEmitter<Task>();
  @Output() readonly onEdit = new EventEmitter<Task>();

  toggleTask(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.onToggle.emit({ ...this.task, completed: target.checked });
  }
}
