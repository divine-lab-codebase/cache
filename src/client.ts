import logger from "@divine-lab/logger";
import { colorize } from "@divine-lab/logger/colors";
import { createClient, RedisClientType } from "redis";
import CacheError from "./errors.js";
import GlobalCacheState from "./index.js";

/**
 * CacheClient manages Redis connections for reading, writing, and publishing.
 * It initializes three separate clients for different purposes to optimize performance and reliability.
 * Each client has error handling and reconnection logic to ensure stability.
 */
export class CacheClient {
    private static reader: RedisClientType = createClient({ url: GlobalCacheState.DIVINE_LAB_CACHE_REDIS_URL, password: GlobalCacheState.DIVINE_LAB_CACHE_REDIS_PASSWORD, socket: { reconnectStrategy: 1000 } });
    private static writer: RedisClientType = createClient({ url: GlobalCacheState.DIVINE_LAB_CACHE_REDIS_URL, password: GlobalCacheState.DIVINE_LAB_CACHE_REDIS_PASSWORD, socket: { reconnectStrategy: 1000 } });
    private static publisher: RedisClientType = createClient({ url: GlobalCacheState.DIVINE_LAB_CACHE_REDIS_URL, password: GlobalCacheState.DIVINE_LAB_CACHE_REDIS_PASSWORD, socket: { reconnectStrategy: 1000 } });

    static async init() {
        this.reader.on("error", (err) => logger.error(`${colorize("red", "[@divine-lab/cache]")} - [REDIS]`, `Reader client error: ${err.message}`));
        this.writer.on("error", (err) => logger.error(`${colorize("red", "[@divine-lab/cache]")} - [REDIS]`, `Writer client error: ${err.message}`));

        this.reader.on("reconnecting", () => logger.warn(`${colorize("yellow", "[@divine-lab/cache]")} - [REDIS]`, "Reader client reconnecting..."));
        this.writer.on("reconnecting", () => logger.warn(`${colorize("yellow", "[@divine-lab/cache]")} - [REDIS]`, "Writer client reconnecting..."));

        this.reader.on("connect", () => logger.log(`${colorize("green", "[@divine-lab/cache]")} - [REDIS]`, "Reader client connected"));
        this.writer.on("connect", () => logger.log(`${colorize("green", "[@divine-lab/cache]")} - [REDIS]`, "Writer client connected"));

        const clients = [this.reader, this.writer, this.publisher];
        await Promise.all(clients.map((c) => c.connect()));
    }

    static getReader(): RedisClientType {
        if (!this.reader.isReady) throw new CacheError("Redis reader not ready.");
        return this.reader;
    }

    static getWriter(): RedisClientType {
        if (!this.writer.isReady) throw new CacheError("Redis writer not ready.");
        return this.writer;
    }
}

CacheClient.init().catch((err) => logger.error(`${colorize("red", "[@divine-lab/cache]")} - [REDIS]`, `Failed to initialize Redis clients: ${err.message}`));
