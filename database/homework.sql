CREATE TABLE IF NOT EXISTS homework (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  done INTEGER NOT NULL DEFAULT 0
);

INSERT INTO homework (title, done) VALUES ("ทบทวนบทเรียนวิทยาศาสตร์", 0);
INSERT INTO homework (title, done) VALUES ("จดบันทึกการอ่านหนังสือ", 0);
INSERT INTO homework (title, done) VALUES ("ทำแบบฝึกหัดภาษาไทย", 0);
