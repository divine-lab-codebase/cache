import logger from "@divine-lab/logger";
import { colorize } from "@divine-lab/logger/colors";

const GLOBAL_CACHE_KEY = Symbol.for("divine-lab/cache");
type GlobalCacheKey = {
    DIVINE_LAB_CACHE_REDIS_URL: string;
    DIVINE_LAB_CACHE_REDIS_PASSWORD: string | undefined;
};

type GlobalCacheState = typeof globalThis & { [GLOBAL_CACHE_KEY]?: GlobalCacheKey };
const globalCacheState: GlobalCacheState = globalThis as GlobalCacheState;

if (!globalCacheState[GLOBAL_CACHE_KEY]) {
    const DIVINE_LAB_CACHE_INITIALIZATION_LOGS = process.env.DIVINE_LAB_CACHE_INITIALIZATION_LOGS !== "false";
    if (DIVINE_LAB_CACHE_INITIALIZATION_LOGS) {
        logger.raw(`${colorize("red", "[@divine-lab/cache]")} - Initializing global cache state.`);
        logger.raw(`${colorize("red", "[@divine-lab/cache]")} - If you want to disable this log, set the env variable ${colorize("gray", "DIVINE_LAB_CACHE_INITIALIZATION_LOGS")} to ${colorize("cyan", "false")}.`);
    }

    const DIVINE_LAB_CACHE_REDIS_URL = process.env.DIVINE_LAB_CACHE_REDIS_URL;
    const DIVINE_LAB_CACHE_REDIS_PASSWORD = process.env.DIVINE_LAB_CACHE_REDIS_PASSWORD;

    if (!DIVINE_LAB_CACHE_REDIS_URL) logger.exit(1, `${colorize("red", "[@divine-lab/cache]")} => ${colorize("gray", "DIVINE_LAB_CACHE_REDIS_URL")} env variable is not set, please set it to the redis url to use as a cache.`);
    if (!DIVINE_LAB_CACHE_REDIS_PASSWORD) logger.warn(`${colorize("yellow", "[@divine-lab/cache]")} => ${colorize("gray", "DIVINE_LAB_CACHE_REDIS_PASSWORD")} env variable is not set, Set it if the redis instance requires a password.`);

    if (DIVINE_LAB_CACHE_INITIALIZATION_LOGS) {
        logger.raw(`${colorize("green", "[@divine-lab/cache]")} - Global cache state initialized with Redis URL ${colorize("gray", "DIVINE_LAB_CACHE_REDIS_URL")}: ${colorize("cyan", DIVINE_LAB_CACHE_REDIS_URL)}`);
        logger.raw(`${colorize("green", "[@divine-lab/cache]")} - Global cache state initialized with Redis Password ${colorize("gray", "DIVINE_LAB_CACHE_REDIS_PASSWORD")}: ${colorize(DIVINE_LAB_CACHE_REDIS_PASSWORD ? "green" : "red", DIVINE_LAB_CACHE_REDIS_PASSWORD ? "set" : "undefined")}`);
    }

    globalCacheState[GLOBAL_CACHE_KEY] = {
        DIVINE_LAB_CACHE_REDIS_URL,
        DIVINE_LAB_CACHE_REDIS_PASSWORD,
    };
}

export default globalCacheState[GLOBAL_CACHE_KEY] as GlobalCacheKey;
