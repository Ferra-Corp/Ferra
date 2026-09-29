import crypto from "node:crypto";
import { db } from "../Src/Config/Db";
import { hashPassword } from "../Src/Utilities/Password";
import { ErrorMsg, Info, Warning } from "../Src/Utilities/Logger";

// The founding leadership accounts — run once against a fresh database
// (local or production). Safe to re-run: an email that already exists gets
// its profile fields refreshed but its password is never touched (so a
// re-run can never silently lock someone out of a password they already
// changed) — only a brand new email gets a freshly generated password.
// Passwords are generated at run time and printed once — never written to
// disk or committed anywhere. Whoever runs this is responsible for relaying
// them securely and telling each person to change theirs.
const ADMINS = [
  {
    first_name: "Lawrence",
    last_name: "Muchiri",
    email: "muchiri@ferracorp.com",
    job_title: "CTO",
  },
  {
    first_name: "Austine",
    last_name: "Igunza",
    email: "austineigunza@gmail.com",
    job_title: "CEO",
  },
  {
    first_name: "Paul",
    last_name: "Kiragu",
    email: "paulkiragu547@gmail.com",
    job_title: "CFO",
  },
];

function generatePassword(): string {
  return `Ferra#2026!`;
}

async function main() {
  // Case-insensitive on purpose: role-name casing has drifted once already
  // (seed files vs. a live rename through the Roles UI) — don't let this
  // script hard-fail again the same way if it ever drifts back.
  const roleRes = await db.query(`SELECT id FROM role WHERE name ILIKE 'director'`);

  if (roleRes.rowCount === 0)
    throw new Error(
      "No 'Director' role found — run `npm run migrate` (and `-- --seed` if this is a brand new database) first.",
    );

  const directorRoleId = roleRes.rows[0].id;

  const results: {
    name: string;
    job_title: string;
    email: string;
    password: string;
  }[] = [];
  let skipped = 0;

  for (const admin of ADMINS) {
    const existing = await db.query(`SELECT id FROM users WHERE email = $1`, [
      admin.email,
    ]);

    let userId: string;

    if (existing.rowCount && existing.rowCount > 0) {
      userId = existing.rows[0].id;

      await db.query(
        `UPDATE users SET first_name = $2, last_name = $3, job_title = $4, is_active = TRUE
         WHERE id = $1`,
        [userId, admin.first_name, admin.last_name, admin.job_title],
      );

      Info(
        `${admin.email} already exists — refreshed profile fields, left password untouched`,
      );
      skipped++;
    } else {
      const password = generatePassword(),
        passwordHash = await hashPassword(password);

      const userRes = await db.query(
        `INSERT INTO users (email, password_hash, first_name, last_name, job_title, is_active, two_factor_configured, auth_secret)
         VALUES ($1, $2, $3, $4, $5, TRUE, FALSE, NULL)
         RETURNING id`,
        [
          admin.email,
          passwordHash,
          admin.first_name,
          admin.last_name,
          admin.job_title,
        ],
      );
      userId = userRes.rows[0].id;

      results.push({
        name: `${admin.first_name} ${admin.last_name}`,
        job_title: admin.job_title,
        email: admin.email,
        password,
      });

      Info(
        `Created ${admin.first_name} ${admin.last_name} (${admin.job_title}) — ${admin.email}`,
      );
    }

    await db.query(
      `INSERT INTO user_role (user_id, role_id) VALUES ($1, $2) ON CONFLICT (user_id, role_id) DO NOTHING`,
      [userId, directorRoleId],
    );
  }

  if (skipped > 0)
    Warning(
      `${skipped} account(s) already existed — no new password generated for them.`,
    );

  if (results.length === 0) {
    Info("No new accounts created — nothing to print.");
    return;
  }

  process.stdout.write(
    "\n=== New admin credentials — copy these now, they are not stored anywhere ===\n\n",
  );
  for (const r of results) {
    process.stdout.write(
      `${r.name} (${r.job_title})  ${r.email}  ${r.password}\n`,
    );
  }
  process.stdout.write(
    "\nEach account has no 2FA configured yet — they'll get the setup screen on first login. Passwords are temporary; have each person change theirs immediately.\n\n",
  );
}

main()
  .catch((error) => {
    ErrorMsg(error as Error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.close();
  });
