import { isWithinLastNDays } from "./dateWindow";

// one record from the Health Canada recalls open data file (only the fields we read)
export interface RawRecall {
    NID?: unknown;
    Title?: unknown;
    Category?: unknown;
    "Last updated"?: unknown;
    "Last Updated"?: unknown;
    lastUpdated?: unknown;
    [key: string]: unknown;
}

export interface RecallItem {
    id: string;
    title: string;
    category: string;
    date: Date;
    raw: RawRecall;
}

export function transformAndFilterRecalls(rawRecalls: RawRecall[], daysWindow: number = 5, maxItem: number = 40, now: Date = new Date()): RecallItem[] {
    // map raw data to RecallItem interface
    const mapped: RecallItem[] = rawRecalls.map((item) => {
        const id = String(item.NID ?? "");
        const title = String(item.Title ?? "");
        const category = String(item.Category ?? "");

        const dateStr = String(item["Last updated"] ?? item["Last Updated"] ?? item.lastUpdated ?? "").trim();
        const date = dateStr
            ? new Date(dateStr.includes("T") ? dateStr : `${dateStr}T00:00:00Z`)
            : new Date(0);

        return {
            id, title, category, date, raw: item
        };

    });

    // filter by recentness
    const recent = mapped.filter((item) => isWithinLastNDays(item.date, daysWindow, now));

    // sort newest to oldest
    recent.sort((a, b) => b.date.getTime() - a.date.getTime());


    // cap to maxItems
    return recent.slice(0, maxItem);
}
