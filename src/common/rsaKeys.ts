import fs from 'fs';
import path from 'path';

const keyPath = path.join(__dirname, '..', 'keys');

export const RSA_KEYS: Record<number, { block128: string; block74: string }> = {
  1: {
    block128: fs.readFileSync(path.join(keyPath, 'version_1', 'block128.pem'), 'utf8'),
    block74: fs.readFileSync(path.join(keyPath, 'version_1', 'block74.pem'), 'utf8'),
  },
  2: {
    block128: fs.readFileSync(path.join(keyPath, 'version_2', 'block128.pem'), 'utf8'),
    block74: fs.readFileSync(path.join(keyPath, 'version_2', 'block74.pem'), 'utf8'),
  },
};