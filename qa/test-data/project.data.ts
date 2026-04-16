import { buildUniqueValue } from '../utils/random.util';

export function buildProjectTitle(prefix = 'project'): string {
  return buildUniqueValue(prefix);
}
