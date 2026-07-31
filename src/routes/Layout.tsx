import { Outlet } from 'react-router';

export function Layout() {
  return (
    <div className="app-shell">
      <header className="app-header">
        <h1>Network Topology Demo</h1>
        <p>React Flow + React Router v7 compatibility spike</p>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
