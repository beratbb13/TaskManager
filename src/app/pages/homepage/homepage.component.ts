import { Component, inject, OnInit } from '@angular/core';
import { TaskService } from '../../services/task/task.service';
import { taskRequest, taskResponse } from '../../constants/task/task';
import { HeaderComponent } from '../../layout/header/header.component';
import { MatCardModule } from '@angular/material/card';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatInputModule } from '@angular/material/input';
import { MatDividerModule } from '@angular/material/divider';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CommonModule, DatePipe } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { PriorityService } from '../../services/priority/priority.service';
import { StatuService } from '../../services/status/statu.service';
import { priority } from '../../constants/priority/priority';
import { statu } from '../../constants/statu/statu';
import { SnackbarService } from '../../services/snackbar/snackbar.service';
import { taskMessageResponse } from '../../constants/taskMessage/taskMessage';
import { MatDialog } from '@angular/material/dialog';
import { MessageFormComponent } from '../../components/message-form/message-form.component';
import { TaskMessageService } from '../../services/taskMessage/task-message.service';
import { FileService } from '../../services/file/file.service';
import { catchError, filter, map, of, switchMap } from 'rxjs';
import { MessageDetailComponent } from '../../components/message-detail/message-detail.component';
import { CdkAccordionModule } from '@angular/cdk/accordion';
import { UserService } from '../../services/user/user.service';

@Component({
  selector: 'app-homepage',
  standalone: true,
  imports: [HeaderComponent, DatePipe, MatCardModule, MatGridListModule, MatProgressSpinnerModule,
    MatDividerModule, MatButtonModule, MatSelectModule, MatAutocompleteModule, MatIconModule, MatFormFieldModule, MatTabsModule, CdkAccordionModule, MatInputModule, CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './homepage.component.html',
  styleUrls: ['./homepage.component.scss'] // Fixed typo from styleUrl to styleUrls
})
export class HomepageComponent implements OnInit {

  taskForm!: FormGroup;
  snackBar = inject(MatSnackBar);
  private dialog: MatDialog = inject(MatDialog);
  expandedIndex = 0;
  users: any[] = [];
  tasks: taskResponse[] = [];
  filteredTasks: taskResponse[] = [];
  selectedTask: taskResponse | null = null;

  selectedTaskMessages: taskMessageResponse[] = [];
  selectedTaskMessageArray: taskMessageResponse[] = [];

  priorities: priority[] = [];
  status: statu[] = [];
  isLoading: boolean = false;

  constructor(private fb: FormBuilder, private taskService: TaskService, private userService: UserService, private taskMessageService: TaskMessageService, private priorityService: PriorityService,
    private statuService: StatuService, private snackbarService: SnackbarService, private fileService: FileService) {
    this.taskForm = this.fb.group({
      subject: [''],
      assignee: [''],
      priority: [0],
      status: [0],
      description: ['']
    });

    this.taskService.uniqueUsers.asObservable().subscribe(users => {
      if (users) {
        this.users = users;
      }
    })
  }

  ngOnInit(): void {
    this.priorityService.getPriorities().subscribe(res => { });
    this.statuService.getStatus().subscribe(res => { });

    this.getTasks();

    this.taskService.selectedTask.asObservable().subscribe((task) => {
      this.selectedTask = task;
      this.getSelectedTaskMessages();
      this.patchValues();
    });

    this.priorityService.priorities.asObservable().subscribe(priorities => {
      if (priorities)
        this.priorities = priorities
    });

    this.statuService.status.asObservable().subscribe(status => {
      if (status)
        this.status = status;
    });
  }

  filterByRadios($event: string) {
    let tasks = this.taskService.tasks.getValue();
    let currentUser = this.userService.currentUser.getValue();
    if (tasks) {
      switch ($event) {
        case '1':
          this.filteredTasks = tasks;
          break;
        case '2':
          this.filteredTasks = tasks.filter(task => task.creator == currentUser.email);
          break;
        case '3':
          this.filteredTasks = tasks.filter(task => task.assignee == currentUser.email);
          break;
        default:
          this.filteredTasks = tasks;
          break;
      }
    }
  }

  filterBySearchBar($event: string) {
    let value = $event.toLocaleLowerCase();

    const fieldsToSearch = ['assignee', 'creator', 'description', 'subject'];

    this.filteredTasks = this.tasks.filter((task: taskResponse) =>
      fieldsToSearch.some((field) =>
        (task[field as keyof taskResponse] as string).toLocaleLowerCase().includes(value)
      )
    );
  }

  patchValues() {
    if (this.selectedTask) {
      this.taskForm.patchValue({
        subject: this.selectedTask.subject || '',
        assignee: this.selectedTask.assignee || '',
        priority: this.selectedTask.priority || 0,
        status: this.selectedTask.status || 0,
        description: this.selectedTask.description || ''
      });
    } else {
      this.taskForm.reset(); // Reset the form if no task is selected
    }
  }

  getTasks() {
    this.taskService.getTasks().subscribe(data => {
      if (data) {
        /*this.tasks = data; // Assuming response.data contains the task list
        this.filteredTasks = this.tasks; // Initially set filtered tasks to all tasks*/

        this.taskService.tasks.asObservable().subscribe((tasks) => {
          if (tasks) {
            this.tasks = tasks;
            this.filteredTasks = this.tasks;
          }
        })
      }
    });
  }

  getSelectedTaskMessages() {
    this.taskMessageService.getTaskMessages({ id: this.selectedTask?.id }).subscribe(response => {
      if (response.status) {
        this.selectedTaskMessages = response.data;
        this.selectedTaskMessageArray = this.organizeMessages(response.data);
      }
    });
  }

  organizeMessages(messages: taskMessageResponse[]): taskMessageResponse[] {
    const nonReplied = messages.filter(data => data.reply_to === null);
    const replied = messages.filter(data => data.reply_to !== null);

    nonReplied.forEach((message: any) => {
      message['taskMessageResponse'] = replied.filter(reply => reply.reply_to === message.id);
    });

    return nonReplied as taskMessageResponse[];
  }

  onTaskSelected(task: taskResponse) {
    if (this.selectedTask) {
      if (this.selectedTask.id != task.id)
        this.taskService.selectedTask.next(task);
    } else {
      this.taskService.selectedTask.next(task);
    }
  }

  saveTask(): void {
    if (this.selectedTask) {
      const updatedTask: taskResponse = {
        ...this.selectedTask,
        ...this.taskForm.value // Spread the form values into the task object
      };
      this.taskService.updateTask(updatedTask).subscribe(response => {
        this.snackbarService.openSnackBar(response.message)
      });
    }
  }

  cancelEdit(): void {
    this.patchValues(); // Reset the form values to the selected task
  }

  addTask($event: taskRequest) {
    this.isLoading = true;
    let willBeAddedTask: taskRequest = $event;
    if (willBeAddedTask != null) {
      this.taskService.addTask(willBeAddedTask).subscribe(apiResponse => {
        this.snackbarService.openSnackBar(apiResponse.message, apiResponse.status == true ? 'green' : '');
        this.isLoading = false;
      });
    }
  }

  openAddMessageForm() {
    let nonRepliedMessages = this.selectedTaskMessages.filter(message => message.reply_to == null);

    const dialogRef = this.dialog.open(MessageFormComponent, {
      data: nonRepliedMessages,
      width: '70%',
      height: '90%'
    });

    dialogRef.afterClosed().pipe(
      filter(result => !!result), // sadece sonuç varsa işlemi devam ettir
      switchMap(formValues => {
        this.isLoading = true;
        return this.fileService.addFile().pipe(
          map(apiResponse => {
            if (apiResponse.status == true) {
              let attachmentUrl = '';
              if (apiResponse.data.length > 0)
                attachmentUrl = apiResponse.data[0].attachment_url;

              formValues['attachment_url'] = attachmentUrl;
              formValues['task_id'] = this.selectedTask?.id;
              return this.taskMessageService.addTaskMessage(formValues); // Observable döndürüyor
            } else {
              throw new Error('File upload failed'); // hata durumunda hata fırlat
            }
          }),
          switchMap(taskMessageResponse => taskMessageResponse), // Observable'ı düzleştir
          catchError(error => {
            this.snackbarService.openSnackBar('Error uploading file: ' + error.message);
            this.isLoading = false;
            return of(null); // hatayı yakala ve null döndür  
          })
        );
      }),
      filter(response => !!response) // response null değilse devam et
    ).subscribe({
      next: response => {
        // response artık apiResponse türünde olmalı
        this.snackbarService.openSnackBar(response.message);
        this.isLoading = false;
        let taskMessages = this.taskMessageService.taskMessages.getValue();
        this.selectedTaskMessageArray = this.organizeMessages(taskMessages);
      },
      error: error => {
        console.error('Error adding task message:', error);
        this.isLoading = false;
      }
    });
  }

  showMessageDetailDialog(event: MouseEvent, message: taskMessageResponse) {
    event.stopPropagation();
    const dialogRef = this.dialog.open(MessageDetailComponent, {
      data: message,
      /*width: '70%',
      height: '90%'*/
    });

    dialogRef.afterClosed().pipe().subscribe(res => console.log(res));
  }

  onExpandButtonClick(event: MouseEvent, accordionItem: any): void {
    event.stopPropagation();
    accordionItem.toggle();
  }

}