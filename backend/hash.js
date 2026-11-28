// Prints a bcrypt hash for a password, e.g. to set an admin password directly in MySQL:
//   node hash.js "YourNewPassword_123"
//   UPDATE users SET password = '<printed hash>' WHERE email = 'admin@example.com' AND role = 'Admin';
// Never hardcode real passwords in this file.
import bcrypt from "bcryptjs";

const password = process.argv[2];
if (!password) {
  console.error('Usage: node hash.js "<password>"');
  process.exit(1);
}

console.log(await bcrypt.hash(password, 10));
