import { useEffect, useState } from 'react';
import type { Teacher } from './data';

export interface TutoringSession {
  id: string;
  teacherId: string;
  teacherName: string;
  teacherEmail: string;
  studentName: string;
  studentEmail: string;
  subject: string;
  startsAt: string;
  durationMin: number;
  status: 'requested' | 'confirmed' | 'completed';
  demoPaid: boolean;
  roomName: string;
}

// This preview is local to the browser. Shared sessions require a backend.
const KEY = 'teacher-finder-tutoring-preview-v1';
const CHANGED = 'teacher-finder-tutoring-changed';

function readSessions(): TutoringSession[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(value) ? value as TutoringSession[] : [];
  } catch {
    return [];
  }
}

function writeSessions(sessions: TutoringSession[]) {
  localStorage.setItem(KEY, JSON.stringify(sessions));
  window.dispatchEvent(new Event(CHANGED));
}

export function useTutoring() {
  const [sessions, setSessions] = useState(readSessions);
  useEffect(() => {
    const refresh = () => setSessions(readSessions());
    window.addEventListener(CHANGED, refresh);
    window.addEventListener('storage', refresh);
    refresh();
    return () => {
      window.removeEventListener(CHANGED, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);
  return sessions;
}

export function requestTutoring(input: {
  teacher: Teacher; studentName: string; studentEmail: string;
  subject: string; date: string; time: string; durationMin: number;
}): string | null {
  const start = new Date(input.date + 'T' + input.time + ':00+03:00');
  const end = start.getTime() + input.durationMin * 60000;
  if (!Number.isFinite(start.getTime()) || start.getTime() <= Date.now()) return 'Choose a future date and time in EAT.';
  if (!input.teacher.subjects.includes(input.subject)) return 'Choose a subject offered by this teacher.';
  if (![30, 45, 60].includes(input.durationMin)) return 'Choose a supported duration.';
  const sessions = readSessions();
  const overlap = sessions.some((s) => {
    if (s.status === 'completed' || (s.teacherId !== input.teacher.id && s.studentEmail.toLowerCase() !== input.studentEmail.toLowerCase())) return false;
    const existingStart = new Date(s.startsAt).getTime();
    return start.getTime() < existingStart + s.durationMin * 60000 && end > existingStart;
  });
  if (overlap) return 'This time overlaps an existing session. Choose another time.';
  const id = Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) => n.toString(16).padStart(2, '0')).join('');
  writeSessions([{
    id, teacherId: input.teacher.id, teacherName: input.teacher.name, teacherEmail: input.teacher.email,
    studentName: input.studentName, studentEmail: input.studentEmail,
    subject: input.subject, startsAt: start.toISOString(), durationMin: input.durationMin,
    status: 'requested', demoPaid: false, roomName: 'TeacherFinderUG' + id,
  }, ...sessions]);
  return null;
}

export function updateTutoring(id: string, patch: Partial<Pick<TutoringSession, 'status' | 'demoPaid'>>) {
  writeSessions(readSessions().map((session) => session.id === id ? { ...session, ...patch } : session));
}

export function sessionTime(value: string) {
  return new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Kampala',
  }).format(new Date(value)) + ' EAT';
}

export function sessionEmail(session: TutoringSession, toTeacher: boolean) {
  const recipient = toTeacher ? session.teacherEmail : session.studentEmail;
  const subject = 'Tutoring session ' + session.status + ' · ' + session.subject;
  const body = 'Hello ' + (toTeacher ? session.teacherName : session.studentName) + ',\n\n' +
    session.subject + ' session with ' + (toTeacher ? session.studentName : session.teacherName) +
    '\n' + sessionTime(session.startsAt) + '\nDuration: ' + session.durationMin + ' minutes\n' +
    'Status: ' + session.status + '\n\nOpen Teacher Finder to view the session.';
  return 'mailto:' + encodeURIComponent(recipient) + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
}
