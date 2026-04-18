import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import {
  MatDialogModule,
  MatDialogRef,
  MAT_DIALOG_DATA,
} from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { CommonModule } from '@angular/common';
import { priority } from '../../constants/priority/priority';
import { PriorityService } from '../../services/priority/priority.service';
import { taskMessageRequest, taskMessageResponse } from '../../constants/taskMessage/taskMessage';
import { attachType } from '../../constants/attach/attach';
import { FileService } from '../../services/file/file.service';
import { UserService } from '../../services/user/user.service';

@Component({
  selector: 'app-message-form',
  standalone: true,
  imports: [MatDialogModule, MatFormFieldModule, MatSelectModule, MatAutocompleteModule, MatIconModule,
    MatDividerModule, MatInputModule, CommonModule, FormsModule, ReactiveFormsModule, MatButtonModule,],
  templateUrl: './message-form.component.html',
  styleUrl: './message-form.component.scss'
})
export class MessageFormComponent {

  readonly dialogRef = inject(MatDialogRef<MessageFormComponent>);
  messageForm!: FormGroup;
  readonly messages: taskMessageResponse[] = inject(MAT_DIALOG_DATA);

  attach_types: attachType[] = [
    { id: 1, name: 'Image', acceptedFormats: ['.jpg', '.jpeg', '.png', '.gif'] },
    { id: 2, name: 'Video', acceptedFormats: ['.mp4', '.avi', '.mov', '.mkv'] },
    { id: 3, name: 'Excel', acceptedFormats: ['.xls', '.xlsx', '.csv'] },
    { id: 4, name: 'Pdf', acceptedFormats: ['.pdf'] },
    { id: 5, name: 'Word', acceptedFormats: ['.doc', '.docx'] },
  ];

  message_types: any[] = [
    { id: 1, name: 'Bilgi', icon: 'info', color: 'blue' },
    { id: 2, name: 'Uyarı', icon: 'warning', color: 'orange' },
    { id: 3, name: 'Hata', icon: 'error', color: 'red' },
    { id: 4, name: 'Başarı', icon: 'check_circle', color: 'green' }
  ];

  priorities: priority[] = [];
  selectedFile: any;

  constructor(private fb: FormBuilder, private userService: UserService, private priorityService: PriorityService, private fileService: FileService) {
    let currentUser = this.userService.currentUser.getValue();

    this.messageForm = this.fb.group({
      message: ['', [Validators.required]],
      message_type: ['', [Validators.required]],
      priority: ['', [Validators.required]],
      reply_to: [null],
      attach_type: [0],
      attach_name: [''],
      creator: [currentUser.email],
    });

    this.priorityService.priorities.asObservable().subscribe(priorities => {
      if (priorities) this.priorities = priorities;
    });
  }

  getAcceptedFormats(): string {
    const selectedType = this.attach_types.find(
      attach => attach.id === this.messageForm.get('attach_type')?.value
    );
    return selectedType ? selectedType.acceptedFormats.join(',') : '';
  }

  onFileSelected(event: Event): void {
    const fileInput = event.target as HTMLInputElement;
    if (fileInput && fileInput.files && fileInput.files.length > 0) {
      const file = fileInput.files[0];
      this.messageForm.patchValue({ 'attach_name': file.name });
      this.fileService.selectedFile.next(file); // Dosyayı BehaviorSubject'e ayarlayın
    }
  }

  onSubmit() {
    if (this.messageForm.valid) {
      const message: taskMessageRequest = this.messageForm.value;
      this.dialogRef.close(message);
    }
  }

  onNoClick() {
    this.dialogRef.close();
  }
}