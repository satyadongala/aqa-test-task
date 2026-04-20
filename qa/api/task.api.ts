import { expect } from '@playwright/test';

import { ApiClient } from './apiClient';

export type ProjectDto = {
  id: number;
  title: string;
};

export type TaskDto = {
  id: number;
  title: string;
  project_id: number;
};

export class TaskApi {
  constructor(private readonly apiClient: ApiClient) { }

  async getInboxProjectId(): Promise<number> {
    let page = 1;
    const perPage = 50;

    while (true) {
      const response = await this.apiClient.get(
        `/api/v1/projects?page=${page}&per_page=${perPage}`,
        true,
      );
      const projects = (await response.json()) as ProjectDto[];

      const inboxProject = projects.find(project => project.title === 'Inbox');
      if (inboxProject) {
        return inboxProject.id;
      }

      // No more pages
      if (projects.length < perPage) {
        break;
      }
      page++;
    }

    throw new Error('Inbox project not found across all pages');
  }

  async createTask(title: string, projectId?: number): Promise<TaskDto> {
    const resolvedProjectId = projectId ?? (await this.getInboxProjectId());
    const response = await this.apiClient.put(`/api/v1/projects/${resolvedProjectId}/tasks`, { title }, true);
    return (await response.json()) as TaskDto;
  }

  async findTaskByTitle(title: string, projectId?: number): Promise<TaskDto | undefined> {
    const resolvedProjectId = projectId ?? (await this.getInboxProjectId());
    const response = await this.apiClient.get(`/api/v1/projects/${resolvedProjectId}/tasks`, true);
    const tasks = (await response.json()) as TaskDto[];
    return tasks.find(task => task.title === title);
  }

  async deleteTask(taskId: number): Promise<void> {
    await this.apiClient.delete(`/api/v1/tasks/${taskId}`, true);
  }
}
