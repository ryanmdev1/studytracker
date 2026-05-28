create table users (
    id bigserial primary key,
    name varchar(100) not null,
    password varchar(255) not null,
    email varchar(255) not null unique,
    school varchar(150)
);

create table courses (
    id bigserial primary key,
    name varchar(150) not null,
    instructor varchar(150),
    term varchar(50),
    user_id bigint,
    constraint fk_courses_user foreign key (user_id) references users(id) on delete set null
);

create table assignments (
    id bigserial primary key,
    title varchar(150) not null,
    due_date varchar(20),
    due_time varchar(20),
    course_id bigint,
    description text,
    priority integer not null default 0,
    status varchar(50),
    est_hours integer,
    constraint fk_assignments_course foreign key (course_id) references courses(id) on delete cascade
);

create index idx_assignments_course_id on assignments(course_id);

create table study_sessions (
    id bigserial primary key,
    title varchar(150) not null,
    start_time timestamp,
    end_time timestamp,
    course_id bigint,
    duration_min integer,
    status varchar(50),
    notes text,
    constraint fk_study_sessions_course foreign key (course_id) references courses(id) on delete cascade
);

create index idx_study_sessions_course_id on study_sessions(course_id);
