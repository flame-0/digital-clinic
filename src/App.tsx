import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast, Toaster } from "sonner";
import {
    User,
    Calendar,
    MapPin,
    Briefcase,
    Wifi,
    Smartphone,
    AppWindow,
    Dices,
    ShieldAlert,
    HandHelping,
    Send,
    Loader2,
    RotateCcw,
    Users,
} from "lucide-react";
import { submitSurvey } from "@/lib/googlesheets";
import type { SurveyPayload } from "@/lib/googlesheets";

const GADGET_OPTIONS = [
    "sariling smartphone",
    "nakikihiram ng smartphone",
    "sariling computer",
    "pisonet",
];

const CONNECTION_OPTIONS = [
    "mobile data",
    "hulog-piso wi-fi / pisonet",
    "nakiki-connect sa wi-fi ng kapitbahay o barangay",
    "sariling wi-fi sa bahay",
];

const APP_OPTIONS = [
    "facebook/messenger",
    "youtube",
    "tiktok",
    "online shopping (e.g., shopee, tiktok shop, lazada)",
];

const ISSUE_OPTIONS = [
    'may nag-text ng pekeng alok na trabaho o "nanalo" sa raffle',
    "na-hack o may nag-login sa facebook/messenger",
    "naloko ng online seller",
    "may nanghingi ng gcash otp o nabawasan ang laman ng gcash",
    "wala pa naman / hindi sigurado",
];

const HELP_OPTIONS = [
    "paano protektahan ang gcash at facebook para hindi ma-hack",
    "paano malalaman kung scam ang text o chat",
    "paano gumamit ng internet para maghanap ng trabaho o pagkakakitaan",
    "paano maging ligtas ang mga bata sa paggamit ng internet",
    "paano mag-register ng sim",
    "paano malalaman kung fake o ai ang video/picture",
    "paano malalaman kung fake ang isang news",
];

const HOUSEHOLD_OPTIONS = ["1-2", "3-5", "higit sa 5"];

interface FormData {
    pangalan: string;
    edad: number | "";
    tirahan: string;
    kabuhayan: string;
    internetUsersAtHome: string;
    gadgets: string[];
    gadgetOther: string;
    internetConnection: string[];
    connectionOther: string;
    appsUsed: string[];
    appOther: string;
    gambling: string;
    onlineIssues: string[];
    issueOther: string;
    helpNeeded: string[];
    helpOther: string;
}

const initialForm: FormData = {
    pangalan: "",
    edad: "",
    tirahan: "",
    kabuhayan: "",
    internetUsersAtHome: "",
    gadgets: [],
    gadgetOther: "",
    internetConnection: [],
    connectionOther: "",
    appsUsed: [],
    appOther: "",
    gambling: "",
    onlineIssues: [],
    issueOther: "",
    helpNeeded: [],
    helpOther: "",
};

function CheckboxGroup({
    label,
    icon: Icon,
    options,
    selected,
    onChange,
    otherValue,
    onOtherChange,
}: {
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    options: string[];
    selected: string[];
    onChange: (items: string[]) => void;
    otherValue: string;
    onOtherChange: (val: string) => void;
}) {
    const toggle = (item: string) => {
        onChange(
            selected.includes(item)
                ? selected.filter((s) => s !== item)
                : [...selected, item],
        );
    };

    return (
        <div className="space-y-2">
            <Label className="flex items-center gap-2 text-sm font-medium text-zinc-600 dark:text-zinc-300">
                <Icon className="h-3.5 w-3.5" />
                {label}
            </Label>
            <div className="grid gap-2">
                {options.map((opt) => (
                    <button
                        key={opt}
                        type="button"
                        onClick={() => toggle(opt)}
                        className={`min-h-12 rounded-xl border px-4 py-3 text-left text-base transition-all active:scale-95 ${
                            selected.includes(opt)
                                ? "border-emerald-400 bg-emerald-100 text-emerald-700 dark:border-[#4ade80]/40 dark:bg-[#4ade80]/15 dark:text-[#4ade80]"
                                : "border-zinc-300 bg-zinc-100 text-zinc-600 hover:bg-zinc-200 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                        }`}
                    >
                        {opt}
                    </button>
                ))}
                <Input
                    placeholder="other (specify)"
                    value={otherValue}
                    onChange={(e) => onOtherChange(e.target.value)}
                    className="h-12 rounded-xl border-zinc-300 bg-zinc-100 px-4 text-base text-zinc-900 placeholder:text-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
                />
            </div>
        </div>
    );
}

export default function App() {
    const [form, setForm] = useState<FormData>(initialForm);
    const [submitting, setSubmitting] = useState(false);

    const update = <K extends keyof FormData>(key: K, value: FormData[K]) =>
        setForm((prev) => ({ ...prev, [key]: value }));

    const reset = () => setForm(initialForm);

    const handleSubmit = async () => {
        if (!form.pangalan.trim()) {
            toast.error("pangalan is required");
            return;
        }

        setSubmitting(true);
        try {
            const mergeWithOther = (items: string[], other: string) => {
                const all = [...items];
                if (other.trim()) all.push(other.trim());
                return all.join(", ");
            };

            const payload: SurveyPayload = {
                timestamp: new Date().toISOString(),
                pangalan: form.pangalan,
                edad: Number(form.edad) || 0,
                tirahan: form.tirahan,
                kabuhayan: form.kabuhayan,
                internet_users_at_home: form.internetUsersAtHome,
                gadgets: mergeWithOther(form.gadgets, form.gadgetOther),
                internet_connection: mergeWithOther(form.internetConnection, form.connectionOther),
                apps_used: mergeWithOther(form.appsUsed, form.appOther),
                gambling: form.gambling,
                online_issues: mergeWithOther(form.onlineIssues, form.issueOther),
                help_needed: mergeWithOther(form.helpNeeded, form.helpOther),
            };

            await submitSurvey(payload);
            toast.success("data submitted!");
            reset();
        } catch {
            toast.error("failed to submit");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <>
            <Toaster position="top-center" richColors />
            <main className="mx-auto max-w-lg space-y-3 px-4 pb-10 pt-6">
                {/* section: profile */}
                <section className="space-y-4">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                        respondent profile
                    </h2>

                    <div className="space-y-1.5">
                        <Label className="flex items-center gap-2 text-sm font-medium text-zinc-600 dark:text-zinc-300">
                            <User className="h-3.5 w-3.5" /> pangalan
                        </Label>
                        <Input
                            placeholder="e.g., maria dela cruz"
                            value={form.pangalan}
                            onChange={(e) => update("pangalan", e.target.value)}
                            className="h-12 rounded-xl border-zinc-300 bg-zinc-100 px-4 text-base text-zinc-900 placeholder:text-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <Label className="flex items-center gap-2 text-sm font-medium text-zinc-600 dark:text-zinc-300">
                            <Calendar className="h-3.5 w-3.5" /> edad
                        </Label>
                        <Input
                            type="number"
                            placeholder="0"
                            value={form.edad}
                            onChange={(e) =>
                                update("edad", e.target.value === "" ? "" : Number(e.target.value))
                            }
                            className="h-12 rounded-xl border-zinc-300 bg-zinc-100 px-4 font-mono text-base text-zinc-900 placeholder:text-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <Label className="flex items-center gap-2 text-sm font-medium text-zinc-600 dark:text-zinc-300">
                            <MapPin className="h-3.5 w-3.5" /> tirahan
                        </Label>
                        <Input
                            placeholder="e.g., bagong silang, navotas"
                            value={form.tirahan}
                            onChange={(e) => update("tirahan", e.target.value)}
                            className="h-12 rounded-xl border-zinc-300 bg-zinc-100 px-4 text-base text-zinc-900 placeholder:text-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <Label className="flex items-center gap-2 text-sm font-medium text-zinc-600 dark:text-zinc-300">
                            <Briefcase className="h-3.5 w-3.5" /> kabuhayan
                        </Label>
                        <Input
                            placeholder="e.g., nagtitinda, welder"
                            value={form.kabuhayan}
                            onChange={(e) => update("kabuhayan", e.target.value)}
                            className="h-12 rounded-xl border-zinc-300 bg-zinc-100 px-4 text-base text-zinc-900 placeholder:text-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
                        />
                    </div>
                </section>

                {/* section: internet usage */}
                <section className="space-y-4">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                        internet usage
                    </h2>

                    <div className="space-y-2">
                        <Label className="flex items-center gap-2 text-sm font-medium text-zinc-600 dark:text-zinc-300">
                            <Users className="h-3.5 w-3.5" /> ilang tao ang gumagamit ng internet sa bahay
                        </Label>
                        <div className="flex gap-3">
                            {HOUSEHOLD_OPTIONS.map((opt) => (
                                <button
                                    key={opt}
                                    type="button"
                                    onClick={() => update("internetUsersAtHome", opt)}
                                    className={`h-12 flex-1 rounded-xl border px-3 text-base font-medium transition-all active:scale-95 ${
                                        form.internetUsersAtHome === opt
                                            ? "border-emerald-400 bg-emerald-100 text-emerald-700 dark:border-[#4ade80]/40 dark:bg-[#4ade80]/15 dark:text-[#4ade80]"
                                            : "border-zinc-300 bg-zinc-100 text-zinc-600 hover:bg-zinc-200 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                                    }`}
                                >
                                    {opt}
                                </button>
                            ))}
                        </div>
                    </div>

                    <CheckboxGroup
                        label="anong gadget ang madalas ginagamit"
                        icon={Smartphone}
                        options={GADGET_OPTIONS}
                        selected={form.gadgets}
                        onChange={(v) => update("gadgets", v)}
                        otherValue={form.gadgetOther}
                        onOtherChange={(v) => update("gadgetOther", v)}
                    />

                    <CheckboxGroup
                        label="paano nakakakonekta sa internet"
                        icon={Wifi}
                        options={CONNECTION_OPTIONS}
                        selected={form.internetConnection}
                        onChange={(v) => update("internetConnection", v)}
                        otherValue={form.connectionOther}
                        onOtherChange={(v) => update("connectionOther", v)}
                    />

                    <CheckboxGroup
                        label="ano-ano ang mga ginagamit na apps"
                        icon={AppWindow}
                        options={APP_OPTIONS}
                        selected={form.appsUsed}
                        onChange={(v) => update("appsUsed", v)}
                        otherValue={form.appOther}
                        onOtherChange={(v) => update("appOther", v)}
                    />
                </section>

                {/* section: safety */}
                <section className="space-y-4">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                        online safety
                    </h2>

                    <div className="space-y-2">
                        <Label className="flex items-center gap-2 text-sm font-medium text-zinc-600 dark:text-zinc-300">
                            <Dices className="h-3.5 w-3.5" /> naglalaro ba ng sugal
                        </Label>
                        <div className="flex gap-3">
                            {["oo", "hindi"].map((opt) => (
                                <button
                                    key={opt}
                                    type="button"
                                    onClick={() => update("gambling", opt)}
                                    className={`h-12 flex-1 rounded-xl border px-3 text-base font-medium transition-all active:scale-95 ${
                                        form.gambling === opt
                                            ? "border-emerald-400 bg-emerald-100 text-emerald-700 dark:border-[#4ade80]/40 dark:bg-[#4ade80]/15 dark:text-[#4ade80]"
                                            : "border-zinc-300 bg-zinc-100 text-zinc-600 hover:bg-zinc-200 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                                    }`}
                                >
                                    {opt}
                                </button>
                            ))}
                        </div>
                    </div>

                    <CheckboxGroup
                        label="may naranasan na bang isyu o panloloko online"
                        icon={ShieldAlert}
                        options={ISSUE_OPTIONS}
                        selected={form.onlineIssues}
                        onChange={(v) => update("onlineIssues", v)}
                        otherValue={form.issueOther}
                        onOtherChange={(v) => update("issueOther", v)}
                    />

                    <CheckboxGroup
                        label="ano-ano ang mga kailangan pang tulong"
                        icon={HandHelping}
                        options={HELP_OPTIONS}
                        selected={form.helpNeeded}
                        onChange={(v) => update("helpNeeded", v)}
                        otherValue={form.helpOther}
                        onOtherChange={(v) => update("helpOther", v)}
                    />
                </section>

                {/* actions */}
                <div className="flex gap-3 pt-4">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={reset}
                        className="h-12 flex-1 rounded-xl border-zinc-300 bg-zinc-100 font-medium text-zinc-600 hover:bg-zinc-200 hover:text-zinc-900 active:scale-[0.98] dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                    >
                        <RotateCcw className="h-4 w-4" />
                        reset
                    </Button>
                    <Button
                        type="button"
                        onClick={handleSubmit}
                        disabled={submitting}
                        className="h-12 flex-[2] gap-2 rounded-xl bg-emerald-600 font-medium text-white hover:bg-emerald-700 active:scale-[0.98] disabled:opacity-50 dark:bg-[#4ade80] dark:text-zinc-950 dark:hover:bg-[#22c55e]"
                    >
                        {submitting ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                            <Send className="h-4 w-4" />
                        )}
                        {submitting ? "submitting..." : "submit"}
                    </Button>
                </div>
            </main>
        </>
    );
}
