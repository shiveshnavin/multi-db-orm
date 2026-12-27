// Run with node test/sql-errors.js. No live drivers or credentials required.
const assert = require("assert").strict;
const { SQLiteDB } = require("../engines/sqlitedb");
const { MySQLDB } = require("../engines/mysqldb");
const { HanaDB } = require("../engines/hanadb");
const { OracleDB } = require("../engines/oracledb");
const { BigQueryDB } = require("../engines/bigquerydb");

const query = "SELECT 1";

function run(Engine, driver) {
  const client = Object.assign(Object.create(Engine.prototype), driver, {
    reqMade: 0,
    loglevel: 0,
  });
  return client.run(query);
}

async function checkError(Engine, driver, suffix = "") {
  const error = Object.assign(new Error("failed"), { code: "TEST" });
  await assert.rejects(run(Engine, driver(error)), (caught) => {
    assert.equal(caught, error);
    assert.equal(caught.code, "TEST");
    assert.equal(caught.message, "SQL ERR: failed" + suffix);
    return true;
  });
}

async function test() {
  await checkError(SQLiteDB, (err) => ({ db: { all: (q, cb) => cb(err) } }));
  await checkError(MySQLDB, (err) => ({ pool: { query: (q, cb) => cb(err) } }));
  const hana = (err) => ({
    pool: {
      getConnection: () => ({
        exec: (q, cb) => setImmediate(cb, err),
        disconnect() {},
      }),
    },
  });
  await checkError(HanaDB, hana, " query=" + query);
  await checkError(OracleDB, (err) => ({
    db: { getConnection: () => Promise.reject(err) },
  }));
  await checkError(BigQueryDB, (err) => ({
    bq: { createQueryJob: () => Promise.reject(err) },
  }));

  const readOnly = Object.freeze(new Error("read-only"));
  await assert.rejects(run(HanaDB, hana(readOnly)), (err) => err === readOnly);

  const unreadable = Object.defineProperty(new Error(), "message", {
    get() {
      throw new TypeError("Cannot read message");
    },
  });
  await assert.rejects(run(HanaDB, hana(unreadable)), (err) => err === unreadable);

  const throws = (err) => ({
    db: {
      all() {
        throw err;
      },
    },
  });
  await checkError(SQLiteDB, throws);
  const tagged = new Error("SQL ERR: unchanged");
  await assert.rejects(run(SQLiteDB, throws(tagged)), (err) => err === tagged);
  assert.equal(tagged.message, "SQL ERR: unchanged");

  const rows = [{ value: 1 }];
  const result = await run(SQLiteDB, { db: { all: (q, cb) => cb(null, rows) } });
  assert.equal(result, rows);
}

test().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
