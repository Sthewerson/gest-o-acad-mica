CREATE TABLE department (id SERIAL PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE title      (id SERIAL PRIMARY KEY, name TEXT NOT NULL);

CREATE TABLE professor (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  department_id INT NOT NULL REFERENCES department(id),
  title_id INT REFERENCES title(id)
);

CREATE TABLE subject (
  id SERIAL PRIMARY KEY,
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  taught_by INT NOT NULL REFERENCES professor(id)
);

CREATE TABLE building (id SERIAL PRIMARY KEY, name TEXT NOT NULL);

CREATE TABLE room (
  id SERIAL PRIMARY KEY,
  building_id INT NOT NULL REFERENCES building(id)
);

CREATE TABLE class (
  id SERIAL PRIMARY KEY,
  subject_id INT NOT NULL REFERENCES subject(id)
);

-- 1 = segunda ... 7 = domingo
CREATE TABLE class_schedule (
  id SERIAL PRIMARY KEY,
  class_id INT NOT NULL REFERENCES class(id),
  room_id INT NOT NULL REFERENCES room(id),
  day_of_week INT NOT NULL CHECK (day_of_week BETWEEN 1 AND 7),
  start_time TIME NOT NULL,
  end_time TIME NOT NULL
);

-- Índices úteis
CREATE INDEX idx_professor_dept ON professor(department_id);
CREATE INDEX idx_subject_taught_by ON subject(taught_by);
CREATE INDEX idx_class_subject ON class(subject_id);
CREATE INDEX idx_sched_room_day_start ON class_schedule(room_id, day_of_week, start_time);
