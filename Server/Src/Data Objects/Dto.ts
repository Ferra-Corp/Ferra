import { db } from "../Config/Db";
import { auditRepo, auditService } from "../Modules/Audit/audit.instance";
import { AuthenticationRepo } from "../Modules/Authentication/authentication.repository";
import { AuthenticationServ } from "../Modules/Authentication/authentication.service";
import { BillingRepo } from "../Modules/Billing/billing.repository";
import { BillingServ } from "../Modules/Billing/billing.service";
import {
  clientRepo,
  clientService,
} from "../Modules/Client/Definition/client.instance";
import {
  invoiceRepo,
  invoiceService,
} from "../Modules/Client/Invoices/invoice.instance";
import {
  maintenanceRepo,
  maintenanceService,
} from "../Modules/Client/Maintenance/Definition/maintenance.instance";
import { MaintenanceDocumentRepo } from "../Modules/Client/Maintenance/Documents/document.repository";
import { MaintenanceDocumentServ } from "../Modules/Client/Maintenance/Documents/document.service";
import {
  proposalRepo,
  proposalService,
} from "../Modules/Client/Proposals/proposal.instance";
import { ContactSubmissionRepo } from "../Modules/Contact Submissions/contact.repository";
import { ContactSubmissionServ } from "../Modules/Contact Submissions/contact.service";
import {
  currencyRepo,
  currencyService,
} from "../Modules/Currency/currency.instance";
import { EventRepo } from "../Modules/Events/event.repository";
import { EventServ } from "../Modules/Events/event.service";
import {
  exchangeRateRepo,
  exchangeRateService,
} from "../Modules/Exchange Rates/exchange-rate.instance";
import { PaymentRepo } from "../Modules/Payments/payment.repository";
import { PaymentServ } from "../Modules/Payments/payment.service";
import { PermissionRepo } from "../Modules/Permission/permission.repository";
import { PermissionServ } from "../Modules/Permission/permission.service";
import { ProjectRepo } from "../Modules/Project/project.repository";
import { ProjectServ } from "../Modules/Project/project.service";
import { PublicProjectRepo } from "../Modules/PublicProject/publicProject.repository";
import { PublicProjectServ } from "../Modules/PublicProject/publicProject.service";
import { RoleRepo } from "../Modules/Roles/role.repository";
import { RoleServ } from "../Modules/Roles/role.service";
import { SiteSettingRepo } from "../Modules/Site Settings/setting.repository";
import { SiteSettingServ } from "../Modules/Site Settings/setting.service";
import { TaskRepo } from "../Modules/Tasks/task.repository";
import { TaskServ } from "../Modules/Tasks/task.service";
import { TeamRepo } from "../Modules/Team/team.repository";
import { TeamServ } from "../Modules/Team/team.service";
import { TestimonialRepo } from "../Modules/Testimonial/testimonial.repository";
import { TestimonialServ } from "../Modules/Testimonial/testimonial.service";
import { StaffRepo } from "../Modules/Users/user.repository";
import { StaffServ } from "../Modules/Users/user.service";

export {
  db,
  auditRepo,
  auditService,
  clientRepo,
  clientService,
  invoiceRepo,
  invoiceService,
  currencyRepo,
  currencyService,
  maintenanceRepo,
  maintenanceService,
  exchangeRateRepo,
  exchangeRateService,
  proposalRepo,
  proposalService,
};

export const billingRepo = new BillingRepo(db);
export const projectRepo = new ProjectRepo(db);
export const publicProjectRepo = new PublicProjectRepo(db);
export const taskRepo = new TaskRepo(db);
export const authenticationRepo = new AuthenticationRepo(db);
export const permissionRepo = new PermissionRepo(db);
export const roleRepo = new RoleRepo(db);
export const staffRepo = new StaffRepo(db);
export const teamRepo = new TeamRepo(db);
export const testimonialRepo = new TestimonialRepo(db);
export const contactSubmissionRepo = new ContactSubmissionRepo(db);
export const siteSettingRepo = new SiteSettingRepo(db);
export const paymentRepo = new PaymentRepo(db);
export const maintenanceDocumentRepo = new MaintenanceDocumentRepo(db);
export const eventsRepo = new EventRepo(db);

export const billingService = new BillingServ(billingRepo, db);
export const projectService = new ProjectServ(projectRepo, db);
export const publicProjectService = new PublicProjectServ(publicProjectRepo);
export const taskService = new TaskServ(taskRepo, db);
export const authenticationService = new AuthenticationServ(authenticationRepo);
export const permissionService = new PermissionServ(permissionRepo);
export const roleService = new RoleServ(roleRepo);
export const staffService = new StaffServ(staffRepo);
export const teamService = new TeamServ(teamRepo);
export const testimonialService = new TestimonialServ(testimonialRepo);
export const contactSubmissionService = new ContactSubmissionServ(
  contactSubmissionRepo,
);
export const siteSettingService = new SiteSettingServ(siteSettingRepo);
export const paymentService = new PaymentServ(paymentRepo);
export const maintenanceDocumentService = new MaintenanceDocumentServ(
  maintenanceDocumentRepo,
);
export const eventsService = new EventServ(eventsRepo);
