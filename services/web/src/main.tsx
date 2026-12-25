import React from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

export function App() {
  return (
    <main>
      <div className="brand">
        <span className="mark">N</span>
        <span>NEXORA</span>
      </div>
      <section>
        <p className="eyebrow">YOUR CAREER WORKSPACE</p>
        <h1>
          Make your experience
          <br />
          work for <em>every opportunity.</em>
        </h1>
        <p className="intro">
          Build your career profile once. Shape each resume with care, keep
          every claim grounded, and stay in control.
        </p>
        <div className="status">
          <span className="pulse" /> Workspace foundation is ready{' '}
          <a
            href="http://localhost:3000/health"
            target="_blank"
            rel="noreferrer"
          >
            Check API ↗
          </a>
        </div>
      </section>
      <footer>
        CAREER HISTORY, WITH CLARITY <span>PRIVATE BY DESIGN</span>
      </footer>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
