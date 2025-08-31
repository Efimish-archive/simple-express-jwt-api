import multer from 'multer';
import type { Multer } from 'multer';
import type { Client } from 'pg';

export class MediaService {
  private readonly client: Client;
  public readonly upload: multer.Multer;

  constructor(client: Client) {
    this.client = client;
    this.upload = multer({ dest: 'uploads/' });
  }
}
