// Loads .env, .env.local etc. the same way Next.js does, so the scripts in
// this folder see the same settings as the website.
import { loadEnvConfig } from '@next/env';

loadEnvConfig(process.cwd());
