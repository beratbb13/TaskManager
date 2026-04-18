import { DOCUMENT } from '@angular/common';
import { Inject, Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  constructor(@Inject(DOCUMENT) private document: Document) { }

  getToken(): string | null {
    const localStorage = this.document.defaultView?.localStorage;
    return localStorage ? localStorage.getItem('token') : null;
  }

  getUser(): object | null {
    const localStorage = this.document.defaultView?.localStorage;
    return localStorage ? JSON.parse(localStorage.getItem('user') || '') : null
  }
}
