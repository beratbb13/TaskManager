import { Injectable } from '@angular/core';
import { AuthService } from '../auth/auth.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { statu } from '../../constants/statu/statu';
import { BehaviorSubject, catchError, map, Observable, of } from 'rxjs';
import { Environments } from '../../environments/Environments';
import { apiResponse } from '../../constants/api/api';

@Injectable({
  providedIn: 'root'
})
export class StatuService {

  private token: BehaviorSubject<string | null> = new BehaviorSubject<string | null>(null);
  status: BehaviorSubject<statu[] | null> = new BehaviorSubject<statu[] | null>(null);

  constructor(private authService: AuthService, private http: HttpClient) {
    this.updateToken();
  }

  private updateToken(): void {
    this.token.next(this.authService.getToken());
  }

  getStatus(): Observable<statu[]> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${this.token.value}`,
    });

    return this.http.get<apiResponse>(`${Environments.DataOps}/getStatus`, { headers }).pipe(
      map(response => {
        this.status.next(response.data);
        return response.data;
      }),
      catchError(error => {
        console.error('Error fetching tasks:', error);
        this.status.next(null); // Reset tasks on error
        return of([]); // Return an observable of null in case of error
      })
    );
  }

}
