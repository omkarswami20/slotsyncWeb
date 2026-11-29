import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <main className="container auth-wrap">
      <div className="card auth-card">
        <h1>Page not found</h1>
        <p className="sub">That page does not exist.</p>
        <Link className="btn btn-primary" to="/">
          Back home
        </Link>
      </div>
    </main>
  );
}
