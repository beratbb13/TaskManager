import { inject, Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { SnackBarComponent } from '../../components/snack-bar/snack-bar.component';

@Injectable({
  providedIn: 'root'
})
export class SnackbarService {

  snackBar = inject(MatSnackBar);

  openSnackBar(message: string, backgroundColor: string = 'green') {
    const panelClass = backgroundColor === 'green' ? 'success-snackbar' : 'error-snackbar';

    this.snackBar.openFromComponent(SnackBarComponent, {
      data: message,
      duration: 5000,
      horizontalPosition: 'end',
      verticalPosition: 'top',
      panelClass: [panelClass]
    });
  }
}
