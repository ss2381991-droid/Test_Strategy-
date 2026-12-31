CREATE TABLE src_customer(id INTEGER, full_name TEXT, email TEXT, country TEXT, dob TEXT, balance NUMERIC);
CREATE TABLE tgt_customer(customer_id INTEGER, first_name TEXT, last_name TEXT, email TEXT, country_code TEXT, dob TEXT, balance NUMERIC);
INSERT INTO src_customer VALUES
 (1,'Asha Rao','ASHA@MAIL.TEST','United Kingdom','1990-04-02',120.50),
 (2,'Ben Cole','ben@mail.test','India','1985-12-11',0),
 (3,'Carla Diaz','carla@mail.test','United Kingdom','2000-01-31',75.25),
 (4,'Dev Shah','dev@mail.test','India','1979-07-19',300),
 (5,'Emma Stone','emma@mail.test','United Kingdom','1995-03-05',45.10);
INSERT INTO tgt_customer VALUES
 (1,'Asha','Rao','asha@mail.test','GB','1990-04-02',120.50),
 (2,'Ben','Cole','ben@mail.test','IN','1985-11-12',0),
 (3,'Carla','Diaz','carla@mail.test','UK','2000-01-31',75.25),
 (4,'Dev','Shah','dev@mail.test','IN','1979-07-19',300),
 (4,'Dev','Shah','dev@mail.test','IN','1979-07-19',300);
