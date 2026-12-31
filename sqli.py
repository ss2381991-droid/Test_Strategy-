import sqlite3
db = sqlite3.connect(':memory:')
db.execute('CREATE TABLE users(email TEXT, pw TEXT)')
db.execute("INSERT INTO users VALUES('admin@shop.test','S3cret!')")
email, pw = 'admin@shop.test', "' OR '1'='1"
unsafe = "SELECT email FROM users WHERE email='" + email + "' AND pw='" + pw + "'"
print('unsafe:', db.execute(unsafe).fetchall())
print('safe:  ', db.execute('SELECT email FROM users WHERE email=? AND pw=?', (email, pw)).fetchall())
