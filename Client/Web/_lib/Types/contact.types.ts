export type ContactSubmission = {
  id: string
  name: string
  email: string
  subject: string | null
  message: string
  created_at: string
}

export type createContactSubmissionDTO = Pick<
  ContactSubmission,
  "name" | "email" | "message"
> &
  Partial<Pick<ContactSubmission, "subject">>
