import { buildUniqueValue } from '../utils/random.util';

export type TaskData = {
  name: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
};

export function buildTaskData(prefix = 'task'): TaskData {
  const uniqueName = buildUniqueValue(prefix);

  return {
    name: uniqueName,
    description: `Description for ${uniqueName}`,
    priority: 'medium',
  };
}

export const sampleTaskData: TaskData = {
  name: 'sample-task-demo',
  description: 'Sample task data for UI and API automation scenarios.',
  priority: 'high',
};
