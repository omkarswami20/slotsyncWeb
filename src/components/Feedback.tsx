import type { ReactNode } from 'react';
import { errorMessage } from '../types';

export function PageLoading() {
  return (
    <main className="container auth-wrap" aria-busy="true">
      <span className="spinner" style={{ width: 28, height: 28 }} />
    </main>
  );
}

export function SkeletonCard() {
  return (
    <div className="card stack" aria-busy="true">
      <div className="skeleton" />
      <div className="skeleton" />
      <div className="skeleton" />
    </div>
  );
}

export function ErrorCard({ error }: { error: unknown }) {
  return (
    <div className="card empty" role="alert">
      <div className="big">⚠️</div>
      {errorMessage(error)}
    </div>
  );
}

export function EmptyCard({ icon, children }: { icon: string; children: ReactNode }) {
  return (
    <div className="card empty">
      <div className="big">{icon}</div>
      {children}
    </div>
  );
}

export function PageHead({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="page-head">
      <h1>{title}</h1>
      {subtitle && <p>{subtitle}</p>}
    </div>
  );
}

export function Spinner() {
  return <span className="spinner" aria-hidden="true" />;
}
