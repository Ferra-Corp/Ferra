export type ContactSubmission = {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  created_at: string;
};

export type createContactSubmissionDTO = Pick<
  ContactSubmission,
  "name" | "email" | "message"
> &
  Partial<Pick<ContactSubmission, "subject">>;

export interface ContactSubmissionRepository {
  createSubmission: (
    details: createContactSubmissionDTO,
  ) => Promise<ContactSubmission>;
  getSubmission: (submissionId: string) => Promise<ContactSubmission | null>;
  getSubmissions: () => Promise<ContactSubmission[]>;
}

export interface ContactSubmissionService {
  createSubmission: (
    details: createContactSubmissionDTO,
  ) => Promise<ContactSubmission>;
  getSubmission: (submissionId: string) => Promise<ContactSubmission>;
  getSubmissions: () => Promise<ContactSubmission[]>;
}
