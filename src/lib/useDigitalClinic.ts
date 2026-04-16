import { useState, useEffect, useMemo, useCallback } from "react";
import { type SurveyRecord } from "@/lib/googlesheets";
import { fetchSurveyData } from "@/lib/googlesheets";

export interface ChartItem {
    name: string;
    count: number;
    pct: number;
}

export interface AgeGroup {
    label: string;
    count: number;
}

export interface SummaryStats {
    totalRespondents: number;
    gamblingRate: number;
    avgAge: number;
    mostCommonScam: string;
    mostRequestedHelp: string;
}

// module-level cache
let cachedData: SurveyRecord[] | null = null;
let fetchPromise: Promise<SurveyRecord[]> | null = null;

function parseCsv(value: string): string[] {
    if (!value || value.trim() === "") return [];
    return value.split(",").map((s) => s.trim()).filter(Boolean);
}

function countItems(records: SurveyRecord[], field: keyof SurveyRecord): ChartItem[] {
    const map = new Map<string, number>();
    for (const r of records) {
        const items = parseCsv(String(r[field] || ""));
        for (const item of items) {
            map.set(item, (map.get(item) || 0) + 1);
        }
    }
    const total = records.length || 1;
    return Array.from(map.entries())
        .map(([name, count]) => ({ name, count, pct: Math.round((count / total) * 100) }))
        .sort((a, b) => b.count - a.count);
}

function countSingle(records: SurveyRecord[], field: keyof SurveyRecord): ChartItem[] {
    const map = new Map<string, number>();
    for (const r of records) {
        const val = String(r[field] || "").trim();
        if (!val) continue;
        map.set(val, (map.get(val) || 0) + 1);
    }
    const total = records.length || 1;
    return Array.from(map.entries())
        .map(([name, count]) => ({ name, count, pct: Math.round((count / total) * 100) }))
        .sort((a, b) => b.count - a.count);
}

export function useDigitalClinic() {
    const [records, setRecords] = useState<SurveyRecord[]>(cachedData || []);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async () => {
        try {
            if (!fetchPromise) {
                fetchPromise = fetchSurveyData();
            }
            const data = await fetchPromise;
            cachedData = data;
            setRecords(data);
            setError(null);
        } catch (e) {
            setError(e instanceof Error ? e.message : "failed to load data");
            // fall back to cache
            if (cachedData) setRecords(cachedData);
        } finally {
            fetchPromise = null;
        }
    }, []);

    useEffect(() => {
        if (!cachedData) load();
    }, [load]);

    const refresh = useCallback(async () => {
        cachedData = null;
        fetchPromise = null;
        await load();
    }, [load]);

    const summary: SummaryStats = useMemo(() => {
        if (!records.length)
            return {
                totalRespondents: 0,
                gamblingRate: 0,
                avgAge: 0,
                mostCommonScam: "—",
                mostRequestedHelp: "—",
            };

        const ages = records.map((r) => r.edad).filter((a) => a > 0);
        const avgAge = ages.length ? Math.round(ages.reduce((a, b) => a + b, 0) / ages.length) : 0;

        const gamblers = records.filter(
            (r) => String(r.gambling).toLowerCase() === "oo",
        ).length;
        const gamblingRate = Math.round((gamblers / records.length) * 100);

        const issues = countItems(records, "online_issues");
        const help = countItems(records, "help_needed");

        return {
            totalRespondents: records.length,
            gamblingRate,
            avgAge,
            mostCommonScam: issues[0]?.name || "—",
            mostRequestedHelp: help[0]?.name || "—",
        };
    }, [records]);

    const gadgetStats = useMemo(() => countItems(records, "gadgets"), [records]);
    const connectionStats = useMemo(() => countItems(records, "internet_connection"), [records]);
    const appStats = useMemo(() => countItems(records, "apps_used"), [records]);
    const issueStats = useMemo(() => countItems(records, "online_issues"), [records]);
    const helpStats = useMemo(() => countItems(records, "help_needed"), [records]);
    const householdInternet = useMemo(() => countSingle(records, "internet_users_at_home"), [records]);
    const gamblingStats = useMemo(() => countSingle(records, "gambling"), [records]);
    const livelihoodStats = useMemo(() => countSingle(records, "kabuhayan"), [records]);

    const ageGroups: AgeGroup[] = useMemo(() => {
        const buckets: Record<string, number> = {
            "18–25": 0,
            "26–35": 0,
            "36–45": 0,
            "46–55": 0,
            "56–65": 0,
            "66+": 0,
        };
        for (const r of records) {
            const age = r.edad;
            if (age <= 0) continue;
            if (age <= 25) buckets["18–25"]++;
            else if (age <= 35) buckets["26–35"]++;
            else if (age <= 45) buckets["36–45"]++;
            else if (age <= 55) buckets["46–55"]++;
            else if (age <= 65) buckets["56–65"]++;
            else buckets["66+"]++;
        }
        return Object.entries(buckets).map(([label, count]) => ({ label, count }));
    }, [records]);

    // recommendations: top 3 help topics by count
    const recommendations = useMemo(() => {
        return helpStats.slice(0, 3).map((item, i) => ({
            rank: i + 1,
            topic: item.name,
            count: item.count,
            pct: item.pct,
        }));
    }, [helpStats]);

    return {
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
    };
}
