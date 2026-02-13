import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { TaskFiltersComponent } from './task-filters.component';

describe('TaskFiltersComponent', () => {
  let component: TaskFiltersComponent;
  let fixture: ComponentFixture<TaskFiltersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskFiltersComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(TaskFiltersComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should emit debounced search value', fakeAsync(() => {
    spyOn(component.searchChange, 'emit');
    fixture.detectChanges();

    component.searchControl.setValue('Task Search');
    tick(301);

    expect(component.searchChange.emit).toHaveBeenCalledWith('task search');
  }));
});
