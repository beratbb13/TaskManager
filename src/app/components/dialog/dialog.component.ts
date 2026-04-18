import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import {
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { taskRequest } from '../../constants/task/task';
import { PriorityService } from '../../services/priority/priority.service';
import { StatuService } from '../../services/status/statu.service';
import { TaskService } from '../../services/task/task.service';
import { priority } from '../../constants/priority/priority';
import { statu } from '../../constants/statu/statu';
import { UserService } from '../../services/user/user.service';

@Component({
  selector: 'app-dialog',
  standalone: true,
  imports: [MatDialogModule, MatFormFieldModule, MatSelectModule, MatAutocompleteModule, MatIconModule, MatDividerModule, MatInputModule, CommonModule, FormsModule, ReactiveFormsModule, MatButtonModule],
  templateUrl: './dialog.component.html',
  styleUrls: ['./dialog.component.scss']
})
export class DialogComponent {

  users: string[] = [];
  newAssignee: string = '';
  priorities: priority[] = [];
  status: statu[] = [];

  readonly dialogRef = inject(MatDialogRef<DialogComponent>);
  //readonly data = inject<any>(MAT_DIALOG_DATA);

  taskForm!: FormGroup;

  constructor(private fb: FormBuilder, private taskService: TaskService, private userService: UserService, private priorityService: PriorityService, private statuService: StatuService) {
    let currentUser = this.userService.currentUser.getValue();

    this.taskForm = this.fb.group({
      creator: [currentUser.email, Validators.required],
      assignee: ['', Validators.required],
      subject: ['', Validators.required],
      description: ['', Validators.required],
      priority: ['', Validators.required],
      status: ['', Validators.required],
      createddate: [new Date(), Validators.required],
    });

    this.taskService.uniqueUsers.asObservable().subscribe(users => {
      if (users) {
        this.users = users;
      }
    })

    this.priorityService.priorities.asObservable().subscribe(priorities => {
      if (priorities)
        this.priorities = priorities
    });

    this.statuService.status.asObservable().subscribe(status => {
      if (status)
        this.status = status;
    });
  }

  onNewAssigneeChange() {
    const currentAssignees = this.taskForm.get('assignee')?.value || [];
    if (this.newAssignee && !currentAssignees.includes(this.newAssignee)) {
      this.taskForm.patchValue({
        assignee: [...currentAssignees, this.newAssignee]
      });
    }
  }

  onNoClick(): void {
    this.dialogRef.close();
  }

  onSubmit(): void {
    if (this.taskForm.valid) {
      const task: taskRequest = this.taskForm.value;
      this.dialogRef.close(task);
    }
  }
}
