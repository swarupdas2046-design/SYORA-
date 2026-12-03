import Redis from "ioredis";
import blacklistModel from "../models/blacklisted.model.js";

/**
 * Redis client used primarily for fast JWT token blacklisting on logout.
 * Configured via environment variables so credentials stay out of source code.
 */
const redis = new Redis({
  host: process.env.REDIS_HOST,
  port: process.env.REDIS_PORT,
  password: process.env.REDIS_PASSWORD,
  maxRetriesPerRequest: 2,
  retryStrategy(times) {
    // Back off gently instead of spamming connection attempts
    return Math.min(times * 200, 3000);
  },
});

let redisConnected = false;

redis.on("connect", () => {
  redisConnected = true;
  console.log("Server is connected to Redis");
});

redis.on("error", (error) => {
  redisConnected = false;
  console.error("Redis connection warning:", error.message);
});

/**
 * Marks a JWT as blacklisted so logged-out cookies cannot be reused.
 * Tries Redis first for speed and falls back to MongoDB if Redis is unavailable.
 *
 * @param {string} token - Raw JWT string from the user's cookie.
 * @param {number} ttlSeconds - How long the blacklist entry should remain active.
 */
export const blacklistToken = async (token, ttlSeconds = 60 * 60 * 24 * 30) => {
  if (!token) return;

  if (redisConnected) {
    try {
      await redis.set(`bl:${token}`, Date.now().toString(), "EX", ttlSeconds);
      return;
    } catch (error) {
      console.warn("Redis blacklist fallback to MongoDB:", error.message);
    }
  }

  // Fallback persistence in MongoDB so logout still invalidates the token
  await blacklistModel.updateOne(
    { token },
    { $setOnInsert: { token } },
    { upsert: true }
  );
};

/**
 * Checks whether a JWT has already been invalidated via logout.
 * Checks Redis first (supporting both legacy unprefixed keys and `bl:` keys)
 * and falls back to MongoDB when Redis is unreachable.
 *
 * @param {string} token - Raw JWT string from the request cookie.
 * @returns {Promise<boolean>} True when the token is blacklisted.
 */
export const isTokenBlacklisted = async (token) => {
  if (!token) return false;

  if (redisConnected) {
    try {
      const [prefixed, legacy] = await Promise.all([
        redis.get(`bl:${token}`),
        redis.get(token),
      ]);
      if (prefixed || legacy) return true;
    } catch (error) {
      console.warn("Redis read fallback to MongoDB:", error.message);
    }
  }

  const mongoHit = await blacklistModel.findOne({ token }).lean();
  return Boolean(mongoHit);
};

export default redis;
