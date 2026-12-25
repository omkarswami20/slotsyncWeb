import { Link } from 'react-router-dom';
import { useGetMeQuery } from '../services/api';

const FEATURES: [string, string, string][] = [
  [
    '🛡️',
    'Role-based access',
    'Customers, consultants and admins each get exactly the tools they need, nothing more.',
  ],
  [
    '🔐',
    'Secure by default',
    'Strong password hashing, HttpOnly sessions and instant sign-out when an account is suspended.',
  ],
  ['⚡', 'Fast and simple', 'Create an account in seconds and start exploring right away.'],
  [
    '🗓️',
    'Conflict-free booking',
    'Pick a free slot in your own time zone. Two people can never book the same one.',
  ],
];

const TIMES = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '14:00', '14:30'];
const TAKEN = new Set(['09:30', '11:00']);

export function HomePage() {
  const { data: user } = useGetMeQuery();

  return (
    <main className="container">
      <section className="hero">
        <span className="eyebrow">✨ Appointment booking, done right</span>
        <h1>
          Book time with experts, <span className="gradient-text">without the back and forth</span>
        </h1>
        <p className="lead">
          SlotSync connects customers with consultants and is built to keep every calendar
          conflict-free. Create your account today.
        </p>
        <div className="hero-cta">
          {user ? (
            <Link className="btn btn-primary btn-lg" to="/dashboard">
              Go to dashboard
            </Link>
          ) : (
            <>
              <Link className="btn btn-primary btn-lg" to="/signup">
                Get started free
              </Link>
              <Link className="btn btn-outline btn-lg" to="/consultant/signup">
                Join as a consultant
              </Link>
              <Link className="btn btn-ghost btn-lg" to="/login">
                Log in
              </Link>
            </>
          )}
        </div>

        <div className="hero-card" aria-hidden="true">
          <header>
            <span>Tuesday, 10 November</span>
            <span className="badge consultant">Available</span>
          </header>
          <div className="slots">
            {TIMES.map((t) => (
              <div
                key={t}
                className={`slot${TAKEN.has(t) ? ' taken' : ''}${t === '10:30' ? ' picked' : ''}`}
              >
                {t}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="features">
        {FEATURES.map(([icon, title, text]) => (
          <article className="feature" key={title}>
            <div className="ico">{icon}</div>
            <h3>{title}</h3>
            <p>{text}</p>
          </article>
        ))}
      </section>
    </main>
  );
}
