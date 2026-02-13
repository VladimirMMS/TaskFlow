import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Task } from '../../../../shared/models/task.model';
import { TaskCardComponent } from './task-card.component';

describe('TaskCardComponent', () => {
  let fixture: ComponentFixture<TaskCardComponent>;
  let component: TaskCardComponent;

  const task: Task = {
    id: 1,
    title: 'write tests',
    completed: false,
    userId: 1,
    priority: 'medium',
    dueDate: new Date('2026-01-10')
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskCardComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(TaskCardComponent);
    component = fixture.componentInstance;
    component.task = task;
    fixture.detectChanges();
  });

  it('should render task title', () => {
    const heading = fixture.nativeElement.querySelector('h2') as HTMLHeadingElement;
    expect(heading.textContent).toContain('write tests');
  });

  it('should emit onToggle when checkbox is clicked', () => {
    spyOn(component.onToggle, 'emit');
    const checkbox = fixture.nativeElement.querySelector('input[type="checkbox"]') as HTMLInputElement;

    checkbox.checked = true;
    checkbox.dispatchEvent(new Event('change'));

    expect(component.onToggle.emit).toHaveBeenCalledWith(jasmine.objectContaining({ completed: true }));
  });

  it('should emit onEdit with updated title when saving edit mode', () => {
    spyOn(component.onEdit, 'emit');
    const editButton = fixture.nativeElement.querySelector('.task-card__button--secondary') as HTMLButtonElement;

    editButton.click();
    fixture.detectChanges();

    const input = fixture.nativeElement.querySelector('.task-card__editor-input') as HTMLInputElement;
    input.value = 'updated title';
    input.dispatchEvent(new Event('input'));

    const saveButton = fixture.nativeElement.querySelector('.task-card__button--success') as HTMLButtonElement;
    saveButton.click();

    expect(component.onEdit.emit).toHaveBeenCalledWith(jasmine.objectContaining({ title: 'updated title' }));
  });
});
