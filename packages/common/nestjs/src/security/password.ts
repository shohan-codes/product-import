import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto"
import { promisify } from "node:util"

const scrypt = promisify(scryptCallback)
const KEY_LENGTH = 64

export async function hashPassword(value: string) {
  const salt = randomBytes(16).toString("hex")
  const derived = (await scrypt(value, salt, KEY_LENGTH)) as Buffer
  return `${salt}:${derived.toString("hex")}`
}

export async function verifyPassword(value: string, storedHash: string) {
  const [salt, hash] = storedHash.split(":")
  if (!salt || !hash) return false

  const expected = Buffer.from(hash, "hex")
  const derived = (await scrypt(value, salt, expected.length)) as Buffer
  return expected.length === derived.length && timingSafeEqual(expected, derived)
}
