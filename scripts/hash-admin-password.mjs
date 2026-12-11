#!/usr/bin/env node
/**
 * Generates a salted scrypt password hash and random session secret
 * for the Y V R Chilli hardened /admin portal.
 *
 * Usage:
 *   npm run admin:hash -- "YourStrongPassword123!"
 */
import crypto from "node:crypto";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

async function main() {
  let password = process.argv[2];

  if (!password) {
    const rl = readline.createInterface({ input, output });
    password = await rl.question("Enter your chosen Admin Password (min 12 chars): ");
    rl.close();
  }

  password = password.trim();
  if (password.length < 12) {
    console.error("\nError: Please use a strong password of at least 12 characters.");
    process.exit(1);
  }

  const salt = crypto.randomBytes(16).toString("hex");
  const derivedKey = crypto.scryptSync(password, salt, 64).toString("hex");
  const passwordHash = `scrypt:${salt}:${derivedKey}`;
  const sessionSecret = crypto.randomBytes(32).toString("hex");

  console.log("\nPaste these 3 lines into your .env.local (and Vercel Environment Variables):\n");
  console.log(`ADMIN_USERNAME="yvradmin"`);
  console.log(`ADMIN_PASSWORD_HASH="${passwordHash}"`);
  console.log(`ADMIN_SESSION_SECRET="${sessionSecret}"\n`);
}

main();
