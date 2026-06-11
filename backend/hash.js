import bcrypt from "bcryptjs";

const hash = await bcrypt.hash("Silverio_123", 10);
console.log(hash);