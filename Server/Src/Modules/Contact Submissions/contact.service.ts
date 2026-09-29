import { ServiceError } from "../../Utilities/Http";
import {
  ContactSubmission,
  ContactSubmissionRepository,
  ContactSubmissionService,
  createContactSubmissionDTO,
} from "./contact.types";

const requiredCreateFields: (keyof createContactSubmissionDTO)[] = [
  "name",
  "email",
  "message",
];

export class ContactSubmissionServ implements ContactSubmissionService {
  constructor(private repo: ContactSubmissionRepository) {}

  async createSubmission(
    details: createContactSubmissionDTO,
  ): Promise<ContactSubmission> {
    try {
      if (!details)
        throw new ServiceError("Submission details must be provided", 400);

      for (let key of requiredCreateFields) {
        const value = details[key];

        if (value == null || value == undefined)
          throw new ServiceError(`${key} has an invalid value`, 400);
      }

      return await this.repo.createSubmission(details);
    } catch (error) {
      throw error;
    }
  }

  async getSubmission(submissionId: string): Promise<ContactSubmission> {
    try {
      if (!submissionId)
        throw new ServiceError("Submission id must be provided", 400);

      const submission = await this.repo.getSubmission(submissionId);

      if (!submission) throw new ServiceError("Submission not found", 404);

      return submission;
    } catch (error) {
      throw error;
    }
  }

  async getSubmissions(): Promise<ContactSubmission[]> {
    try {
      return await this.repo.getSubmissions();
    } catch (error) {
      throw error;
    }
  }
}
