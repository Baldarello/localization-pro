// TOTP (RFC 6238) hand-rolled con node:crypto: HMAC-SHA1 + base32, zero dipendenze.
const crypto = require("crypto");

const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

const base32Encode = (buf) => {
  let bits = 0;
  let value = 0;
  let out = "";
  for (const byte of buf) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      out += B32[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) out += B32[(value << (5 - bits)) & 31];
  return out;
};

const base32Decode = (str) => {
  let bits = 0;
  let value = 0;
  const out = [];
  for (const ch of str.toUpperCase().replace(/=+$/, "")) {
    const idx = B32.indexOf(ch);
    if (idx === -1) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return Buffer.from(out);
};

const generateSecret = () => base32Encode(crypto.randomBytes(20)); // 160 bit, standard TOTP

const hotp = (secret, counter) => {
  const key = base32Decode(secret);
  const buf = Buffer.alloc(8);
  buf.writeBigUInt64BE(BigInt(counter));
  const digest = crypto.createHmac("sha1", key).update(buf).digest();
  const offset = digest[digest.length - 1] & 0x0f;
  const code = ((digest[offset] & 0x7f) << 24) | (digest[offset + 1] << 16) | (digest[offset + 2] << 8) | digest[offset + 3];
  return String(code % 1e6).padStart(6, "0");
};

// Verifica un codice TOTP con finestra +/- window step (default 1 = 30s prima/dopo).
const verifyTotp = (secret, code, window = 1) => {
  if (!secret || typeof code !== "string" || !/^\d{6}$/.test(code.trim())) return false;
  const counter = Math.floor(Date.now() / 1000 / 30);
  for (let i = -window; i <= window; i++) {
    if (hotp(secret, counter + i) === code.trim()) return true;
  }
  return false;
};

const otpauthUrl = (secret, email) =>
  `otpauth://totp/${encodeURIComponent("LocalizationPro")}:${encodeURIComponent(email)}?secret=${secret}&issuer=${encodeURIComponent("LocalizationPro")}&algorithm=SHA1&digits=6&period=30`;

const hashCode = (code) => crypto.createHash("sha256").update(String(code).trim()).digest("hex");

// 10 recovery codes monouso; salvo solo gli hash.
const generateRecoveryCodes = () => {
  const codes = [];
  for (let i = 0; i < 10; i++) codes.push(crypto.randomBytes(4).toString("hex").toUpperCase()); // 8 caratteri
  return { codes, hashes: codes.map(hashCode) };
};

// Ritorna true se il codice e' TOTP valido oppure un recovery code (in quel caso lo consuma).
const verifyTwoFactor = (user, code) => {
  if (!user || !user.twoFactorEnabled || !code) return false;
  if (verifyTotp(user.twoFactorSecret, String(code))) return true;
  if (user.recoveryCodes) {
    let hashes = [];
    try {
      hashes = JSON.parse(user.recoveryCodes);
    } catch (e) {
      hashes = [];
    }
    const h = hashCode(code);
    const idx = hashes.indexOf(h);
    if (idx !== -1) {
      hashes.splice(idx, 1);
      user.recoveryCodes = JSON.stringify(hashes);
      return "recovery";
    }
  }
  return false;
};

module.exports = { generateSecret, verifyTotp, otpauthUrl, generateRecoveryCodes, hashCode, verifyTwoFactor };
