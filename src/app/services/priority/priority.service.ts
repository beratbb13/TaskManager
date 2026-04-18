import { Injectable } from '@angular/core';
import { BehaviorSubject, catchError, map, Observable, of } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { priority } from '../../constants/priority/priority';
import { apiResponse } from '../../constants/api/api';
import { Environments } from '../../environments/Environments';

@Injectable({
  providedIn: 'root'
})
export class PriorityService {

  private token: BehaviorSubject<string | null> = new BehaviorSubject<string | null>(null);
  priorities: BehaviorSubject<priority[] | null> = new BehaviorSubject<priority[] | null>(null);

  constructor(private authService: AuthService, private http: HttpClient) {
    this.updateToken();
  }

  private updateToken(): void {
    this.token.next(this.authService.getToken());
  }

  getPriorities(): Observable<priority[]> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${this.token.value}`,
    });

    return this.http.get<apiResponse>(`${Environments.DataOps}/getPriorities`, { headers }).pipe(
      map(response => {
        this.priorities.next(response.data);
        return response.data;
      }),
      catchError(error => {
        console.error('Error fetching tasks:', error);
        this.priorities.next(null); // Reset tasks on error
        return of([]); // Return an observable of null in case of error
      })
    );
  }

}