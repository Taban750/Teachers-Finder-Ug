import pg from 'pg';

const { DATABASE_URL, RESEND_API_KEY, EMAIL_FROM } = process.env;
if (!DATABASE_URL || !RESEND_API_KEY || !EMAIL_FROM) {
  console.error('Set DATABASE_URL, RESEND_API_KEY and EMAIL_FROM before starting the email worker.');
  process.exit(1);
}

const pool = new pg.Pool({ connectionString: DATABASE_URL, max: 2 });
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
let stopping = false;
process.on('SIGTERM', () => { stopping = true; });
process.on('SIGINT', () => { stopping = true; });

async function deliverOne() {
  const client = await pool.connect();
  try {
    await client.query('begin');
    const result = await client.query(
      'select id, recipient, subject, body, attempts from tutoring.email_outbox where sent_at is null and next_attempt_at <= now() order by created_at limit 1 for update skip locked'
    );
    if (!result.rows.length) { await client.query('commit'); return false; }
    const message = result.rows[0];
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: 'Bearer ' + RESEND_API_KEY,
          'Content-Type': 'application/json',
          'Idempotency-Key': 'teacher-finder-' + message.id,
        },
        body: JSON.stringify({ from: EMAIL_FROM, to: [message.recipient], subject: message.subject, text: message.body }),
        signal: AbortSignal.timeout(15000),
      });
      if (!response.ok) throw new Error('Email provider returned ' + response.status);
      await client.query('update tutoring.email_outbox set sent_at = now(), attempts = attempts + 1 where id = $1', [message.id]);
    } catch (error) {
      const delay = Math.min(3600, 30 * 2 ** Math.min(message.attempts, 7));
      await client.query("update tutoring.email_outbox set attempts = attempts + 1, next_attempt_at = now() + ($2 * interval '1 second') where id = $1", [message.id, delay]);
      console.error('Email delivery deferred:', error instanceof Error ? error.message : 'unknown error');
    }
    await client.query('commit');
    return true;
  } catch (error) {
    await client.query('rollback').catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

while (!stopping) {
  try {
    if (!(await deliverOne())) await wait(5000);
  } catch {
    console.error('Email queue temporarily unavailable.');
    await wait(10000);
  }
}
await pool.end();
