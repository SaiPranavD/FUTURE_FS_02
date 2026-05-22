import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Activity, BadgeIndianRupee, CheckCircle2, Clock3, Target } from "lucide-react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api } from "../../lib/api";
import { currency } from "../../lib/utils";
import { Card, CardContent, CardHeader } from "../../components/ui/card";
import { mockAnalytics } from "../../data/mockData";

const fetchAnalytics = async () => {
  try {
    const res = await api.get("/dashboard/analytics");
    return res.data.data;
  } catch {
    return mockAnalytics;
  }
};

function MetricCard({ title, value, helper, icon: Icon }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      <Card>
        <CardContent className="flex items-center justify-between">
          <div>
            <p className="text-sm text-[var(--muted-foreground)]">{title}</p>
            <p className="mt-2 text-2xl font-semibold">{value}</p>
            <p className="mt-1 text-xs text-[var(--muted-foreground)]">{helper}</p>
          </div>
          <div className="grid h-11 w-11 place-items-center rounded-md bg-[var(--muted)]">
            <Icon className="h-5 w-5 text-[var(--primary)]" />
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export function DashboardPage() {
  const { data = mockAnalytics, isLoading } = useQuery({ queryKey: ["analytics"], queryFn: fetchAnalytics });
  const summary = data.summary;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
        <div>
          <h1 className="text-2xl font-semibold">Revenue pipeline</h1>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">Lead health, sales velocity, and team activity in one operational view.</p>
        </div>
        {isLoading && <div className="h-9 w-32 animate-pulse rounded-md bg-[var(--muted)]" />}
      </div>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard title="Total Leads" value={summary.total} helper="All captured opportunities" icon={Target} />
        <MetricCard title="Converted" value={summary.converted} helper={`${summary.conversionRate}% conversion rate`} icon={CheckCircle2} />
        <MetricCard title="Pending" value={summary.pending} helper="Needs sales action" icon={Clock3} />
        <MetricCard title="Revenue" value={currency(summary.revenue)} helper={`${currency(summary.pipelineValue)} pipeline`} icon={BadgeIndianRupee} />
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <Card>
          <CardHeader>
            <h2 className="font-semibold">Monthly lead analytics</h2>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.monthly}>
                <defs>
                  <linearGradient id="leads" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Area type="monotone" dataKey="leads" stroke="#2563eb" fill="url(#leads)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <h2 className="font-semibold">Top sources</h2>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.sourceCounts}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="_id" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#059669" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader className="flex flex-row items-center gap-2">
          <Activity className="h-4 w-4 text-[var(--primary)]" />
          <h2 className="font-semibold">Recent activity</h2>
        </CardHeader>
        <CardContent className="space-y-3">
          {data.recentActivity.map((item) => (
            <div key={item._id} className="flex items-center justify-between rounded-md bg-[var(--muted)] px-4 py-3 text-sm">
              <span>{item.action.replace(".", " ")}</span>
              <span className="text-[var(--muted-foreground)]">{item.actor?.name || "System"}</span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
