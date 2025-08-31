import type { Client } from 'pg';

export class UserService {
  private readonly client: Client;

  constructor(client: Client) {
    this.client = client;
  }

  async getUsers() {
    const resp = await this.client.query(
      'SELECT id, tag, email, created_at FROM users;'
    );
    return resp.rows;
  }

  async getUserWithPassword(tag: string) {
    const resp = await this.client.query(
      'SELECT id, password FROM users\
            WHERE tag=$1',
      [tag]
    );
    if (resp.rowCount === 0) return; //throw new Error('No user found');
    return resp.rows[0];
  }

  async getUser(tag: string) {
    const resp = await this.client.query(
      'SELECT * FROM users\
            JOIN user_profiles\
            ON users.id=user_profiles.user_id\
            WHERE users.tag=$1;',
      [tag]
    );
    if (resp.rows.length === 0) return;
    // throw new Error("Incorrect username or password"); // ????
    const user = resp.rows[0];
    return user;
  }

  async getSessions(id: number) {
    const resp = await this.client.query(
      'SELECT * FROM user_sessions WHERE user_id=$1;',
      [id]
    );
    return resp.rows;
  }

  async addUser(tag: string, email: string, password: string) {
    await this.client.query(
      'INSERT INTO users (tag, email, password, created_at) VALUES ($1, $2, $3, $4);',
      [tag, email, password, new Date()]
    );
    const resp = await this.client.query(
      'SELECT id FROM users WHERE tag=$1;',
      [tag]
    );
    const userId = resp.rows[0].id;
    await this.client.query(
      'INSERT INTO user_profiles (user_id, username, avatar, status) VALUES ($1, $2, $3, $4);',
      [userId, tag, '', '']
    );
  }

  async getTagById(id: number) {
    const resp = await this.client.query(
      'SELECT tag FROM users WHERE id=$1;',
      [id]
    );
    if (resp.rows.length === 0)
      throw new Error('User is not found');
    return resp.rows[0].tag;
  }
}
