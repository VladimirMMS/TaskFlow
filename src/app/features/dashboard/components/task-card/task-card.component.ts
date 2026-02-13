import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { Task } from '../../../../shared/models/task.model';

@Component({
  selector: 'app-task-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './task-card.component.html',
  styleUrls: ['./task-card.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TaskCardComponent implements OnChanges {
  @Input({ required: true }) task!: Task;

  @Output() readonly onToggle = new EventEmitter<Task>();
  @Output() readonly onDelete = new EventEmitter<Task>();
  @Output() readonly onEdit = new EventEmitter<Task>();

  isEditing = false;
  draftTitle = '';

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['task'] && !this.isEditing) {
      this.draftTitle = this.task.title;
    }
  }

  toggleTask(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.onToggle.emit({ ...this.task, completed: target.checked });
  }

  onDraftTitleChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.draftTitle = target.value;
  }

  startEdit(): void {
    this.isEditing = true;
    this.draftTitle = this.task.title;
  }

  cancelEdit(): void {
    this.isEditing = false;
    this.draftTitle = this.task.title;
  }

  saveEdit(): void {
    const nextTitle = this.draftTitle.trim();

    if (!nextTitle) {
      return;
    }

    this.onEdit.emit({ ...this.task, title: nextTitle });
    this.isEditing = false;
  }
}
