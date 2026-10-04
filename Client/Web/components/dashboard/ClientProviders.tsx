import { ClientProfileProvider } from "@/_lib/Contexts/ClientProfileContext"
import { ClientMaintenanceProvider } from "@/_lib/Contexts/ClientMaintenanceContext"
import { ClientInvoiceProvider } from "@/_lib/Contexts/ClientInvoiceContext"
import { ClientPaymentProvider } from "@/_lib/Contexts/ClientPaymentContext"
import { ClientProjectProvider } from "@/_lib/Contexts/ClientProjectContext"
import { ClientProposalProvider } from "@/_lib/Contexts/ClientProposalContext"

export function ClientProviders({ children }: { children: React.ReactNode }) {
  return (
    <ClientProfileProvider>
      <ClientMaintenanceProvider>
        <ClientInvoiceProvider>
          <ClientPaymentProvider>
            <ClientProjectProvider>
              <ClientProposalProvider>{children}</ClientProposalProvider>
            </ClientProjectProvider>
          </ClientPaymentProvider>
        </ClientInvoiceProvider>
      </ClientMaintenanceProvider>
    </ClientProfileProvider>
  )
}
