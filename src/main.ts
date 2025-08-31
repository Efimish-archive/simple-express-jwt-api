import 'dotenv/config';
import path from 'path';
import cors from 'cors';
import express from 'express';
import { Client } from 'pg';
import { GenerateKeys } from './utils/getKeys';
import { getAllTSFiles } from './utils/getAllTSFiles';
import { TokenService } from './services/tokens';
import { UserService } from './services/users';
// import { MediaService } from './services/media';
import { expressjwt } from 'express-jwt';
import type { Keys } from './types';

export class MainService {
  public readonly client: Client;
  public readonly tokenService: TokenService;
  public readonly userService: UserService;
  // public readonly mediaService: MediaService;
  private readonly keys: Keys;

  constructor() {
    this.keys = GenerateKeys(path.join(process.cwd(), 'data', 'keys'));
    this.client = new Client({
      host: process.env.host,
      port: Number(process.env.port) || 5432,
      database: process.env.database,
      user: process.env.user,
      password: process.env.password
    });
    this.tokenService = new TokenService(this.client, this.keys);
    this.userService = new UserService(this.client);
    // this.mediaService = new MediaService(this.client);
  }

  async init() {
    await this.client.connect();
  }
}
const mainService = new MainService();

const app = express();
const PORT = 8080;

app.use(express.json());
app.use(cors());
app.use(
  expressjwt({
    // secret: mainService.keys.publicKey,
    secret: mainService.tokenService.getPublicKey(),
    algorithms: ['RS256']
  }).unless({
    path: [
      '/auth/login',
      '/auth/register',
      '/auth/refreshToken'
    ]
  })
);

app.set('service', mainService);

const endpointsPath = path.join(process.cwd(), 'src', 'endpoints');

(async () => {
  await mainService.init();
  for (const endpointPath of getAllTSFiles(endpointsPath)) {
    const fileName = path.basename(endpointPath).slice(0, -3);
    import(endpointPath).then(func => {
      app.use(`/${fileName}`, func.default);
    })
  }
  app.listen(PORT, () => console.log(`Server is live on port: ${PORT}`))
})();
