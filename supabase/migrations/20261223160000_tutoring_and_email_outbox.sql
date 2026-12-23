-- Shared tutoring data for the future application API.
-- The tutoring schema is kept separate from the existing public profile table.
create schema if not exists tutoring;

create table if not exists tutoring.tutors (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  subjects text[] not null default '{}',
  education_level text not null,
  offers_online boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists tutoring.sessions (
  id uuid primary key default gen_random_uuid(),
  tutor_id uuid not null references tutoring.tutors(user_id),
  student_id uuid not null references auth.users(id),
  tutor_name text not null,
  tutor_email text not null,
  student_name text not null,
  student_email text not null,
  subject text not null,
  starts_at timestamptz not null,
  duration_minutes integer not null check (duration_minutes in (30, 45, 60)),
  status text not null default 'requested' check (status in ('requested', 'confirmed', 'completed', 'cancelled')),
  paid_at timestamptz,
  room_name text not null unique default ('TeacherFinderUG' || replace(gen_random_uuid()::text, '-', '')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists tutoring_sessions_tutor_time on tutoring.sessions(tutor_id, starts_at);
create index if not exists tutoring_sessions_student_time on tutoring.sessions(student_id, starts_at);

create table if not exists tutoring.email_outbox (
  id uuid primary key default gen_random_uuid(),
  recipient text not null,
  subject text not null,
  body text not null,
  attempts integer not null default 0,
  next_attempt_at timestamptz not null default now(),
  sent_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists tutoring_email_pending on tutoring.email_outbox(next_attempt_at) where sent_at is null;

create or replace function tutoring.queue_session_email() returns trigger
language plpgsql as $$
declare
  event_name text;
  details text;
begin
  details := new.subject || ' · ' || to_char(new.starts_at at time zone 'Africa/Kampala', 'DD Mon YYYY HH24:MI') ||
    ' EAT · ' || new.duration_minutes || ' minutes';
  if tg_op = 'INSERT' then
    insert into tutoring.email_outbox(recipient, subject, body)
    values (new.tutor_email, 'Tutoring request: ' || new.subject, 'Hello ' || new.tutor_name || ',' || chr(10) || chr(10) ||
      new.student_name || ' requested a session. ' || details);
  else
    if new.status is distinct from old.status then
      event_name := 'Session ' || new.status;
      insert into tutoring.email_outbox(recipient, subject, body) values
        (new.student_email, event_name || ': ' || new.subject, 'Hello ' || new.student_name || ',' || chr(10) || chr(10) || event_name || '. ' || details),
        (new.tutor_email, event_name || ': ' || new.subject, 'Hello ' || new.tutor_name || ',' || chr(10) || chr(10) || event_name || '. ' || details);
    end if;
    if old.paid_at is null and new.paid_at is not null then
      insert into tutoring.email_outbox(recipient, subject, body) values
        (new.student_email, 'Session payment recorded: ' || new.subject, 'Your session payment was recorded. ' || details),
        (new.tutor_email, 'Session payment recorded: ' || new.subject, 'Payment was recorded for your session. ' || details);
    end if;
  end if;
  return new;
end;
$$;
drop trigger if exists tutoring_session_email on tutoring.sessions;
create trigger tutoring_session_email after insert or update of status, paid_at on tutoring.sessions
for each row execute function tutoring.queue_session_email();
