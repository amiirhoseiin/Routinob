import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scryptAsync = promisify(scrypt);
const KEY_LENGTH = 64;
const PASSWORD_FORMAT = "scrypt";

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const derivedKey = (await scryptAsync(
    password,
    salt,
    KEY_LENGTH,
  )) as Buffer;

  return `${PASSWORD_FORMAT}:${salt}:${derivedKey.toString("hex")}`;
}

export async function verifyPassword(password: string, storedHash: string) {
  const [format, salt, keyHex] = storedHash.split(":");

  if (
    format !== PASSWORD_FORMAT ||
    !salt ||
    !keyHex ||
    keyHex.length !== KEY_LENGTH * 2
  ) {
    return false;
  }

  const storedKey = Buffer.from(keyHex, "hex");
  const derivedKey = (await scryptAsync(
    password,
    salt,
    KEY_LENGTH,
  )) as Buffer;

  return (
    storedKey.length === derivedKey.length &&
    timingSafeEqual(storedKey, derivedKey)
  );
}
