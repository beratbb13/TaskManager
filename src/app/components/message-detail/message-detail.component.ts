import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDividerModule } from '@angular/material/divider';
import { MatCardModule } from '@angular/material/card';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { FileService } from '../../services/file/file.service';
import { MatButtonModule } from '@angular/material/button';
import { taskMessageResponse } from '../../constants/taskMessage/taskMessage';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
  selector: 'app-message-detail',
  templateUrl: './message-detail.component.html',
  styleUrls: ['./message-detail.component.scss'],
  standalone: true,
  imports: [MatDividerModule, MatCardModule, FormsModule, ReactiveFormsModule, CommonModule, MatFormFieldModule, MatIconModule, MatButtonModule, MatTooltipModule]
})
export class MessageDetailComponent {
  readonly dialogRef = inject(MatDialogRef<MessageDetailComponent>);
  readonly data: taskMessageResponse = inject(MAT_DIALOG_DATA);
  replyForm: FormGroup;
  openReplyForm = false;

  constructor(private fb: FormBuilder, private fileService: FileService) {
    this.replyForm = this.fb.group({
      replyMessage: ['', Validators.required]
    });
  }

  downloadAttachment(message: taskMessageResponse) {
    this.fileService.getFile(message.id, message.attachment_url, message.attachment_type).subscribe(response => { });
  }

  close() {
    this.dialogRef.close();
  }

  submitReply() {
    if (this.replyForm.valid) {
      const replyMessage = this.replyForm.get('replyMessage')?.value;
      this.replyForm.reset();
      this.openReplyForm = false;
    }
  }

  getAttachmentType(url: string): string {
    const extension = url.split('.').pop()?.toLowerCase();
    if (!extension) return '';
    if (['jpg', 'jpeg', 'png', 'gif'].includes(extension)) return 'image';
    if (['mp4', 'webm', 'ogg'].includes(extension)) return 'video';
    if (extension === 'pdf') return 'pdf';
    if (['doc', 'docx'].includes(extension)) return 'word';
    if (['xls', 'xlsx'].includes(extension)) return 'excel';
    return '';
  }

  showMessage(message: taskMessageResponse) {
  }
}
