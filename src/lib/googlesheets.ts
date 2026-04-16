const GOOGLE_SCRIPT_URL = import.meta.env.VITE_GOOGLE_SCRIPT_URL || "";

export interface SurveyPayload {
    timestamp: string;
    pangalan: string;
    edad: number;
    tirahan: string;
    kabuhayan: string;
    internet_users_at_home: string;
    gadgets: string;
    internet_connection: string;
    apps_used: string;
    gambling: string;
    online_issues: string;
    help_needed: string;
}

export interface SurveyRecord {
    timestamp: string;
    edad: number;
    kabuhayan: string;
    internet_users_at_home: string;
    gadgets: string;
    internet_connection: string;
    apps_used: string;
    gambling: string;
    online_issues: string;
    help_needed: string;
}

export async function submitSurvey(data: SurveyPayload): Promise<void> {
    if (!GOOGLE_SCRIPT_URL) {
        throw new Error("GOOGLE_SCRIPT_URL is not set");
    }

    const response = await fetch(GOOGLE_SCRIPT_URL, {
        method: "POST",
        headers: {
            "Content-Type": "text/plain;charset=utf-8",
        },
        body: JSON.stringify(data),
        mode: "no-cors",
    });

    // google apps script with no-cors returns opaque response
    // we can't read the body, but if fetch didn't throw, we assume success
    if (response.type === "opaque") {
        return;
    }

    if (!response.ok) {
        throw new Error(`submission failed: ${response.statusText}`);
    }
}

export async function fetchSurveyData(): Promise<SurveyRecord[]> {
    if (!GOOGLE_SCRIPT_URL) {
        throw new Error("GOOGLE_SCRIPT_URL is not set");
    }

    const response = await fetch(GOOGLE_SCRIPT_URL, {
        method: "GET",
        redirect: "follow",
    });

    if (!response.ok) {
        throw new Error(`fetch failed: ${response.statusText}`);
    }

    return response.json();
}
