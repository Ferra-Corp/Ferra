import {
  PublicProject,
  PublicProjectRepository,
  PublicProjectService,
} from "./publicProject.types";

export class PublicProjectServ implements PublicProjectService {
  constructor(private repo: PublicProjectRepository) {}

  async getPublishedProjects(): Promise<PublicProject[]> {
    try {
      return await this.repo.getPublishedProjects();
    } catch (error) {
      throw error;
    }
  }
}
