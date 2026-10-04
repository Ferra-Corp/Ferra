import { PortalAuditProvider } from "@/_lib/Contexts/PortalAuditContext"
import { PortalClientProvider } from "@/_lib/Contexts/PortalClientContext"
import { PortalSettingsProvider } from "@/_lib/Contexts/PortalSettingsContext"
import { PortalEventsProvider } from "@/_lib/Contexts/PortalEventsContext"
import { PortalContactProvider } from "@/_lib/Contexts/PortalContactContext"
import { PortalTeamProvider } from "@/_lib/Contexts/PortalTeamContext"
import { PortalTestimonialProvider } from "@/_lib/Contexts/PortalTestimonialContext"
import { PortalCurrencyProvider } from "@/_lib/Contexts/PortalCurrencyContext"
import { PortalExchangeRatesProvider } from "@/_lib/Contexts/PortalExchangeRatesContext"
import { PortalBillingProvider } from "@/_lib/Contexts/PortalBillingContext"
import { PortalInvoiceProvider } from "@/_lib/Contexts/PortalInvoiceContext"
import { PortalPaymentProvider } from "@/_lib/Contexts/PortalPaymentContext"
import { PortalProjectProvider } from "@/_lib/Contexts/PortalProjectContext"
import { PortalTaskProvider } from "@/_lib/Contexts/PortalTaskContext"
import { PortalProposalProvider } from "@/_lib/Contexts/PortalProposalContext"
import { PortalMaintenanceProvider } from "@/_lib/Contexts/PortalMaintenanceContext"
import { PortalMaintenanceDocumentProvider } from "@/_lib/Contexts/PortalMaintenanceDocumentContext"
import { PortalStaffProvider } from "@/_lib/Contexts/PortalStaffContext"
import { PortalRoleProvider } from "@/_lib/Contexts/PortalRoleContext"
import { PortalPermissionProvider } from "@/_lib/Contexts/PortalPermissionContext"

export function PortalProviders({ children }: { children: React.ReactNode }) {
  return (
    <PortalAuditProvider>
      <PortalSettingsProvider>
        <PortalEventsProvider>
          <PortalContactProvider>
            <PortalTeamProvider>
              <PortalTestimonialProvider>
              <PortalCurrencyProvider>
                <PortalExchangeRatesProvider>
                  <PortalBillingProvider>
                    <PortalInvoiceProvider>
                      <PortalPaymentProvider>
                        <PortalProjectProvider>
                          <PortalTaskProvider>
                            <PortalClientProvider>
                              <PortalProposalProvider>
                                <PortalMaintenanceProvider>
                                  <PortalMaintenanceDocumentProvider>
                                    <PortalStaffProvider>
                                      <PortalRoleProvider>
                                        <PortalPermissionProvider>
                                          {children}
                                        </PortalPermissionProvider>
                                      </PortalRoleProvider>
                                    </PortalStaffProvider>
                                  </PortalMaintenanceDocumentProvider>
                                </PortalMaintenanceProvider>
                              </PortalProposalProvider>
                            </PortalClientProvider>
                          </PortalTaskProvider>
                        </PortalProjectProvider>
                      </PortalPaymentProvider>
                    </PortalInvoiceProvider>
                  </PortalBillingProvider>
                </PortalExchangeRatesProvider>
              </PortalCurrencyProvider>
              </PortalTestimonialProvider>
            </PortalTeamProvider>
          </PortalContactProvider>
        </PortalEventsProvider>
      </PortalSettingsProvider>
    </PortalAuditProvider>
  )
}
