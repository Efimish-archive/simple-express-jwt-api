import fs from 'fs';
import { join } from 'path';
import crypto from 'crypto';

/**
 * Generates/reads a keypair
 * @param path - where to place keys
 */
export const GenerateKeys = (path: string) => {
  try {
    const privateKeyFile = join(path, 'private.key');
    const publicKeyFile = join(path, 'public.key');
    if (!fs.existsSync(privateKeyFile) || !fs.existsSync(publicKeyFile)) {
      console.warn('Generating JWT key pair');
      // ключей нет => формируем пару
      const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
        modulusLength: 2048,
        publicKeyEncoding: {
          type: 'spki',
          format: 'pem'
        },
        privateKeyEncoding: {
          type: 'pkcs8',
          format: 'pem'
        }
      });
      fs.writeFileSync(privateKeyFile, privateKey, 'utf8');
      console.warn(`Private key is saved to: ${privateKeyFile}`);
      fs.writeFileSync(publicKeyFile, publicKey, 'utf8');
      console.warn(`Public key is saved to: ${publicKeyFile}`);
      return {
        privateKey,
        publicKey
      };
    }
    const privateKey = fs.readFileSync(privateKeyFile, 'utf8');
    const publicKey = fs.readFileSync(publicKeyFile, 'utf8');
    return {
      privateKey,
      publicKey
    };
  } catch (err) {
    // console.error(err.message);
    throw new Error('Error reading/creating keys');
  }
};
