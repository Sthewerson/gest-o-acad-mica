INSERT INTO department (name) VALUES ('Matemática'), ('História');
INSERT INTO title (name) VALUES ('Mestre'), ('Doutor');

INSERT INTO professor (name, department_id, title_id)
VALUES ('Professor Girafales', 1, 2),
       ('Professor Linguiça', 2, 1);

INSERT INTO building (name) VALUES ('Prédio Principal');
INSERT INTO room (building_id) VALUES (1), (1);

INSERT INTO subject (code, name, taught_by)
VALUES ('MAT101', 'Álgebra', 1),
       ('HIS201', 'História do México', 2);

INSERT INTO class (subject_id) VALUES (1), (2);

-- Álgebra (seg/qua 08–10) na sala 1; História (ter 14–16) na sala 2
INSERT INTO class_schedule (class_id, room_id, day_of_week, start_time, end_time) VALUES
  (1, 1, 1, '08:00', '10:00'),
  (1, 1, 3, '08:00', '10:00'),
  (2, 2, 2, '14:00', '16:00');
