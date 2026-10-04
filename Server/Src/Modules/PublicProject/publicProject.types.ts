export type PublicProject = {
  id: string;
  name: string;
  public_tagline: string | null;
  photo_url: string | null;
  public_url: string | null;
  public_category: string | null;
  display_order: number | null;
  featured: boolean;
};

export interface PublicProjectRepository {
  getPublishedProjects: () => Promise<PublicProject[]>;
}

export interface PublicProjectService {
  getPublishedProjects: () => Promise<PublicProject[]>;
}
