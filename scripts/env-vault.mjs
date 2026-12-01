#!/usr/bin/env node
/**
 * Zero-dependency AES-256-GCM vault for encrypting `.env` -> `.env.enc`
 * so you can safely back up secrets in Git without exposing plaintext.
 *
 * Usage:
 *   node scripts/env-vault.mjs encrypt
 *   node scripts/env-vault.mjs decrypt
 */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import readline from "node:readline";

const ROOT = process.cwd();
const ENV_PATH = path.join(ROOT, ".env");
const ENC_PATH = path.join(ROOT, ".env.enc");

function askPassphrase(promptText) {
  if (process.env.ENV_VAULT_KEY) {
    return Promise.resolve(process.env.ENV_VAULT_KEY);
  }
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  return new Promise((resolve) => {
    rl.question(promptText, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

function deriveKey(passphrase, salt) {
  return crypto.scryptSync(passphrase, salt, 32);
}

async function encryptEnv() {
  if (!fs.existsSync(ENV_PATH)) {
    console.error("Error: .env file not found.");
    process.exit(1);
  }
  const passphrase = await askPassphrase("Enter a strong vault passphrase: ");
  if (passphrase.length < 8) {
    console.error("Error: Passphrase must be at least 8 characters.");
    process.exit(1);
  }

  const plaintext = fs.readFileSync(ENV_PATH, "utf8");
  const salt = crypto.randomBytes(16);
  const iv = crypto.randomBytes(12);
  const key = deriveKey(passphrase, salt);

  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const ciphertext = Buffer.concat([
    cipher.update(plaintext, "utf8"),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();

  const payload = {
    alg: "aes-256-gcm",
    kdf: "scrypt",
    salt: salt.toString("base64"),
    iv: iv.toString("base64"),
    tag: authTag.toString("base64"),
    data: ciphertext.toString("base64"),
  };

  fs.writeFileSync(ENC_PATH, JSON.stringify(payload, null, 2) + "\n", "utf8");
  console.log("Encrypted .env -> .env.enc successfully.");
  console.log("You can now safely commit & push .env.enc to GitHub.");
}

async function decryptEnv() {
  if (!fs.existsSync(ENC_PATH)) {
    console.error("Error: .env.enc file not found.");
    process.exit(1);
  }
  const passphrase = await askPassphrase("Enter vault passphrase to decrypt: ");
  const payload = JSON.parse(fs.readFileSync(ENC_PATH, "utf8"));

  const salt = Buffer.from(payload.salt, "base64");
  const iv = Buffer.from(payload.iv, "base64");
  const tag = Buffer.from(payload.tag, "base64");
  const data = Buffer.from(payload.data, "base64");
  const key = deriveKey(passphrase, salt);

  try {
    const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
    decipher.setAuthTag(tag);
    const plaintext = Buffer.concat([decipher.update(data), decipher.final()]).toString(
      "utf8"
    );
    fs.writeFileSync(ENV_PATH, plaintext, "utf8");
    console.log("Decrypted .env.enc -> .env successfully.");
  } catch {
    console.error("Error: Wrong passphrase or corrupted .env.enc.");
    process.exit(1);
  }
}

const cmd = process.argv[2];
if (cmd === "encrypt") {
  encryptEnv();
} else if (cmd === "decrypt") {
  decryptEnv();
} else {
  console.log("Usage: node scripts/env-vault.mjs <encrypt|decrypt>");
  process.exit(1);
}
