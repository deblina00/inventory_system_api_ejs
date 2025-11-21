const bcrypt = require("bcrypt");
const { v4: uuidv4 } = require("uuid");

async function hashPassword(plain) {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(plain, salt);
}

async function comparePassword(plain, hash) {
  return bcrypt.compare(plain, hash);
}

function generatePassword() {
  // generate a reasonably strong password using uuid + timestamp trimmed
  const raw = uuidv4().replace(/-/g, "");
  return raw.slice(0, 10) + "A1!"; // ensures mix of chars
}

module.exports = { hashPassword, comparePassword, generatePassword };
