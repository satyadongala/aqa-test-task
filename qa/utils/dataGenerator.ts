export type UserData = {
  username: string;
  email: string;
  password: string;
};

export class DataGenerator {
  private static unique(prefix: string): string {
    const timestamp = new Date().toISOString().replace(/[-:.TZ]/g, '');
    const random = Math.random().toString(36).slice(2, 8);
    return `${prefix}_${timestamp}_${random}`.toLowerCase();
  }

  static generateUser(prefix = 'qauser'): UserData {
    const identity = this.unique(prefix);

    return {
      username: identity,
      email: `${identity}@example.com`,
      password: 'Test12345!',
    };
  }

  static generateProjectName(prefix = 'project'): string {
    return this.unique(prefix);
  }

  static generateTaskName(prefix = 'task'): string {
    return this.unique(prefix);
  }

  static generateListName(prefix = 'list'): string {
    return this.unique(prefix);
  }

  static generateTeamName(prefix = 'team'): string {
    return this.unique(prefix);
  }
}
