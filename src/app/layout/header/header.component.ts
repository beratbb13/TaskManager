import { CommonModule } from '@angular/common';
import { Component, EventEmitter, inject, Output } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { DialogComponent } from '../../components/dialog/dialog.component';
import { taskRequest } from '../../constants/task/task';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss'
})
export class HeaderComponent {

  @Output() searchBarEvent = new EventEmitter<string>();
  @Output() radioButtonsEvent = new EventEmitter<string>();
  @Output() taskData = new EventEmitter<taskRequest>();

  private dialog: MatDialog = inject(MatDialog);
  searchBar: string = '';
  selectedRadioButton: string = '1';

  onRadioChange($event: string) {
    this.radioButtonsEvent.emit($event);
  }

  onSearchBarChange($event: KeyboardEvent) {
    if ($event.key === 'Enter') {
      this.searchBarEmit();
    } else if ($event.key === 'Backspace' && this.searchBar.length === 0) {
      this.searchBarEmit();
    }
  }

  searchBarEmit() {
    this.searchBarEvent.emit(this.searchBar);
  }

  openDialog() {
    const dialogRef = this.dialog.open(DialogComponent, {
      data: {},
      width: '70%',
      height: '90%'
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.taskData.emit(result);
      }
    });
  }
}