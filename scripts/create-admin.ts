/**
 * Create an admin, or reset an existing admin's password.
 *   npm run create-admin -- --email owner@example.com
 * The password is read from the ADMIN_PASSWORD environment variable or prompted for (input hidden).
 */
import readline from "readline";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { loadEnv } from "./env";
import { AdminUser } from "../models/AdminUser";
import { AdminSession } from "../models/AdminSession";

loadEnv();

function promptHidden(q: string): Promise<string> {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    const out = rl as unknown as { _writeToOutput: (s: string) => void; output: NodeJS.WriteStream };
    let muted = false;
    out._writeToOutput = (s: string) => (muted ? out.output.write("*") : out.output.write(s));
    rl.question(q, (a) => {
      rl.close();
      process.stdout.write("\n");
      resolve(a);
    });
    muted = true;
  });
}

async function main() {
  const i = process.argv.indexOf("--email");
  const email = (i > -1 ? process.argv[i + 1] : process.env.ADMIN_EMAIL)?.toLowerCase().trim();
  if (!email || !/^\S+@\S+\.\S+$/.test(email)) throw new Error("Provide a valid --email.");
  const password = process.env.ADMIN_PASSWORD || (await promptHidden(`Password for ${email} (min 12 chars): `));
  if (password.length < 12 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) throw new Error("Password must be 12+ characters with letters and numbers.");
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is not set.");
  await mongoose.connect(process.env.MONGODB_URI);
  const passwordHash = await bcrypt.hash(password, 12);
  const existing = await AdminUser.findOne({ email });
  if (existing) {
    existing.passwordHash = passwordHash;
    existing.passwordChangedAt = new Date();
    await existing.save();
    await AdminSession.deleteMany({ user: existing._id });
    console.log(`Password reset for ${email}. All existing sessions were signed out.`);
  } else {
    await AdminUser.create({ email, passwordHash, name: "Administrator", role: "owner" });
    console.log(`Admin ${email} created.`);
  }
  await mongoose.disconnect();
}

main().catch(async (e) => {
  console.error(e.message);
  await mongoose.disconnect().catch(() => undefined);
  process.exit(1);
});
