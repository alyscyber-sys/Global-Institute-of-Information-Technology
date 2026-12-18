import "dotenv/config";
import pg from "pg";
import fs from "node:fs";

const { Pool } = pg;
const sourceUrl = process.env.GIIT_LOCAL_DATABASE_URL || process.env.DATABASE_URL;
const targetUrl = process.env.GIIT_NEON_DATABASE_URL;

if (!sourceUrl) throw new Error("DATABASE_URL must point to the existing local GIIT database for this recovery run.");
if (!targetUrl) throw new Error("GIIT_NEON_DATABASE_URL must contain the Neon test-branch connection string.");
if (sourceUrl === targetUrl) throw new Error("Source and target connection strings are identical; refusing to continue.");

const source = new Pool({ connectionString: sourceUrl });
const target = new Pool({ connectionString: targetUrl, ssl: { rejectUnauthorized: true } });
const adminRoleCodes = ["administrator", "super_administrator", "system_administrator"];

try {
  const sourceUsers = await source.query(
    "SELECT DISTINCT u.id,u.username,u.email,u.display_name,u.password_hash,u.status,u.account_type,u.institution_id,u.department,u.verification_status,u.created_at,u.updated_at FROM users u JOIN user_roles ur ON ur.user_id=u.id JOIN roles r ON r.id=ur.role_id WHERE r.code = ANY($1::text[]) ORDER BY u.username",
    [adminRoleCodes]
  );

  if (sourceUsers.rowCount === 0) {
    throw new Error("No administrator accounts were found in the local source database.");
  }

  await target.query("BEGIN");

  for (const user of sourceUsers.rows) {
    const sourceRoles = await source.query(
      "SELECT r.code FROM user_roles ur JOIN roles r ON r.id=ur.role_id WHERE ur.user_id=$1 AND r.code = ANY($2::text[])",
      [user.id, adminRoleCodes]
    );

    const collision = await target.query(
      "SELECT id,username FROM users WHERE username=$1 OR id=$2 FOR UPDATE",
      [user.username, user.id]
    );

    if (collision.rows.some(row => row.id !== user.id)) {
      throw new Error("A different Neon account already uses username " + user.username + "; no recovery changes were committed.");
    }

    await target.query(
      "INSERT INTO users (id,username,email,display_name,password_hash,status,account_type,institution_id,department,verification_status,created_at,updated_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) ON CONFLICT (id) DO UPDATE SET username=EXCLUDED.username,email=EXCLUDED.email,display_name=EXCLUDED.display_name,password_hash=EXCLUDED.password_hash,status=EXCLUDED.status,account_type=EXCLUDED.account_type,institution_id=EXCLUDED.institution_id,department=EXCLUDED.department,verification_status=EXCLUDED.verification_status,updated_at=now()",
      [user.id,user.username,user.email,user.display_name,user.password_hash,user.status,user.account_type,user.institution_id,user.department,user.verification_status,user.created_at,user.updated_at]
    );

    for (const assignedRole of sourceRoles.rows) {
      const role = await target.query("SELECT id FROM roles WHERE code=$1", [assignedRole.code]);
      if (role.rowCount !== 1) throw new Error("Neon is missing the role " + assignedRole.code + ".");
      await target.query(
        "INSERT INTO user_roles (user_id,role_id) VALUES ($1,$2) ON CONFLICT DO NOTHING",
        [user.id, role.rows[0].id]
      );
    }
  }

  await target.query("COMMIT");

  if (fs.existsSync(".env")) {
    let envText = fs.readFileSync(".env", "utf8");
    const setEnv = (key, value) => {
      const line = key + "=" + JSON.stringify(value);
      const pattern = new RegExp("^" + key + "=.*$", "m");
      envText = pattern.test(envText) ? envText.replace(pattern, line) : envText.trimEnd() + "\n" + line + "\n";
    };
    if (!/^GIIT_LOCAL_DATABASE_URL=/m.test(envText)) setEnv("GIIT_LOCAL_DATABASE_URL", sourceUrl);
    setEnv("GIIT_NEON_DATABASE_URL", targetUrl);
    setEnv("DATABASE_URL", targetUrl);
    fs.writeFileSync(".env", envText, "utf8");
  }

  const check = await target.query(
    "SELECT u.username,u.display_name,u.status,u.verification_status,array_agg(r.code ORDER BY r.code) AS roles FROM users u JOIN user_roles ur ON ur.user_id=u.id JOIN roles r ON r.id=ur.role_id WHERE u.id = ANY($1::uuid[]) GROUP BY u.id ORDER BY u.username",
    [sourceUsers.rows.map(user => user.id)]
  );

  console.log(JSON.stringify({
    result: "success",
    source: "local GIIT database",
    target: "Neon test branch",
    accountsRestored: check.rows
  }, null, 2));
} catch (error) {
  try { await target.query("ROLLBACK"); } catch {}
  console.error("Administrator recovery failed:", error.message);
  process.exitCode = 1;
} finally {
  await source.end();
  await target.end();
}
