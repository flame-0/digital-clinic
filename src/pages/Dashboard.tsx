import { useEffect } from "react";
import { useTheme } from "@/lib/useTheme";
import { useDigitalClinic } from "@/lib/useDigitalClinic";
import { useRefreshContext } from "@/lib/RefreshContext";
import {
    Users,
    Dices,
    Calendar,
    ShieldAlert,
    HandHelping,
    Lightbulb,
    Smartphone,
    Wifi,
    AppWindow,
    TrendingUp,
} from "lucide-react";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
} from "recharts";

const PIE_COLORS = {
    light: ["#10b981", "#f59e0b", "#6366f1", "#dc2626", "#06b6d4"],
    dark: ["#4ade80", "#fbbf24", "#818cf8", "#ef4444", "#22d3ee"],
};

export default function Dashboard() {
    const { isDark } = useTheme();
    const {
        summary,
        gadgetStats,
        connectionStats,
        appStats,
        issueStats,
        helpStats,
        householdInternet,
        gamblingStats,
        livelihoodStats,
        ageGroups,
        recommendations,
        error,
        refresh,
    } = useDigitalClinic();

    const { register } = useRefreshContext();
    useEffect(() => {
        register(refresh);
    }, [register, refresh]);

    const pieColors = isDark ? PIE_COLORS.dark : PIE_COLORS.light;

    const tooltipStyle = {
        backgroundColor: isDark ? "#18181b" : "#ffffff",
        border: `1px solid ${isDark ? "#27272a" : "#e4e4e7"}`,
        borderRadius: "12px",
        color: isDark ? "#fafafa" : "#18181b",
        fontSize: "13px",
    };

    const barColor = isDark ? "#4ade80" : "#10b981";
    const barColorAlt = isDark ? "#818cf8" : "#6366f1";

    if (!summary.totalRespondents) {
        return (
            <main className="mx-auto max-w-4xl px-4 pb-12 pt-6 space-y-6">
                {/* skeleton stat cards */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {[1, 2, 3, 4].map((_, i) => (
                        <div
                            key={i}
                            className="animate-pulse rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/30"
                        >
                            <div className="h-3 w-20 rounded bg-zinc-200 dark:bg-zinc-800" />
                            <div className="mt-3 h-7 w-16 rounded bg-zinc-200 dark:bg-zinc-800" />
                        </div>
                    ))}
                </div>
                {/* skeleton charts */}
                {[1, 2, 3].map((_, i) => (
                    <div
                        key={i}
                        className="animate-pulse rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/30"
                    >
                        <div className="h-4 w-44 rounded bg-zinc-200 dark:bg-zinc-800" />
                        <div className="mt-4 h-48 w-full rounded bg-zinc-200 dark:bg-zinc-800" />
                    </div>
                ))}
            </main>
        );
    }

    return (
        <main className="mx-auto max-w-4xl px-4 pb-12 pt-6 space-y-6">
            {error && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-700 dark:border-amber-800/50 dark:bg-amber-900/20 dark:text-amber-400">
                    {error}
                </div>
            )}

            {/* stat cards */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <StatCard
                    icon={Users}
                    label="total respondents"
                    value={summary.totalRespondents}
                />
                <StatCard
                    icon={Calendar}
                    label="avg age"
                    value={summary.avgAge}
                />
                <StatCard
                    icon={Dices}
                    label="gambling rate"
                    value={`${summary.gamblingRate}%`}
                />
                <StatCard
                    icon={ShieldAlert}
                    label="top scam"
                    value={truncate(summary.mostCommonScam, 30)}
                    small
                />
            </div>

            {/* recommendations panel */}
            {recommendations.length > 0 && (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 dark:border-emerald-800/50 dark:bg-emerald-900/10">
                    <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                        <Lightbulb className="h-4 w-4" />
                        recommended teaching priorities
                    </div>
                    <div className="space-y-2">
                        {recommendations.map((rec) => (
                            <div
                                key={rec.rank}
                                className="flex items-start gap-3 rounded-xl bg-white/60 px-4 py-3 dark:bg-zinc-900/40"
                            >
                                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-xs font-bold text-white">
                                    {rec.rank}
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                                        {rec.topic}
                                    </p>
                                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                                        {rec.count} respondents ({rec.pct}%)
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* online issues chart */}
            <ChartCard
                icon={ShieldAlert}
                title="online issues experienced"
            >
                <HorizontalBarChart
                    data={issueStats}
                    color={isDark ? "#ef4444" : "#dc2626"}
                    tooltipStyle={tooltipStyle}
                />
            </ChartCard>

            {/* help needed chart */}
            <ChartCard icon={HandHelping} title="what help they need">
                <HorizontalBarChart
                    data={helpStats}
                    color={barColor}
                    tooltipStyle={tooltipStyle}
                />
            </ChartCard>

            {/* gadgets chart */}
            <ChartCard icon={Smartphone} title="gadgets used">
                <HorizontalBarChart
                    data={gadgetStats}
                    color={barColorAlt}
                    tooltipStyle={tooltipStyle}
                />
            </ChartCard>

            {/* internet connection chart */}
            <ChartCard icon={Wifi} title="internet connection methods">
                <HorizontalBarChart
                    data={connectionStats}
                    color={barColor}
                    tooltipStyle={tooltipStyle}
                />
            </ChartCard>

            {/* apps chart */}
            <ChartCard icon={AppWindow} title="apps used">
                <HorizontalBarChart
                    data={appStats}
                    color={barColorAlt}
                    tooltipStyle={tooltipStyle}
                />
            </ChartCard>

            {/* bottom row: age groups + household internet + gambling */}
            <div className="grid gap-4 md:grid-cols-3">
                {/* age distribution */}
                <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/30">
                    <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                        <Calendar className="h-4 w-4" />
                        age distribution
                    </div>
                    <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={ageGroups}>
                            <CartesianGrid
                                strokeDasharray="3 3"
                                stroke={isDark ? "#27272a" : "#e4e4e7"}
                            />
                            <XAxis
                                dataKey="label"
                                tick={{ fill: isDark ? "#a1a1aa" : "#71717a", fontSize: 11 }}
                            />
                            <YAxis
                                tick={{ fill: isDark ? "#a1a1aa" : "#71717a", fontSize: 11 }}
                                allowDecimals={false}
                            />
                            <Tooltip contentStyle={tooltipStyle} />
                            <Bar dataKey="count" fill={barColor} radius={[6, 6, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* household internet users */}
                <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/30">
                    <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                        <Users className="h-4 w-4" />
                        internet users per household
                    </div>
                    <ResponsiveContainer width="100%" height={200}>
                        <PieChart>
                            <Pie
                                data={householdInternet}
                                dataKey="count"
                                nameKey="name"
                                cx="50%"
                                cy="50%"
                                outerRadius={75}
                                label={(props: any) => `${props.name || ''} (${Math.round((props.percent || 0) * 100)}%)`}
                                labelLine={false}
                                style={{ fontSize: 11 }}
                            >
                                {householdInternet.map((_, i) => (
                                    <Cell
                                        key={i}
                                        fill={pieColors[i % pieColors.length]}
                                    />
                                ))}
                            </Pie>
                            <Tooltip contentStyle={tooltipStyle} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>

                {/* gambling */}
                <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/30">
                    <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                        <Dices className="h-4 w-4" />
                        online gambling
                    </div>
                    <ResponsiveContainer width="100%" height={200}>
                        <PieChart>
                            <Pie
                                data={gamblingStats}
                                dataKey="count"
                                nameKey="name"
                                cx="50%"
                                cy="50%"
                                outerRadius={75}
                                label={(props: any) => `${props.name || ''} (${Math.round((props.percent || 0) * 100)}%)`}
                                labelLine={false}
                                style={{ fontSize: 11 }}
                            >
                                {gamblingStats.map((_, i) => (
                                    <Cell
                                        key={i}
                                        fill={pieColors[i % pieColors.length]}
                                    />
                                ))}
                            </Pie>
                            <Tooltip contentStyle={tooltipStyle} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* livelihood breakdown */}
            <ChartCard icon={TrendingUp} title="livelihood breakdown">
                <HorizontalBarChart
                    data={livelihoodStats}
                    color={barColor}
                    tooltipStyle={tooltipStyle}
                />
            </ChartCard>
        </main>
    );
}

/* ─── helpers ─── */

function truncate(s: string, len: number) {
    return s.length > len ? s.slice(0, len) + "…" : s;
}

function StatCard({
    icon: Icon,
    label,
    value,
    small,
}: {
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    value: string | number;
    small?: boolean;
}) {
    return (
        <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/30">
            <div className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                <Icon className="h-3.5 w-3.5" />
                {label}
            </div>
            <div
                className={`mt-1 font-mono font-bold text-zinc-900 dark:text-zinc-100 ${
                    small ? "text-sm leading-snug" : "text-2xl"
                }`}
            >
                {value}
            </div>
        </div>
    );
}

function ChartCard({
    icon: Icon,
    title,
    children,
}: {
    icon: React.ComponentType<{ className?: string }>;
    title: string;
    children: React.ReactNode;
}) {
    return (
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/30">
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                <Icon className="h-4 w-4" />
                {title}
            </div>
            {children}
        </div>
    );
}

function HorizontalBarChart({
    data,
    color,
    tooltipStyle,
}: {
    data: { name: string; count: number; pct: number }[];
    color: string;
    tooltipStyle: React.CSSProperties;
}) {
    const chartData = data.map((d) => ({
        name: d.name.length > 40 ? d.name.slice(0, 40) + "…" : d.name,
        count: d.count,
        fullName: d.name,
    }));

    const chartHeight = Math.max(chartData.length * 40, 100);

    return (
        <ResponsiveContainer width="100%" height={chartHeight}>
            <BarChart data={chartData} layout="vertical" margin={{ left: 10 }}>
                <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={tooltipStyle.color === "#fafafa" ? "#27272a" : "#e4e4e7"}
                />
                <XAxis
                    type="number"
                    tick={{ fill: tooltipStyle.color === "#fafafa" ? "#a1a1aa" : "#71717a", fontSize: 11 }}
                    allowDecimals={false}
                />
                <YAxis
                    dataKey="name"
                    type="category"
                    width={180}
                    tick={{ fill: tooltipStyle.color === "#fafafa" ? "#a1a1aa" : "#71717a", fontSize: 11 }}
                />
                <Tooltip
                    contentStyle={tooltipStyle}
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    formatter={(value: any, _name: any, props: any) => [
                        `${value} respondents`,
                        props.payload?.fullName || "",
                    ]}
                />
                <Bar dataKey="count" fill={color} radius={[0, 6, 6, 0]} />
            </BarChart>
        </ResponsiveContainer>
    );
}
