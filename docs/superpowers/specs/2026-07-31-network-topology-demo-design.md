# Network Topology Demo — React Flow + React Router v7 Compatibility Spike

**Date:** 2026-07-31
**Status:** Approved

## Purpose

Validate that `@xyflow/react` (React Flow) and `react-router` v7 (Data Router mode)
work together cleanly, as a precursor to the user's real project: a server/network
topology visualization tool. The demo must call a real free fake API, render the
result as an interactive graph, and support drag-and-drop style interactions.

## Stack

- Vite + React 19 + TypeScript (whatever `npm create vite@latest` scaffolds at build
  time; both React Flow and React Router v7 support React 18 and 19)
- `@xyflow/react` (current maintained React Flow package; `reactflow` is deprecated)
- `react-router` pinned to major version 7 (exact requirement), Data Router
  (`createBrowserRouter` + `RouterProvider`). Per current react-router v7 docs,
  `RouterProvider` is imported from `react-router/dom` and everything else from
  `react-router` — the `react-router-dom` package is a legacy compat shim that's
  removed entirely in v8, so we build directly against the forward-compatible
  entry points instead.
- `@dagrejs/dagre` for auto-layout (React Flow does not lay out nodes itself)
- No CSS framework; minimal hand-written styling for a "network monitoring" look

## Routing

```
/                         Layout (header) -> redirects to /topology
/topology                 loader: fetch full dataset; renders React Flow canvas + <Outlet/>
  index                   empty state: "select a node"
  /topology/:type/:id      loader: fetch single resource detail; renders in a side panel
```

Clicking a node calls `useNavigate()` to the nested detail route. The flow canvas
(node positions, zoom/pan) must persist across this navigation — that's the main
compatibility risk being tested. `useNavigation()` drives a pending indicator, and
an `errorElement` handles invalid ids (404).

## Data source: JSONPlaceholder

No free fake API models real network topology, so we map JSONPlaceholder's natural
hierarchy onto a topology shape:

| Endpoint | Demo role | Node type |
|---|---|---|
| `GET /users` (first 4) | Servers | `ServerNode` |
| `GET /posts?userId=X` (first 2 per user) | Services on that server | `ServiceNode` |
| `GET /comments?postId=Y` (first 2 per post) | Clients connected to that service | `ClientNode` |

Result: ~30-40 nodes across 3 levels (Server → Service → Client), edges connecting
each level. The `/topology/:type/:id` route fetches the single-resource detail
(`/users/:id`, `/posts/:id`, `/comments/:id`) for the side panel.

## React Flow behavior

- Custom node components per type, color/icon-coded, with a random online/offline
  status dot for visual flavor.
- Initial layout computed once via dagre (top-down hierarchical).
- Interactions (base tier, as scoped with the user):
  - Drag to reposition nodes (built-in)
  - Draw new edges between nodes (`onConnect`)
  - Delete selected node/edge (Delete key)
  - Zoom / pan / MiniMap / Controls / dotted Background
  - Click a node → navigate to its nested detail route

## Error handling

- Initial dataset fetch failure → `errorElement` at `/topology`
- Invalid `:id` in detail route → loader throws a `Response` (404) → dedicated error
  boundary renders a "not found" message

## Testing / verification

This is a throwaway compatibility spike, not production code — no automated test
suite. Verification is manual: run `npm run dev`, and in-browser confirm drag,
connect, delete, and nested-route navigation all work with no console errors and
no visible canvas remount when navigating between detail routes.

## Out of scope

- Sidebar palette drag-to-create-node (deferred; base drag/connect covers the
  compatibility question)
- Persisting graph edits (this is a read/explore demo, not a saved-state app)
- Auth, pagination, or any JSONPlaceholder write operations
