import { recordAudit } from "../../Audit/audit.instance";
import { ServiceError } from "../../../Utilities/Http";
import {
  Client,
  ClientFilters,
  ClientRepository,
  ClientService,
  updateClientDTO,
} from "./client.types";

const editableFields: (keyof updateClientDTO)[] = [
  "company_name",
  "contact_name",
  "email",
  "phone_number",
];

function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error == "object" && error != null && (error as any).code == "23505"
  );
}

export class ClientServ implements ClientService {
  constructor(private repo: ClientRepository) {}

  async getClient(clientId: string): Promise<Client> {
    try {
      if (!clientId) throw new ServiceError("Client id must be provided", 400);

      const client = await this.repo.getClient(clientId);

      if (!client) throw new ServiceError("Client not found", 404);

      return client;
    } catch (error) {
      throw error;
    }
  }

  async getClients(filters?: ClientFilters): Promise<Client[]> {
    try {
      return await this.repo.getClients(filters);
    } catch (error) {
      throw error;
    }
  }

  async editClient(
    clientId: string,
    details: updateClientDTO,
    actingUserId: string,
    actorType: "staff" | "client",
  ): Promise<Client> {
    try {
      if (!clientId || !details)
        throw new ServiceError("Client id and new client details must be provided", 400);

      let filteredDetails: Record<string, any> = {};

      for (let key of editableFields) {
        const value = details[key];

        if (value == undefined || value == null) continue;

        filteredDetails[key] = value;
      }

      if (Object.keys(filteredDetails).length <= 0)
        return await this.getClient(clientId);

      const current = await this.repo.getClient(clientId);

      if (!current) throw new ServiceError("Client not found", 404);

      const updated = await this.repo.editClient(
        clientId,
        filteredDetails as updateClientDTO,
      );

      await recordAudit({
        entity_type: "client",
        entity_id: clientId,
        action: "update",
        actor_type: actorType,
        user_id: actingUserId,
        old_values: current,
        new_values: filteredDetails,
      });

      return updated;
    } catch (error) {
      if (isUniqueViolation(error))
        throw new ServiceError("Email already in use", 409);

      throw error;
    }
  }

  async deactivateClient(
    clientId: string,
    actingUserId: string,
  ): Promise<Client> {
    try {
      if (!clientId) throw new ServiceError("Client id must be provided", 400);

      const current = await this.repo.getClient(clientId);

      if (!current) throw new ServiceError("Client not found", 404);

      const updated = await this.repo.deactivateClient(clientId);

      await recordAudit({
        entity_type: "client",
        entity_id: clientId,
        action: "deactivate",
        user_id: actingUserId,
      });

      return updated;
    } catch (error) {
      throw error;
    }
  }

  async activateClient(
    clientId: string,
    actingUserId: string,
  ): Promise<Client> {
    try {
      if (!clientId) throw new ServiceError("Client id must be provided", 400);

      const current = await this.repo.getClient(clientId);

      if (!current) throw new ServiceError("Client not found", 404);

      const updated = await this.repo.activateClient(clientId);

      await recordAudit({
        entity_type: "client",
        entity_id: clientId,
        action: "activate",
        user_id: actingUserId,
      });

      return updated;
    } catch (error) {
      throw error;
    }
  }

  async deleteClient(clientId: string, actingUserId: string): Promise<void> {
    try {
      if (!clientId) throw new ServiceError("Client id must be provided", 400);

      const current = await this.repo.getClient(clientId);

      if (!current) throw new ServiceError("Client not found", 404);

      await this.repo.deleteClient(clientId);

      await recordAudit({
        entity_type: "client",
        entity_id: clientId,
        action: "delete",
        user_id: actingUserId,
        old_values: current,
      });
    } catch (error) {
      throw error;
    }
  }
}
