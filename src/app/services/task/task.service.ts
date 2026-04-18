import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AuthService } from '../auth/auth.service';
import { BehaviorSubject, catchError, map, Observable, of } from 'rxjs';
import { Environments } from '../../environments/Environments';
import { apiResponse } from '../../constants/api/api';
import { taskRequest, taskResponse } from '../../constants/task/task';

@Injectable({
  providedIn: 'root'
})
export class TaskService {

  private token: BehaviorSubject<string | null> = new BehaviorSubject<string | null>(null);
  selectedTask: BehaviorSubject<taskResponse | null> = new BehaviorSubject<taskResponse | null>(null);
  tasks: BehaviorSubject<taskResponse[] | null> = new BehaviorSubject<taskResponse[] | null>(null);

  uniqueUsers: BehaviorSubject<string[] | null> = new BehaviorSubject<string[] | null>(null);

  constructor(private authService: AuthService, private http: HttpClient) {
    this.updateToken();
  }

  private updateToken(): void {
    this.token.next(this.authService.getToken());
  }

  getTasks(): Observable<taskResponse[]> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${this.token.value}`,
    });

    return this.http.get<apiResponse>(`${Environments.DataOps}/getTasks`, { headers }).pipe(
      map(response => {
        const tasks = response.data;
        this.tasks.next(tasks);

        // Create a unique set of users directly
        const uniqueUsers = Array.from(new Set(tasks.flatMap(({ assignee, creator }) => [assignee, creator])));
        this.uniqueUsers.next(uniqueUsers);

        return tasks;
      }),
      catchError(error => {
        console.error('Error fetching tasks:', error);
        this.tasks.next(null); // Reset tasks on error
        return of([]); // Return an observable of null in case of error
      })
    );
  }

  addTask(task: taskRequest): Observable<apiResponse> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${this.token.value}`,
    });

    return this.http.post<apiResponse>(`${Environments.DataOps}/addTask`, task, { headers }).pipe(
      map((response: apiResponse) => {
        const responseData = response.data[0];
        let tasks_ = this.tasks.getValue() || [];

        tasks_ = [...tasks_, responseData];

        this.tasks.next(tasks_);
        return response;
      }),
      catchError(error => {
        console.error('Error adding task:', error);
        return of({ status: false, message: 'Service error', data: [] });
      })
    );
  }

  updateTask(task: taskRequest): Observable<apiResponse> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${this.token.value}`,
    });

    return this.http.post<apiResponse>(`${Environments.DataOps}/updateTask`, task, { headers }).pipe(
      map((response: apiResponse) => {
        if (response.status) {
          const updatedTask = response.data[0];
          this.selectedTask.next(updatedTask);

          // Mevcut görev listesine göre güncelle
          const tasks = this.tasks.getValue() || [];
          const foundedIndex = tasks.findIndex((t: taskResponse) => t.id === updatedTask.id);

          if (foundedIndex !== -1) {
            const updatedTasks = [...tasks];
            updatedTasks[foundedIndex] = updatedTask;
            this.tasks.next(updatedTasks);
          }
        }
        return response;
      }),
      catchError(error => {
        console.error('Error updating task:', error);
        return of({ status: false, message: 'Service error', data: [] });
      })
    );
  }
}
