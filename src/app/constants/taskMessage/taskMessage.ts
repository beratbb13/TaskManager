export interface taskMessageResponse {
    id: number,
    task_id: number,
    creator: string,
    message: string,
    createddate: Date,
    updateddate: Date,
    message_type: number,
    attachment_url: string,
    attachment_type: number,
    attachment_name: string,
    reply_to: number,
    priority: number,
    taskMessageResponse?: taskMessageResponse[]
}

export interface taskMessageRequest {
    task_id: number,
    creator: string,
    message: string,
    message_type: number,
    attachment_url: string,
    attachment_name: string,
    reply_to: number,
    priority: number
} 
