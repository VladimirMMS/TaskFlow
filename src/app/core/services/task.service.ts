import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, timer } from 'rxjs';
import { map, retry } from 'rxjs/operators';
import { Task } from '../../shared/models/task.model';

interface TodoDto {
  userId: number;
  id: number;
  title: string;
  completed: boolean;
}

interface UserDto {
  id: number;
  name: string;
  email: string;
}

@Injectable({ providedIn: 'root' })
export class TaskService {
  private readonly todosUrl = 'https://jsonplaceholder.typicode.com/todos';
  private readonly usersUrl = 'https://jsonplaceholder.typicode.com/users';

  constructor(private readonly http: HttpClient) {}

  getTasks(): Observable<Task[]> {
    return this.http.get<TodoDto[]>(this.todosUrl).pipe(
      retry({
        count: 3,
        delay: (_error, retryCount) => timer(retryCount * 300)
      }),
      map((todos) => todos.map((todo) => this.toTask(todo)))
    );
  }

  getUsers(): Observable<UserDto[]> {
    return this.http.get<UserDto[]>(this.usersUrl).pipe(
      retry({
        count: 3,
        delay: (_error, retryCount) => timer(retryCount * 300)
      })
    );
  }

  private toTask(todo: TodoDto): Task {
    const dueDate = new Date(2026, 0, (todo.id % 28) + 1);
    const priority = this.getPriority(todo.id);

    return {
      id: todo.id,
      title: todo.title,
      completed: todo.completed,
      userId: todo.userId,
      dueDate,
      priority
    };
  }

  private getPriority(id: number): Task['priority'] {
    if (id % 3 === 0) {
      return 'high';
    }

    if (id % 2 === 0) {
      return 'medium';
    }

    return 'low';
  }
}
