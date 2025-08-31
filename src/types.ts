import type { Request } from 'express';

export type Token = {
  iat: number,
  exp: number,
  userId: number,
  jti: string,
  aud: string
}

type Auth = {
  auth: Token
};

export type AuthRequst = Request & Auth;

export type Keys = {
  privateKey: string,
  publicKey: string,
};
