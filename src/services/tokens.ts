import * as jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import type { Client } from 'pg';
import type { Keys, Token } from '../types';

export class TokenService {
  private readonly client: Client;
  private readonly keys: Keys;

  constructor(client: Client, keys: Keys) {
    this.client = client;
    this.keys = keys;
  }

  async generateTokens(userId: number, userIp: string, userAgent: string, userLocation: string) {
    const jwtid = uuidv4();

    const lifeTime = 10 * 60; // 10
    const refreshLifeTime = 30 * 24 * 60 * 60; // 1 month

    const accessToken = jwt.sign(
      {
        userId
      },
      this.keys.privateKey,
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
      this.keys.privateKey,
      {
        algorithm: "RS256",
        expiresIn: refreshLifeTime,
        jwtid,
        audience: "refresh",
      }
    );

    try {
      await this.client.query(
        "INSERT INTO user_sessions (user_id, session_id, user_ip, user_agent, user_location, created_at, life_time, refresh_life_time) VALUES ($1, $2, $3, $4, $5, $6, $7, $8);",
        [userId, jwtid, userIp, userAgent, userLocation, new Date(), lifeTime, refreshLifeTime]
      );
    } catch (err) {
      console.error(err);
      throw new Error("Error saving tokens");
    }

    return {
      accessToken,
      refreshToken
    };
  }

  async removeTokens(jti: string) {
    try {
      await this.client.query(
        "DELETE FROM user_sessions WHERE session_id=$1;",
        [jti]
      )
    } catch (err) {
      console.error(err);
      throw new Error("Error deteting tokens");
    }
  }

  verifyToken(token: string) {
    const data = jwt.verify(token, this.keys.publicKey) as Token;
    return data;
  }

  getPublicKey() { return this.keys.publicKey; }
}
