insert into users (id, name, password, email, school)
values (
    1,
    'Demo User',
    'studytrack',
    'demo@studytrack.com',
    'ECU'
)
on conflict do nothing;

insert into courses (id, name, instructor, term)
values (
    1,
    'CSCI 4230',
    'Vikomir',
    'Spring 2026'
)
on conflict do nothing;

insert into assignments (
    id,
    title,
    due_date,
    due_time,
    course_id,
    description,
    priority,
    status,
    est_hours
)
values (
    1,
    'StudyTrack',
    '2026-05-20',
    '11:59 PM',
    1,
    'Complete this project :)',
    1,
    'Work in Progress',
    200
)
on conflict do nothing;

insert into study_sessions (
    id,
    title,
    start_time,
    end_time,
    course_id,
    duration_min,
    status,
    notes
)
values (
    1,
    'StudyTrack Planning Session',
    '2026-04-02 18:00:00',
    '2026-04-02 19:00:00',
    1,
    60,
    'Planned',
    'Weekly sunday meeting'
)
on conflict do nothing;

select setval(pg_get_serial_sequence('users', 'id'), coalesce((select max(id) from users), 1), true);
select setval(pg_get_serial_sequence('courses', 'id'), coalesce((select max(id) from courses), 1), true);
select setval(pg_get_serial_sequence('assignments', 'id'), coalesce((select max(id) from assignments), 1), true);
select setval(pg_get_serial_sequence('study_sessions', 'id'), coalesce((select max(id) from study_sessions), 1), true);