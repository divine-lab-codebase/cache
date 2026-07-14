/**
 * Custom error class for cache-related errors.
 */
export default class CacheError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "CacheError";
    }
}
