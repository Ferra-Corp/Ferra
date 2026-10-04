import { useCallback, useEffect, useMemo, useState } from "react";
import { router, useFocusEffect } from "expo-router";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  View,
} from "react-native";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { LineChart, PieChart } from "react-native-gifted-charts";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { HealthIndicator } from "@/components/ui/health-indicator";
import { IconTile } from "@/components/ui/icon-tile";
import { ScreenBackground } from "@/components/ui/screen-background";
import { ThemedText } from "@/components/ui/themed-text";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { SegmentedBar, SegmentLegend } from "@/components/charts/segmented-bar";
import { fonts } from "@/constants/theme";
import { useFerraTheme } from "@/hooks/use-theme";
import { authenticatedFetch } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import {
  bucketBillingsByMonth,
  buildRateMap,
  convertToReportingCurrency,
  formatCurrency,
  formatDate,
  isOverdue,
  REPORTING_CURRENCY,
} from "@/lib/finance";
import {
  INVOICE_STATUS_LABEL,
  INVOICE_STATUS_TONE,
  PROJECT_STATUS_LABEL,
  PROJECT_STATUS_TONE,
} from "@/lib/presentation";
import type {
  Billing,
  Client,
  ExchangeRate,
  Invoice,
  InvoiceStatus,
  ProjectWithHealth,
  Task,
} from "@/lib/types";
import { SafeAreaView } from "react-native-safe-area-context";

// --- Weather Greeting Implementation ---
const LATITUDE = -1.2864;
const LONGITUDE = 36.8172;
const WEATHER_URL = `https://api.open-meteo.com/v1/forecast?latitude=${LATITUDE}&longitude=${LONGITUDE}&current=temperature_2m,weather_code&timezone=Africa%2FNairobi`;

type WeatherState = {
  temperature: number;
  description: string;
  icon: React.ComponentProps<typeof FontAwesome>["name"];
};

function describeWeatherCode(code: number): {
  description: string;
  icon: React.ComponentProps<typeof FontAwesome>["name"];
} {
  if (code === 0) return { description: "Clear sky", icon: "sun-o" };
  if (code === 1 || code === 2)
    return { description: "Partly cloudy", icon: "cloud" };
  if (code === 3) return { description: "Overcast", icon: "cloud" };
  if (code === 45 || code === 48)
    return { description: "Foggy", icon: "cloud" };
  if (code >= 95) return { description: "Thunderstorms", icon: "bolt" };
  if (code >= 51 && code <= 86) return { description: "Rainy", icon: "tint" };
  return { description: "Cloudy", icon: "cloud" };
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function GreetingWeather({ session }: { session: any }) {
  const { colors } = useFerraTheme();
  const [weather, setWeather] = useState<WeatherState | null>(null);

  useEffect(() => {
    fetch(WEATHER_URL)
      .then((res) => res.json())
      .then((data) => {
        const temperature = data?.current?.temperature_2m;
        const code = data?.current?.weather_code;

        if (typeof temperature === "number" && typeof code === "number")
          setWeather({ temperature, ...describeWeatherCode(code) });
      })
      .catch(() => {});
  }, []);

  const firstName =
    session?.type === "client"
      ? session.profile.contact_name?.split(" ")[0]
      : session?.profile?.first_name;

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        marginBottom: 8,
      }}
    >
      <ThemedText
        numberOfLines={1}
        style={{
          flex: 1,
          fontSize: 15,
          color: `rgba(${colors.ink.join(", ")}, 0.7)`,
        }}
      >
        {firstName ? `${getGreeting()}, ${firstName}.` : `${getGreeting()}.`}
      </ThemedText>

      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        {weather && (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              borderRadius: 20,
              borderWidth: 1,
              borderColor: `rgba(${colors.ink.join(", ")}, 0.12)`,
              backgroundColor: colors.fxBg,
              paddingHorizontal: 12,
              paddingVertical: 6,
            }}
          >
            <FontAwesome
              name={weather.icon}
              size={14}
              color={`rgba(${colors.ink.join(", ")}, 0.7)`}
            />
            <ThemedText
              style={{
                fontSize: 13,
                fontFamily: fonts.sansMedium,
                color: `rgba(${colors.ink.join(", ")}, 0.7)`,
              }}
            >
              {Math.round(weather.temperature)}°C
            </ThemedText>
          </View>
        )}
        <ThemeToggle size={28} iconSize={14} />
      </View>
    </View>
  );
}
// ---------------------------------------

const MAX_ITEMS = 5;

type DashboardData = {
  projects: ProjectWithHealth[];
  tasks: Task[];
  invoices: Invoice[];
  clients: Client[];
  billings: Billing[];
  exchangeRates: ExchangeRate[];
};

const EMPTY_DATA: DashboardData = {
  projects: [],
  tasks: [],
  invoices: [],
  clients: [],
  billings: [],
  exchangeRates: [],
};

async function fetchDashboardData(): Promise<DashboardData> {
  const [projects, tasks, invoices, clients, billings, exchangeRates] =
    await Promise.all([
      authenticatedFetch<ProjectWithHealth[]>("/project", { method: "GET" }),
      authenticatedFetch<Task[]>("/task", { method: "GET" }),
      authenticatedFetch<Invoice[]>("/invoice", { method: "GET" }),
      authenticatedFetch<Client[]>("/client", { method: "GET" }),
      authenticatedFetch<Billing[]>("/billing", { method: "GET" }),
      authenticatedFetch<ExchangeRate[]>("/exchange-rate", { method: "GET" }),
    ]);

  return {
    projects: projects.ok ? projects.data : [],
    tasks: tasks.ok ? tasks.data : [],
    invoices: invoices.ok ? invoices.data : [],
    clients: clients.ok ? clients.data : [],
    billings: billings.ok ? billings.data : [],
    exchangeRates: exchangeRates.ok ? exchangeRates.data : [],
  };
}

function StatCard({
  icon,
  count,
  label,
}: {
  icon: React.ComponentProps<typeof FontAwesome>["name"];
  count: number;
  label: string;
}) {
  const { colors } = useFerraTheme();

  return (
    <Card
      style={{
        flexBasis: "47%",
        flexGrow: 1,
        minHeight: 110,
        justifyContent: "space-between",
        padding: 16,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "flex-start",
        }}
      >
        <View
          style={{
            width: 36,
            height: 36,
            borderRadius: 18,
            backgroundColor: colors.fxTint,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <FontAwesome name={icon} size={16} color={colors.fxDeep} />
        </View>
      </View>
      <View style={{ marginTop: 12 }}>
        <ThemedText
          style={{
            fontFamily: fonts.sansSemiBold,
            fontSize: 24,
            marginBottom: 2,
          }}
        >
          {count}
        </ThemedText>
        <ThemedText variant="muted" style={{ fontSize: 13 }}>
          {label}
        </ThemedText>
      </View>
    </Card>
  );
}

function FinanceCard({
  icon,
  amount,
  label,
  tone = "neutral",
}: {
  icon: React.ComponentProps<typeof FontAwesome>["name"];
  amount: number | null;
  label: string;
  tone?: "neutral" | "positive" | "negative";
}) {
  const { colors } = useFerraTheme();
  const toneColor =
    tone === "positive"
      ? "#16a34a"
      : tone === "negative"
        ? colors.destructive
        : colors.fxText;

  return (
    <Card
      style={{
        flexBasis: "47%",
        flexGrow: 1,
        minHeight: 110,
        justifyContent: "space-between",
        padding: 16,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "flex-start",
        }}
      >
        <View
          style={{
            width: 36,
            height: 36,
            borderRadius: 18,
            backgroundColor: colors.fxTint,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <FontAwesome name={icon} size={16} color={colors.fxDeep} />
        </View>
      </View>
      <View style={{ marginTop: 12 }}>
        <ThemedText
          style={{
            fontFamily: fonts.sansSemiBold,
            fontSize: 20,
            color: toneColor,
            marginBottom: 2,
          }}
          numberOfLines={1}
        >
          {amount == null ? "—" : formatCurrency(amount, REPORTING_CURRENCY)}
        </ThemedText>
        <ThemedText variant="muted" style={{ fontSize: 13 }} numberOfLines={1}>
          {label}
        </ThemedText>
      </View>
    </Card>
  );
}

function SectionCard({
  title,
  isEmpty,
  emptyLabel,
  children,
}: {
  title: string;
  isEmpty: boolean;
  emptyLabel: string;
  children: React.ReactNode;
}) {
  return (
    <Card style={{ padding: 0, overflow: "hidden" }}>
      <View style={{ padding: 16, paddingBottom: 8 }}>
        <ThemedText variant="heading" style={{ marginBottom: 4 }}>
          {title}
        </ThemedText>
      </View>
      {isEmpty ? (
        <View style={{ padding: 16, paddingTop: 0 }}>
          <ThemedText variant="muted" style={{ fontSize: 13 }}>
            {emptyLabel}
          </ThemedText>
        </View>
      ) : (
        <View>{children}</View>
      )}
    </Card>
  );
}

export default function Dashboard() {
  const { colors } = useFerraTheme();
  const { session } = useAuth();
  const [data, setData] = useState<DashboardData>(EMPTY_DATA);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const permissions = session?.profile.permissions ?? [];
  const canViewProjects =
    permissions.includes("project.manage") ||
    permissions.includes("project.delete");
  const canViewTasks = permissions.includes("task.manage");
  const canViewInvoices = permissions.includes("invoice.manage");
  const canViewClients =
    permissions.includes("client.manage") ||
    permissions.includes("client.invite");
  const canViewBilling = permissions.includes("billing.manage");

  const load = useCallback(async () => {
    const result = await fetchDashboardData();
    setData(result);
  }, []);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;

      setLoading(true);
      load().finally(() => {
        if (!cancelled) setLoading(false);
      });

      return () => {
        cancelled = true;
      };
    }, [load]),
  );

  async function handleRefresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  const activeProjects = useMemo(
    () => data.projects.filter((p) => p.status === "active"),
    [data.projects],
  );

  const projectStatusSegments = useMemo(() => {
    const counts = { active: 0, on_hold: 0, completed: 0 };

    for (const project of data.projects) counts[project.status]++;

    return [
      { label: PROJECT_STATUS_LABEL.active, count: counts.active, color: colors.fxAccent },
      { label: PROJECT_STATUS_LABEL.on_hold, count: counts.on_hold, color: "#f59e0b" },
      { label: PROJECT_STATUS_LABEL.completed, count: counts.completed, color: "#16a34a" },
    ];
  }, [data.projects, colors]);

  const overdueTasks = useMemo(
    () =>
      data.tasks
        .filter(isOverdue)
        .sort(
          (a, b) =>
            new Date(a.due_date!).getTime() - new Date(b.due_date!).getTime(),
        ),
    [data.tasks],
  );

  // Task completion calculation for visual progress bar
  const tasksDoneCount = useMemo(() => {
    return data.tasks.filter((t) => t.status === "done").length;
  }, [data.tasks]);

  const taskProgressPercentage =
    data.tasks.length === 0
      ? 0
      : Math.round((tasksDoneCount / data.tasks.length) * 100);

  const outstandingInvoices = useMemo(
    () =>
      data.invoices.filter(
        (i) => i.status === "sent" || i.status === "overdue",
      ),
    [data.invoices],
  );
  const activeClients = useMemo(
    () => data.clients.filter((c) => c.is_active),
    [data.clients],
  );

  const rateMap = useMemo(
    () => buildRateMap(data.exchangeRates),
    [data.exchangeRates],
  );

  const { revenueKES, expenditureKES } = useMemo(() => {
    let revenue = 0,
      expenditure = 0;

    for (const entry of data.billings) {
      const converted = convertToReportingCurrency(
        entry.amount,
        entry.currency,
        rateMap,
      );

      if (converted == null) continue;
      if (entry.type === "revenue") revenue += converted;
      else expenditure += converted;
    }

    return { revenueKES: revenue, expenditureKES: expenditure };
  }, [data.billings, rateMap]);

  // Bucketed by the entries' actual entry_date (zero-filled trailing 6 months),
  // not just lumped into "now" — see lib/finance.ts for the shared helper also
  // used nowhere else yet, kept here so Work/Finance tabs can reuse it later.
  const monthlyTotals = useMemo(
    () => bucketBillingsByMonth(data.billings, rateMap, 6),
    [data.billings, rateMap],
  );

  const chartData = useMemo(
    () => ({
      revenue: monthlyTotals.map((m) => ({ value: m.revenue, label: m.label })),
      expenditure: monthlyTotals.map((m) => ({ value: m.expenditure })),
    }),
    [monthlyTotals],
  );

  const potentialCashKES = useMemo(() => {
    let total = 0;

    for (const invoice of outstandingInvoices) {
      const converted = convertToReportingCurrency(
        invoice.amount,
        invoice.currency,
        rateMap,
      );

      if (converted != null) total += converted;
    }

    return total;
  }, [outstandingInvoices, rateMap]);

  const pnlKES = revenueKES - expenditureKES;

  const invoiceStatusSegments = useMemo(() => {
    const counts: Partial<Record<InvoiceStatus, number>> = {};

    for (const invoice of data.invoices)
      counts[invoice.status] = (counts[invoice.status] ?? 0) + 1;

    const statusColor: Record<InvoiceStatus, string> = {
      draft: `rgba(${colors.ink.join(", ")}, 0.35)`,
      sent: colors.fxAccent,
      paid: "#16a34a",
      overdue: colors.destructive,
      void: `rgba(${colors.ink.join(", ")}, 0.18)`,
    };

    return (Object.keys(INVOICE_STATUS_LABEL) as InvoiceStatus[]).map((status) => ({
      label: INVOICE_STATUS_LABEL[status],
      count: counts[status] ?? 0,
      color: statusColor[status],
    }));
  }, [data.invoices, colors]);

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.fxBg }}>
        <ScreenBackground />
        <SafeAreaView
          style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
        >
          <ActivityIndicator color={colors.fxAccent} />
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.fxBg }}>
      <ScreenBackground />
      <SafeAreaView style={{ flex: 1 }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 20, paddingBottom: 40, gap: 16 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        <GreetingWeather session={session} />

        <View>
          <ThemedText variant="eyebrow">Overview</ThemedText>
          <ThemedText variant="title">Dashboard</ThemedText>
          <ThemedText variant="muted" style={{ marginTop: 6, fontSize: 14 }}>
            A quick look at what’s happening across every client and project.
          </ThemedText>
        </View>

        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
          {canViewProjects && (
            <StatCard
              icon="folder"
              count={activeProjects.length}
              label="Active projects"
            />
          )}
          {canViewTasks && (
            <StatCard
              icon="check-square-o"
              count={overdueTasks.length}
              label="Overdue tasks"
            />
          )}
          {canViewInvoices && (
            <StatCard
              icon="file-text-o"
              count={outstandingInvoices.length}
              label="Outstanding invoices"
            />
          )}
          {canViewClients && (
            <StatCard
              icon="building-o"
              count={activeClients.length}
              label="Active clients"
            />
          )}
        </View>

        {canViewProjects && data.projects.length > 0 && (
          <Card>
            <ThemedText variant="heading" style={{ marginBottom: 2 }}>
              Projects overview
            </ThemedText>
            <ThemedText
              style={{ fontFamily: fonts.sansSemiBold, fontSize: 30, marginBottom: 14 }}
            >
              {data.projects.length}{" "}
              <ThemedText variant="muted" style={{ fontSize: 14 }}>
                total
              </ThemedText>
            </ThemedText>
            <SegmentedBar segments={projectStatusSegments} />
            <View style={{ marginTop: 12 }}>
              <SegmentLegend segments={projectStatusSegments} />
            </View>
          </Card>
        )}

        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
          {canViewProjects && (
            <IconTile icon="folder-open" label="Projects" onPress={() => router.push("/work/projects")} />
          )}
          {canViewTasks && (
            <IconTile icon="check-square-o" label="Tasks" onPress={() => router.push("/work/tasks")} />
          )}
          {canViewInvoices && (
            <IconTile icon="file-text-o" label="Invoices" onPress={() => router.push("/finance")} />
          )}
          {canViewClients && (
            <IconTile icon="building-o" label="Clients" onPress={() => router.push("/work/clients")} />
          )}
        </View>

        {/* Visual Progress Bar for Tasks */}
        {canViewTasks && (
          <SectionCard
            title="Overdue tasks"
            isEmpty={overdueTasks.length === 0}
            emptyLabel="Nothing overdue — everyone's caught up."
          >
            <View style={{ padding: 16, paddingTop: 4, paddingBottom: 12 }}>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  marginBottom: 6,
                }}
              >
                <ThemedText variant="muted" style={{ fontSize: 12 }}>
                  Tasks Completion
                </ThemedText>
                <ThemedText
                  style={{ fontSize: 12, fontFamily: fonts.sansSemiBold }}
                >
                  {taskProgressPercentage}%
                </ThemedText>
              </View>
              <View
                style={{
                  height: 6,
                  backgroundColor: `rgba(${colors.ink.join(", ")}, 0.1)`,
                  borderRadius: 3,
                  overflow: "hidden",
                }}
              >
                <View
                  style={{
                    width: `${taskProgressPercentage}%`,
                    backgroundColor: colors.fxAccent,
                    height: "100%",
                    borderRadius: 3,
                  }}
                />
              </View>
            </View>

            {overdueTasks.slice(0, MAX_ITEMS).map((task, index) => (
              <View
                key={task.id}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  paddingVertical: 12,
                  paddingHorizontal: 16,
                  borderTopWidth: 1,
                  borderColor: `rgba(${colors.ink.join(", ")}, 0.06)`,
                }}
              >
                <ThemedText numberOfLines={1} style={{ flexShrink: 1 }}>
                  {task.title}
                </ThemedText>
                <ThemedText
                  style={{
                    fontSize: 12,
                    fontFamily: fonts.sansSemiBold,
                    color: colors.destructive,
                  }}
                >
                  {formatDate(task.due_date!)}
                </ThemedText>
              </View>
            ))}
          </SectionCard>
        )}

        {canViewProjects && (
          <SectionCard
            title="Active projects"
            isEmpty={activeProjects.length === 0}
            emptyLabel="No active projects right now."
          >
            {activeProjects.slice(0, MAX_ITEMS).map((project, index) => (
              <View
                key={project.id}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  paddingVertical: 12,
                  paddingHorizontal: 16,
                  borderTopWidth: index === 0 ? 0 : 1,
                  borderColor: `rgba(${colors.ink.join(", ")}, 0.06)`,
                }}
              >
                <View style={{ flexShrink: 1, gap: 4 }}>
                  <ThemedText numberOfLines={1}>{project.name}</ThemedText>
                  <HealthIndicator health={project.health} />
                </View>
                <Badge
                  label={PROJECT_STATUS_LABEL[project.status]}
                  tone={PROJECT_STATUS_TONE[project.status]}
                />
              </View>
            ))}
          </SectionCard>
        )}

        {(canViewBilling || canViewInvoices) && (
          <View style={{ gap: 10 }}>
            <ThemedText variant="heading">Finances</ThemedText>

            {/* Visual Line Chart for Financial Overview */}
            {canViewBilling && (
              <Card
                style={{ padding: 16, paddingBottom: 24, overflow: "hidden" }}
              >
                <ThemedText
                  variant="muted"
                  style={{
                    fontSize: 13,
                    marginBottom: 16,
                    fontFamily: fonts.sansMedium,
                  }}
                >
                  Revenue (Green) vs Expenditure (Red)
                </ThemedText>
                <LineChart
                  data={chartData.revenue}
                  data2={chartData.expenditure}
                  height={130}
                  spacing={48}
                  initialSpacing={20}
                  color1="#16a34a"
                  color2={colors.destructive}
                  dataPointsColor1="#16a34a"
                  dataPointsColor2={colors.destructive}
                  dataPointsHeight={5}
                  dataPointsWidth={5}
                  thickness1={2.5}
                  thickness2={2.5}
                  hideRules
                  yAxisColor="transparent"
                  xAxisColor="transparent"
                  yAxisTextStyle={{
                    color: `rgba(${colors.ink.join(", ")}, 0.5)`,
                    fontSize: 10,
                  }}
                  xAxisLabelTextStyle={{
                    color: `rgba(${colors.ink.join(", ")}, 0.5)`,
                    fontSize: 10,
                  }}
                  curved
                />
              </Card>
            )}

            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
              {canViewBilling && (
                <FinanceCard
                  icon="arrow-up"
                  amount={revenueKES}
                  label="Revenue"
                />
              )}
              {canViewBilling && (
                <FinanceCard
                  icon="arrow-down"
                  amount={expenditureKES}
                  label="Expenditure"
                />
              )}
              {canViewBilling && (
                <FinanceCard
                  icon="balance-scale"
                  amount={pnlKES}
                  label="Profit & loss"
                  tone={pnlKES >= 0 ? "positive" : "negative"}
                />
              )}
              {canViewInvoices && (
                <FinanceCard
                  icon="money"
                  amount={potentialCashKES}
                  label="Potential cash"
                />
              )}
            </View>
          </View>
        )}

        {canViewInvoices && data.invoices.length > 0 && (
          <Card style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
            <PieChart
              donut
              radius={52}
              innerRadius={36}
              innerCircleColor={colors.fxBg}
              data={invoiceStatusSegments
                .filter((segment) => segment.count > 0)
                .map((segment) => ({ value: segment.count, color: segment.color }))}
              centerLabelComponent={() => (
                <View style={{ alignItems: "center" }}>
                  <ThemedText style={{ fontFamily: fonts.sansSemiBold, fontSize: 18 }}>
                    {data.invoices.length}
                  </ThemedText>
                  <ThemedText variant="muted" style={{ fontSize: 10 }}>
                    invoices
                  </ThemedText>
                </View>
              )}
            />
            <View style={{ flex: 1, gap: 10 }}>
              <ThemedText variant="heading">Invoice status</ThemedText>
              <SegmentLegend segments={invoiceStatusSegments} />
            </View>
          </Card>
        )}

        {canViewInvoices && outstandingInvoices.length > 0 && (
          <SectionCard
            title="Outstanding invoices"
            isEmpty={false}
            emptyLabel=""
          >
            {outstandingInvoices.slice(0, MAX_ITEMS).map((invoice, index) => (
              <View
                key={invoice.id}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  paddingVertical: 12,
                  paddingHorizontal: 16,
                  borderTopWidth: index === 0 ? 0 : 1,
                  borderColor: `rgba(${colors.ink.join(", ")}, 0.06)`,
                }}
              >
                <View style={{ flexShrink: 1, gap: 2 }}>
                  <ThemedText numberOfLines={1}>
                    {invoice.invoice_number}
                  </ThemedText>
                  <ThemedText variant="muted" style={{ fontSize: 12 }}>
                    {formatCurrency(invoice.amount, invoice.currency)}
                  </ThemedText>
                </View>
                <Badge
                  label={INVOICE_STATUS_LABEL[invoice.status]}
                  tone={INVOICE_STATUS_TONE[invoice.status]}
                />
              </View>
            ))}
          </SectionCard>
        )}
      </ScrollView>
      </SafeAreaView>
    </View>
  );
}
