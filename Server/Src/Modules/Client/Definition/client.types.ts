export type Client = {
  id: string;
  company_name: string;
  contact_name: string;
  email: string;
  phone_number: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string | null;
  deleted_at: string | null;
};

export type updateClientDTO = Partial<{
  company_name: string;
  contact_name: string;
  email: string;
  phone_number: string;
}>;

export type ClientFilters = {
  is_active?: boolean;
};

export interface ClientRepository {
  getClient: (clientId: string) => Promise<Client | null>;
  getClients: (filters?: ClientFilters) => Promise<Client[]>;
  editClient: (clientId: string, details: updateClientDTO) => Promise<Client>;
  deactivateClient: (clientId: string) => Promise<Client>;
  activateClient: (clientId: string) => Promise<Client>;
  deleteClient: (clientId: string) => Promise<void>;
}

export interface ClientService {
  getClient: (clientId: string) => Promise<Client>;
  getClients: (filters?: ClientFilters) => Promise<Client[]>;
  editClient: (
    clientId: string,
    details: updateClientDTO,
    actingUserId: string,
    actorType: "staff" | "client",
  ) => Promise<Client>;
  deactivateClient: (clientId: string, actingUserId: string) => Promise<Client>;
  activateClient: (clientId: string, actingUserId: string) => Promise<Client>;
  deleteClient: (clientId: string, actingUserId: string) => Promise<void>;
}
