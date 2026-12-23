export enum ActionType {
    PROJECT_CREATED = 'project_created',
    PROJECT_DELETED = 'project_deleted',
    TASK_CREATED = 'task_created',
    TASK_UPDATED = 'task_updated',
    TASK_DELETED = 'task_deleted',
    MARKED_TASK_TO_DO = 'marked_task_to_do',
    MARKED_TASK_IN_PROGRESS = 'marked_task_in_progress',
    MARKED_TASK_DONE = 'marked_task_done',
    TASK_PROGRESS_UPDATED = 'task_progress_updated',
    MEMBER_ADDED = 'member_added',
    MEMBER_REMOVED = 'member_removed'
}