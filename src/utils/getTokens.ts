import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { Client } from 'pg';

/**
 * Generates access and refresh tokens
 * @param key - private key to sign with
 */
export const generateTokens = async (client: Client, key: string, userId: number, userIp: string, userAgent: string) => {
  const jwtid = uuidv4();

  const lifeTime = 10 * 60; // 10 minutes
  const refreshLifeTime = 30 * 24 * 60 * 60; // 1 month

  const accessToken = jwt.sign(
    {
      userId
    },
    key,
    {
      algorithm: "RS256",
      expiresIn: lifeTime,
      jwtid,
      audience: "api",
    }
  );
  const refreshToken = jwt.sign(
    {
      userId
    },
    key,
    {
      algorithm: "RS256",
      expiresIn: refreshLifeTime,
      jwtid,
      audience: "refresh",
    }
  );

  try {
    await client.query(
      "INSERT INTO user_sessions (user_id, session_id, user_ip, user_agent, created_at, life_time, refresh_life_time) VALUES ($1, $2, $3, $4, $5, $6, $7);",
      [userId, jwtid, userIp, userAgent, new Date(), lifeTime, refreshLifeTime]
    );
  } catch (err) {
    console.error(err);
    // ERROR
  }

  return {
    accessToken,
    refreshToken
  };
}
