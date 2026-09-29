export type TeamMember = {
  id: string;
  user_id: string | null;
  full_name: string;
  job_title: string;
  bio: string | null;
  photo_url: string | null;
  linkedin_url: string | null;
  display_order: number | null;
  is_published: boolean;
  created_at: string;
  updated_at: string | null;
};

export type createTeamMemberDTO = Pick<TeamMember, "full_name" | "job_title"> &
  Partial<
    Pick<
      TeamMember,
      | "user_id"
      | "bio"
      | "photo_url"
      | "linkedin_url"
      | "display_order"
      | "is_published"
    >
  >;
export type updateTeamMemberDTO = Partial<createTeamMemberDTO>;

export type TeamMemberFilters = {
  is_published?: boolean;
};

export interface TeamRepository {
  createTeamMember: (details: createTeamMemberDTO) => Promise<TeamMember>;
  editTeamMember: (
    teamMemberId: string,
    details: updateTeamMemberDTO,
  ) => Promise<TeamMember>;
  getTeamMember: (teamMemberId: string) => Promise<TeamMember | null>;
  getTeamMembers: (filters?: TeamMemberFilters) => Promise<TeamMember[]>;
  deleteTeamMember: (teamMemberId: string) => Promise<void>;
}

export interface TeamService {
  createTeamMember: (
    details: createTeamMemberDTO,
    actingUserId: string,
  ) => Promise<TeamMember>;
  editTeamMember: (
    teamMemberId: string,
    details: updateTeamMemberDTO,
    actingUserId: string,
  ) => Promise<TeamMember>;
  getTeamMember: (teamMemberId: string) => Promise<TeamMember>;
  getTeamMembers: (filters?: TeamMemberFilters) => Promise<TeamMember[]>;
  deleteTeamMember: (
    teamMemberId: string,
    actingUserId: string,
  ) => Promise<void>;
}
