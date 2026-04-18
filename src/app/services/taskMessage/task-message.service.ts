import { Injectable } from '@angular/core';
import { BehaviorSubject, catchError, map, Observable, of } from 'rxjs';
import { taskMessageRequest, taskMessageResponse } from '../../constants/taskMessage/taskMessage';
import { AuthService } from '../auth/auth.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { apiResponse } from '../../constants/api/api';
import { Environments } from '../../environments/Environments';

@Injectable({
  providedIn: 'root'
})
export class TaskMessageService {

  private token: BehaviorSubject<string | null> = new BehaviorSubject<string | null>(null);
  taskMessages: BehaviorSubject<taskMessageResponse[]> = new BehaviorSubject<taskMessageResponse[]>([]);
  selectedTaskMessage: BehaviorSubject<taskMessageResponse | null> = new BehaviorSubject<taskMessageResponse | null>(null);

  constructor(private authService: AuthService, private http: HttpClient) {
    this.updateToken();
  }

  private updateToken(): void {
    this.token.next(this.authService.getToken());
  }

  getTaskMessages(taskIdObject: any): Observable<apiResponse> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${this.token.value}`,
    });

    return this.http.post<apiResponse>(`${Environments.DataOps}/getMessages`, taskIdObject, { headers }).pipe(
      map(response => {
        let taskMessages = response.data;
        this.taskMessages.next(taskMessages);

        return response;
      }),
      catchError(error => {
        console.error('Error fetching messages:', error);
        this.taskMessages.next([]);
        return of({ status: false, message: 'Server Error', data: [] });
      })
    );
  }

  addTaskMessage(taskMessageRequest: taskMessageRequest): Observable<apiResponse> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${this.token.value}`,
    });

    return this.http.post<apiResponse>(`${Environments.DataOps}/addMessage`, taskMessageRequest, { headers }).pipe(
      map(response => {
        let newMessage = response.data[0];
        let taskMessages = this.taskMessages.getValue() || [];

        taskMessages = [...taskMessages, newMessage];
        this.taskMessages.next(taskMessages);
        return response;
      }),
      catchError(error => {
        console.error('Error fetching messages:', error);
        this.taskMessages.next([]);
        return of({ status: false, message: 'Server Error', data: [] });
      })
    );
  }

}
