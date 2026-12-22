import NodeCache from "node-cache";
import { transformAndFilterRecalls, RecallItem, RawRecall } from "../utils/recallFilter";


const CACHE_TTL_SECONDS = 6 * 60 * 60; // 6 hours

const recallCache = new NodeCache({ stdTTL: CACHE_TTL_SECONDS });

const RECALL_CACHE_KEY = "recalls";

// Using the static JSON file URL with fresh data
const RECALLS_API_URL = "https://recalls-rappels.canada.ca/sites/default/files/opendata-donneesouvertes/HCRSAMOpenData.json";

export const recallService = {
    // helper function to retrieve data from cache
    getRecallFromCache(): RecallItem[] | undefined {
        return recallCache.get<RecallItem[]>(RECALL_CACHE_KEY);
    },

    // helper to store data inside cache
    setRecallsInCache(data: RecallItem[]): void {
        recallCache.set(RECALL_CACHE_KEY, data);
    },

    async fetchAndFilterRecalls(): Promise<RecallItem[]> {
        // check in cache
        const cachedRecalls = this.getRecallFromCache();
        if (cachedRecalls) {
            return cachedRecalls;
        }

        // slow path - fetch from live api and put in cache
        const response = await fetch(RECALLS_API_URL);
        if (!response.ok) {
            throw new Error(`Failed to fetch the recalls: ${response.statusText}`);
        }

        const apiData = await response.json() as RawRecall[];

        const filteredRecalls = transformAndFilterRecalls(apiData, 5, 40);

        this.setRecallsInCache(filteredRecalls);
        return filteredRecalls;
    }

};
