import { IncomingMessage, ServerResponse } from "node:http";
import { AuditController } from "./Src/Modules/Audit/audit.controller";
import { AuthenticationController } from "./Src/Modules/Authentication/authentication.controller";
import { BillingController } from "./Src/Modules/Billing/billing.controller";
import { ClientController } from "./Src/Modules/Client/Definition/client.controller";
import { InvoiceController } from "./Src/Modules/Client/Invoices/invoice.controller";
import { MaintenanceController } from "./Src/Modules/Client/Maintenance/Definition/maintenance.controller";
import { MaintenanceDocumentController } from "./Src/Modules/Client/Maintenance/Documents/document.controller";
import { ProposalController } from "./Src/Modules/Client/Proposals/proposal.controller";
import { ContactSubmissionController } from "./Src/Modules/Contact Submissions/contact.controller";
import { CurrencyController } from "./Src/Modules/Currency/currency.controller";
import { ExchangeRateController } from "./Src/Modules/Exchange Rates/exchange-rate.controller";
import { PaymentController } from "./Src/Modules/Payments/payment.controller";
import { PermissionController } from "./Src/Modules/Permission/permission.controller";
import { ProjectController } from "./Src/Modules/Project/project.controller";
import { PublicProjectController } from "./Src/Modules/PublicProject/publicProject.controller";
import { RoleController } from "./Src/Modules/Roles/role.controller";
import { SiteSettingController } from "./Src/Modules/Site Settings/setting.controller";
import { TaskController } from "./Src/Modules/Tasks/task.controller";
import { TeamController } from "./Src/Modules/Team/team.controller";
import { TestimonialController } from "./Src/Modules/Testimonial/testimonial.controller";
import { UserController } from "./Src/Modules/Users/user.controller";
import { EventController } from "./Src/Modules/Events/event.controller";

type Route = {
  name: string;
  controller: (
    request: IncomingMessage,
    response: ServerResponse<IncomingMessage>,
  ) => Promise<void>;
  protected?: boolean;
};

export const Routes: Route[] = [
  {
    name: "authentication",
    controller: AuthenticationController,
  },
  {
    name: "billing",
    controller: BillingController,
    protected: true,
  },
  {
    name: "project",
    controller: ProjectController,
    protected: true,
  },
  {
    name: "public-projects",
    controller: PublicProjectController,
    protected: false,
  },
  {
    name: "task",
    controller: TaskController,
    protected: true,
  },
  {
    name: "role",
    controller: RoleController,
    protected: true,
  },
  {
    name: "permission",
    controller: PermissionController,
    protected: true,
  },
  {
    name: "user",
    controller: UserController,
    protected: true,
  },
  {
    name: "client",
    controller: ClientController,
    protected: true,
  },
  {
    name: "audit",
    controller: AuditController,
    protected: true,
  },
  {
    name: "invoice",
    controller: InvoiceController,
    protected: true,
  },
  {
    name: "maintenance",
    controller: MaintenanceController,
    protected: true,
  },
  {
    name: "maintenance-document",
    controller: MaintenanceDocumentController,
    protected: true,
  },
  {
    name: "proposal",
    controller: ProposalController,
    protected: true,
  },
  {
    name: "team",
    controller: TeamController,
    protected: false,
  },
  {
    name: "testimonial",
    controller: TestimonialController,
    protected: false,
  },
  {
    name: "contact",
    controller: ContactSubmissionController,
    protected: false,
  },
  {
    name: "setting",
    controller: SiteSettingController,
    protected: false,
  },
  {
    name: "currency",
    controller: CurrencyController,
    protected: false,
  },
  {
    name: "exchange-rate",
    controller: ExchangeRateController,
    protected: false,
  },
  {
    name: "payment",
    controller: PaymentController,
    protected: false,
  },
  {
    name: "events",
    controller: EventController,
    protected: true,
  },
];
