import { db } from "../../../Config/Db";
import { ProposalRepo } from "./proposal.repository";
import { ProposalServ } from "./proposal.service";

export const proposalRepo = new ProposalRepo(db);
export const proposalService = new ProposalServ(proposalRepo);
