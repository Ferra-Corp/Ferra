import { db } from "../../../Config/Db";
import { ClientRepo } from "./client.repository";
import { ClientServ } from "./client.service";

export const clientRepo = new ClientRepo(db);
export const clientService = new ClientServ(clientRepo);
