import { db } from "../../../Config/Db";
import { InvoiceRepo } from "./invoice.repository";
import { InvoiceServ } from "./invoice.service";

export const invoiceRepo = new InvoiceRepo(db);
export const invoiceService = new InvoiceServ(invoiceRepo);
