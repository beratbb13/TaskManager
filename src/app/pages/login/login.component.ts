import { CommonModule } from '@angular/common';
import { Component, inject, Input } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTabsModule } from '@angular/material/tabs';
import { UserService } from '../../services/user/user.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { SnackbarService } from '../../services/snackbar/snackbar.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, CommonModule, MatTabsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {

  loginForm!: FormGroup;
  signUpForm!: FormGroup;  // Sign Up form
  @Input() error: string | null = null;
  snackBar = inject(MatSnackBar);

  constructor(private fb: FormBuilder, private router: Router, private userService: UserService, private snackbarService: SnackbarService) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });

    // Initialize sign up form
    this.signUpForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      firstname: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(25)]],
      lastname: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(25)]],
    });
  }

  onSubmit() {
    if (this.loginForm.valid) {
      let formValues = this.loginForm.value;

      this.userService.login(formValues).subscribe(response => {
        this.snackbarService.openSnackBar(response.message, response.status == true ? 'green' : 'red');
        if (response.status) {
          this.router.navigate(['/homepage']);
        }
      });
    } else {
    }
  }

  onSignUp() {
    if (this.signUpForm.valid) {
      let signUpValues = this.signUpForm.value;

      this.userService.signUp(signUpValues).subscribe(response => {
        this.snackbarService.openSnackBar(response.message, response.status == true ? 'green' : 'red');
      });
    } else {
    }
  }
}
