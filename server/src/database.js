const fs = require("node:fs");
const path = require("node:path");
const initSqlJs = require("sql.js");

let db;
let dbPath;

async function initializeDatabase() {
  const SQL = await initSqlJs();

  dbPath = path.resolve(
    process.cwd(),
    process.env.DATABASE_FILE || "./storage/psycomedia.sqlite"
  );

  fs.mkdirSync(path.dirname(dbPath), { recursive: true });

  db = fs.existsSync(dbPath)
    ? new SQL.Database(fs.readFileSync(dbPath))
    : new SQL.Database();

  db.run(`
    CREATE TABLE IF NOT EXISTS topics (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      angle TEXT DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS scripts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      hook TEXT NOT NULL,
      body TEXT NOT NULL,
      closing TEXT NOT NULL,
      duration INTEGER NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  saveDatabase();
}

function saveDatabase() {
  fs.writeFileSync(dbPath, Buffer.from(db.export()));
}

function all(sql, params = []) {
  const statement = db.prepare(sql);
  try {
    statement.bind(params);
    const rows = [];
    while (statement.step()) rows.push(statement.getAsObject());
    return rows;
  } finally {
    statement.free();
  }
}

function insert(sql, params = []) {
  db.run(sql, params);
  const result = db.exec("SELECT last_insert_rowid() AS id");
  const id = result[0].values[0][0];
  saveDatabase();
  return id;
}

module.exports = { initializeDatabase, all, insert };
