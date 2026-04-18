import { Injectable } from '@angular/core';
import { BehaviorSubject, catchError, map, Observable, of } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { apiResponse } from '../../constants/api/api';
import { Environments } from '../../environments/Environments';
import { loginRequest } from '../../constants/login/login';
import { signupRequest } from '../../constants/signup/signup';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  private token: BehaviorSubject<string | null> = new BehaviorSubject<string | null>(null);
  currentUser: BehaviorSubject<any | null> = new BehaviorSubject<any | null>(null);

  constructor(private authService: AuthService, private http: HttpClient) {
    this.updateToken();
    this.updateCurrentUser();
  }

  private updateToken(): void {
    this.token.next(this.authService.getToken());
  }

  private updateCurrentUser(): void {
    this.currentUser.next(this.authService.getUser());
  }

  login(loginRequest: loginRequest): Observable<apiResponse> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${this.token.value}`,
    });

    return this.http.post<apiResponse>(`${Environments.DataOps}/login`, loginRequest, { headers }).pipe(
      map(response => {
        const user = response.data[0];
        this.currentUser.next(user);

        return response;
      }),
      catchError(error => {
        console.error('Error fetching tasks:', error);
        this.currentUser.next(null);
        return of({ status: false, message: 'Service Error', data: [] });
      })
    );
  }

  signUp(signUpRequest: signupRequest): Observable<apiResponse> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${this.token.value}`,
    });

    return this.http.post<apiResponse>(`${Environments.DataOps}/signup`, signUpRequest, { headers }).pipe(
      map(response => {
        return response;
      }),
      catchError(error => {
        console.error('Error fetching tasks:', error);
        return of({ status: false, message: 'Service Error', data: [] });
      })
    );
  }

}
