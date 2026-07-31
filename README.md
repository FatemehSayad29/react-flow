# Network Topology Demo

Compatibility spike proving `@xyflow/react` (React Flow) and `react-router@7`
(Data Router) work together, using JSONPlaceholder as a stand-in API mapped to
a Server → Service → Client network topology.

## Run

```bash
npm install
npm run dev
```

Open the printed localhost URL. The app redirects to `/topology`, fetches
live data from https://jsonplaceholder.typicode.com, and renders it as a
draggable, connectable graph. Click a node to see its detail in the side
panel via a nested route.

See `docs/superpowers/specs/2026-07-31-network-topology-demo-design.md` for
the full design rationale.
