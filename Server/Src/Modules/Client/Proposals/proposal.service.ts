import { recordAudit } from "../../Audit/audit.instance";
import { ServiceError } from "../../../Utilities/Http";
import {
  destroyCloudinaryAsset,
  verifyCloudinaryAsset,
} from "../../../Utilities/Cloudinary";
import {
  Proposal,
  ProposalFilters,
  ProposalRepository,
  ProposalService,
  createProposalDTO,
  updateProposalDTO,
} from "./proposal.types";

const requiredCreateFields: (keyof createProposalDTO)[] = ["client_id", "title"];

const editableFields: (keyof updateProposalDTO)[] = [
  "project_id",
  "title",
  "description",
  "scope_of_work",
  "investment",
  "value",
  "currency",
  "valid_until",
  "status",
  "document_url",
];

function isForeignKeyViolation(error: unknown): boolean {
  return (
    typeof error == "object" && error != null && (error as any).code == "23503"
  );
}

export class ProposalServ implements ProposalService {
  constructor(private repo: ProposalRepository) {}

  async createProposal(
    details: createProposalDTO,
    actingUserId: string,
  ): Promise<Proposal> {
    try {
      if (!details)
        throw new ServiceError("Proposal details must be provided", 400);

      for (let key of requiredCreateFields) {
        const value = details[key];

        if (value == null || value == undefined)
          throw new ServiceError(`${key} has an invalid value`, 400);
      }

      if (details.document_url) {
        const isValidAsset = await verifyCloudinaryAsset(details.document_url);

        if (!isValidAsset)
          throw new ServiceError(
            "document_url does not reference a valid Cloudinary asset",
            400,
          );
      }

      const newProposal = await this.repo.createProposal(details);

      await recordAudit({
        entity_type: "proposal",
        entity_id: newProposal.id,
        action: "create",
        user_id: actingUserId,
        new_values: newProposal,
      });

      return newProposal;
    } catch (error) {
      if (isForeignKeyViolation(error))
        throw new ServiceError(
          "client_id, project_id, or currency does not reference a real record",
          400,
        );

      throw error;
    }
  }

  async editProposal(
    proposalId: string,
    details: updateProposalDTO,
    actingUserId: string,
  ): Promise<Proposal> {
    try {
      if (!proposalId || !details)
        throw new ServiceError(
          "Proposal id and new proposal details must be provided",
          400,
        );

      let filteredDetails: Record<string, any> = {};

      for (let key of editableFields) {
        const value = details[key];

        if (value == undefined || value == null) continue;

        filteredDetails[key] = value;
      }

      if (Object.keys(filteredDetails).length <= 0)
        return await this.getProposal(proposalId);

      if (filteredDetails.document_url) {
        const isValidAsset = await verifyCloudinaryAsset(
          filteredDetails.document_url,
        );

        if (!isValidAsset)
          throw new ServiceError(
            "document_url does not reference a valid Cloudinary asset",
            400,
          );
      }

      const currentProposal = await this.repo.getProposal(proposalId);

      if (!currentProposal) throw new ServiceError("Proposal not found", 404);

      const updatedProposal = await this.repo.editProposal(
        proposalId,
        filteredDetails as updateProposalDTO,
      );

      if (
        filteredDetails.document_url &&
        currentProposal.document_url &&
        filteredDetails.document_url != currentProposal.document_url
      )
        await destroyCloudinaryAsset(currentProposal.document_url);

      await recordAudit({
        entity_type: "proposal",
        entity_id: proposalId,
        action: "update",
        user_id: actingUserId,
        old_values: currentProposal,
        new_values: filteredDetails,
      });

      return updatedProposal;
    } catch (error) {
      if (isForeignKeyViolation(error))
        throw new ServiceError(
          "client_id, project_id, or currency does not reference a real record",
          400,
        );

      throw error;
    }
  }

  async getProposal(proposalId: string): Promise<Proposal> {
    try {
      if (!proposalId)
        throw new ServiceError("Proposal id must be provided", 400);

      const proposal = await this.repo.getProposal(proposalId);

      if (!proposal) throw new ServiceError("Proposal not found", 404);

      return proposal;
    } catch (error) {
      throw error;
    }
  }

  async getProposals(filters?: ProposalFilters): Promise<Proposal[]> {
    try {
      return await this.repo.getProposals(filters);
    } catch (error) {
      throw error;
    }
  }

  async deleteProposal(
    proposalId: string,
    actingUserId: string,
  ): Promise<void> {
    try {
      if (!proposalId)
        throw new ServiceError("Proposal id must be provided", 400);

      const currentProposal = await this.repo.getProposal(proposalId);

      if (!currentProposal) throw new ServiceError("Proposal not found", 404);

      await this.repo.deleteProposal(proposalId);

      if (currentProposal.document_url)
        await destroyCloudinaryAsset(currentProposal.document_url);

      await recordAudit({
        entity_type: "proposal",
        entity_id: proposalId,
        action: "delete",
        user_id: actingUserId,
        old_values: currentProposal,
      });
    } catch (error) {
      throw error;
    }
  }

  async respondToProposal(
    proposalId: string,
    clientId: string,
    status: unknown,
  ): Promise<Proposal> {
    try {
      if (!proposalId)
        throw new ServiceError("Proposal id must be provided", 400);

      if (status !== "accepted" && status !== "rejected")
        throw new ServiceError(
          "status must be 'accepted' or 'rejected'",
          400,
        );

      const currentProposal = await this.repo.getProposal(proposalId);

      if (!currentProposal || currentProposal.client_id != clientId)
        throw new ServiceError("Proposal not found", 404);

      if (currentProposal.status != "sent")
        throw new ServiceError(
          `Cannot respond to a proposal that is ${currentProposal.status}`,
          400,
        );

      const updatedProposal = await this.repo.editProposal(proposalId, {
        status,
      });

      await recordAudit({
        entity_type: "proposal",
        entity_id: proposalId,
        action: status === "accepted" ? "accept" : "reject",
        actor_type: "client",
        user_id: clientId,
        old_values: { status: currentProposal.status },
        new_values: { status },
      });

      return updatedProposal;
    } catch (error) {
      throw error;
    }
  }
}
