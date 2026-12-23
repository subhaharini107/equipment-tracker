const {DatabaseSync}=require('node:sqlite');

const db=new DatabaseSync('equipment.db');
db.exec(`
    CREATE TABLE IF NOT EXIsTS equipment(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Available' CHECK(status IN('Available','In Use','Maintenance','Faulty')),
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
`);
    console.log("Db ready");
    module.export=db;