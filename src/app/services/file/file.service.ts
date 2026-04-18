import { Injectable } from '@angular/core';
import { BehaviorSubject, catchError, map, of } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { apiResponse } from '../../constants/api/api';
import { Environments } from '../../environments/Environments';

@Injectable({
  providedIn: 'root'
})
export class FileService {

  private token: BehaviorSubject<string | null> = new BehaviorSubject<string | null>(null);
  selectedFile: BehaviorSubject<File | null> = new BehaviorSubject<File | null>(null);

  constructor(private authService: AuthService, private http: HttpClient) {
    this.updateToken();
  }

  private updateToken(): void {
    this.token.next(this.authService.getToken());
  }

  addFile() {
    const file = this.selectedFile.getValue();
    if (!file) {
      //console.error('No file selected');
      return of({ status: true, message: 'No file selected', data: [] });
    }

    const formData = new FormData();
    formData.append('file', file);

    const headers = new HttpHeaders({
      'Authorization': `Bearer ${this.token.value}`,
      // 'Content-Type': 'multipart/form-data' // Content-Type ayarlamayın, tarayıcı otomatik olarak ayarlayacak
    });

    return this.http.post<apiResponse>(`${Environments.DataOps}/upload`, formData, { headers }).pipe(
      map(response => {
        return response;
      }),
      catchError(error => {
        console.error('Error uploading file:', error);
        return of({ status: false, message: 'Server Error', data: [] });
      })
    );
  }

  getFile(id: number, attachment_url: string, attachment_type: number) {
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${this.token.value}`
    });

    return this.http.post(`${Environments.DataOps}/getFile`,
      { id, attachment_url, attachment_type },
      { headers, responseType: 'blob' }  // Set responseType here instead of headers
    ).pipe(
      map(blob => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = attachment_url;  // Set the file name for download
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      }),
      catchError(error => {
        console.error('Error getting file:', error);
        return of(null);
      })
    );
  }


}
