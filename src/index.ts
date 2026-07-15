import { CacheClient } from "./client.js";
import logger from "@divine-lab/logger";
import { colorize } from "@divine-lab/logger/colors";
import CacheError from "./errors.js";

/**
 * Cache utility functions for interacting with Redis cache.
 * Provides methods to set, get, and invalidate cache entries.
 */
const cache = {
    /**
     * Get a value from the cache by key. Returns null if the key is not found
     * @param key The cache key to retrieve.
     * @returns The cached value, or null if not found.
     * @throws {CacheError} If there is an error retrieving the value from the cache.
     */
    set: async <T>(key: string, value: T, expireInSecs: number): Promise<void> => {
        try {
            const client = CacheClient.getWriter();
            if (expireInSecs > 0) await client.set(key, JSON.stringify(value), { EX: expireInSecs });
            else await client.set(key, JSON.stringify(value));
        } catch (error) {
            logger.error(`${colorize("red", "[@divine-lab/cache]")} - [CACHE] - Failed to set cache for key "${key}": ${error instanceof Error ? error.message : String(error)}`);
            throw new CacheError("Failed to set cache value.");
        }
    },

    /**
     * Get a value from the cache by key. Returns null if the key is not found
     * @param key The cache key to retrieve.
     * @returns The cached value, or null if not found.
     * @throws {CacheError} If there is an error retrieving the value from the cache.
     */
    get: async <T>(key: string): Promise<T | null> => {
        try {
            const client = CacheClient.getReader();
            const data = await client.get(key);
            if (data === null) return null;
            return JSON.parse(data) as T;
        } catch (error) {
            logger.error(`${colorize("red", "[@divine-lab/cache]")} - [CACHE] - Failed to get cache for key "${key}": ${error instanceof Error ? error.message : String(error)}`);
            throw new CacheError("Failed to get cache value.");
        }
    },

    /**
     * Invalidate cache entries for the given keys. This will remove the keys from the cache and publish an invalidation message to the Redis channel.
     * @param keys An array of cache keys to invalidate.
     * @throws {CacheError} If there is an error invalidating the cache entries.
     */
    invalidate: async (keys: string[]): Promise<void> => {
        try {
            const client = CacheClient.getWriter();
            await client.unlink(keys);
        } catch (error) {
            logger.error(`${colorize("red", "[@divine-lab/cache]")} - [CACHE] - Failed to invalidate cache for keys "${keys.join(", ")}": ${error instanceof Error ? error.message : String(error)}`);
            throw new CacheError("Failed to invalidate cache values.");
        }
    },

    /**
     * Invalidates all cache entries whose key starts with the given prefixes.
     * @warning This operation can be expensive if there are many keys in the cache, as it requires scanning the entire keyspace. Use with caution.
     * @param prefixes An array of key prefixes to invalidate.
     * @throws {CacheError} If there is an error invalidating the cache entries.
     */
    invalidatePrefixes: async (prefixes: string[]): Promise<void> => {
        try {
            const client = CacheClient.getWriter();
            const keys: string[] = [];

            for (const prefix of prefixes) {
                for await (const key of client.scanIterator({ MATCH: `${prefix}*`, COUNT: 100 })) keys.push(...key);
            }
            if (keys.length > 0) await client.unlink(keys);
        } catch (error) {
            logger.error(`${colorize("red", "[@divine-lab/cache]")} - [CACHE] - Failed to invalidate cache for prefix "${prefixes.join(", ")}": ${error instanceof Error ? error.message : String(error)}`);
            throw new CacheError("Failed to invalidate cache values.");
        }
    },
} as const;

export default cache;
