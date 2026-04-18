export interface taskResponse {
    id: number;
    creator: string;
    assignee: string;
    subject: string;
    description: string;
    priority: string;
    status: string;
    createddate: Date;
    updateddate: Date;
}

export interface taskRequest {
    id?: number;
    creator: string;
    assignee: string;
    subject: string;
    description: string;
    priority: string;
    status: string;
    createddate: Date;
    updateddate?: Date;
}
