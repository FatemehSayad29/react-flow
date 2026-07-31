# Network Topology Demo Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Vite + React + TypeScript demo that proves `@xyflow/react` (React Flow) and `react-router@7` (Data Router) work together cleanly, fetching real data from JSONPlaceholder and rendering it as a draggable/connectable server-network-topology graph.

**Architecture:** A single-page app with a React Router v7 Data Router (`createBrowserRouter`). The `/topology` route's loader fetches and transforms JSONPlaceholder data into a Server → Service → Client node/edge graph, laid out with dagre, and rendered by a React Flow canvas. Clicking a node navigates to a nested `/topology/:type/:id` route whose loader fetches that single resource's detail, rendered in a side panel via `<Outlet/>` without unmounting the canvas.

**Tech Stack:** Vite, React 18, TypeScript, `react-router` v7 (Data Router; NOT `react-router-dom`), `@xyflow/react`, `@dagrejs/dagre`.

## Global Constraints

- React Router **must stay on major version 7** — install as `"react-router": "^7.9.4"` (caret keeps it `<8.0.0`; v8 exists upstream and must not be pulled in).
- Import from `react-router` for everything except `RouterProvider`, which comes from `react-router/dom`. Do **not** add the `react-router-dom` package — v7's own docs mark it a legacy compat shim, and it's removed entirely in v8, so building against `react-router` / `react-router/dom` now is the forward-compatible choice.
- Use `@xyflow/react` (the current maintained React Flow package). Do not install the deprecated `reactflow` package.
- Use `@dagrejs/dagre` for layout (the actively maintained dagre package used in React Flow's own examples).
- Data source is always `https://jsonplaceholder.typicode.com` — no other API.
- Per the approved spec (`docs/superpowers/specs/2026-07-31-network-topology-demo-design.md`), this is a throwaway compatibility spike: **no automated test suite**. Every task's deliverable is verified manually (run `npm run dev`, exercise the behavior in a browser, confirm no console errors) instead of via unit tests.
- Node/data slicing, fixed per spec: first 4 users → servers, first 2 posts per user → services, first 2 comments per post → clients.
- Base interaction tier only (per spec): node drag, manual edge connect, delete-key removal, zoom/pan/MiniMap/Controls. No sidebar drag-to-create palette.

---

### Task 1: Project Scaffold & Dependencies

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `index.html`, `src/main.tsx`, `src/App.tsx`, `src/index.css`, `.gitignore` (all from the Vite scaffold)

**Interfaces:**
- Produces: a runnable Vite dev server (`npm run dev`) and build (`npm run build`) that later tasks add files into.

- [ ] **Step 1: Scaffold the Vite React-TS template into the current (git-initialized, non-empty) directory**

```bash
npm create vite@latest . -- --template react-ts --force
```

- [ ] **Step 2: Install the scaffold's base dependencies**

```bash
npm install
```

- [ ] **Step 3: Install React Router pinned to v7, React Flow, and dagre**

```bash
npm install "react-router@^7.9.4" @xyflow/react @dagrejs/dagre
```

- [ ] **Step 4: Verify the scaffold builds and runs**

Run: `npm run build`
Expected: build succeeds with no TypeScript errors.

Run: `npm run dev -- --port 5173` (leave running), then in another shell:
```bash
curl -sf http://localhost:5173 | grep -q '<div id="root">' && echo OK
```
Expected: prints `OK`. Stop the dev server after confirming.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "Scaffold Vite React-TS app with react-router v7, xyflow, dagre"
```

---

### Task 2: Shared Types & JSONPlaceholder API Client

**Files:**
- Create: `src/types.ts`
- Create: `src/api/jsonPlaceholder.ts`

**Interfaces:**
- Consumes: nothing (pure fetch wrapper).
- Produces: `User`, `Post`, `Comment`, `TopologyKind`, `TopologyNodeData` types from `src/types.ts`; `getUsers()`, `getPostsByUserId(userId: number)`, `getCommentsByPostId(postId: number)`, `getUserById(id: number)`, `getPostById(id: number)`, `getCommentById(id: number)` from `src/api/jsonPlaceholder.ts` — each returns a `Promise` of the corresponding type (or array), and each throws a `Response` on a non-OK HTTP status (for React Router error boundaries to catch later).

- [ ] **Step 1: Write the shared types**

```ts
// src/types.ts
export interface User {
  id: number;
  name: string;
  username: string;
  email: string;
  company: { name: string };
  address: { city: string };
}

export interface Post {
  id: number;
  userId: number;
  title: string;
  body: string;
}

export interface Comment {
  id: number;
  postId: number;
  name: string;
  email: string;
  body: string;
}

export type TopologyKind = 'server' | 'service' | 'client';

export type TopologyNodeData = {
  kind: TopologyKind;
  label: string;
  sublabel: string;
  status: 'online' | 'offline';
  resourceId: number;
};
```

- [ ] **Step 2: Write the API client**

```ts
// src/api/jsonPlaceholder.ts
import type { Comment, Post, User } from '../types';

const BASE_URL = 'https://jsonplaceholder.typicode.com';

async function fetchJson<T>(path: string): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`);
  if (!response.ok) {
    throw new Response(`Failed to fetch ${path}`, { status: response.status });
  }
  return response.json() as Promise<T>;
}

export function getUsers(): Promise<User[]> {
  return fetchJson<User[]>('/users');
}

export function getPostsByUserId(userId: number): Promise<Post[]> {
  return fetchJson<Post[]>(`/posts?userId=${userId}`);
}

export function getCommentsByPostId(postId: number): Promise<Comment[]> {
  return fetchJson<Comment[]>(`/comments?postId=${postId}`);
}

export function getUserById(id: number): Promise<User> {
  return fetchJson<User>(`/users/${id}`);
}

export function getPostById(id: number): Promise<Post> {
  return fetchJson<Post>(`/posts/${id}`);
}

export function getCommentById(id: number): Promise<Comment> {
  return fetchJson<Comment>(`/comments/${id}`);
}
```

- [ ] **Step 3: Manually verify the client against the real API**

Create a throwaway script, run it, then delete it (there is no test suite for this spike — see Global Constraints):

```ts
// scratch-check-api.ts (temporary, delete after running)
import { getUsers, getPostsByUserId, getCommentsByPostId } from './src/api/jsonPlaceholder';

const users = await getUsers();
console.log('users:', users.length, users[0].name);
const posts = await getPostsByUserId(users[0].id);
console.log('posts for user 1:', posts.length, posts[0].title);
const comments = await getCommentsByPostId(posts[0].id);
console.log('comments for post 1:', comments.length, comments[0].email);
```

Run: `npx tsx scratch-check-api.ts`
Expected: prints `users: 10 Leanne Graham`, `posts for user 1: 10 <title>`, `comments for post 1: 5 <email>` (exact title/email vary, counts should match).

```bash
rm scratch-check-api.ts
```

- [ ] **Step 4: Commit**

```bash
git add src/types.ts src/api/jsonPlaceholder.ts
git commit -m "Add shared types and JSONPlaceholder API client"
```

---

### Task 3: Topology Builder & Dagre Layout

**Files:**
- Create: `src/topology/buildTopology.ts`
- Create: `src/topology/layout.ts`

**Interfaces:**
- Consumes: `User` from `src/types.ts`; `getPostsByUserId`, `getCommentsByPostId` from `src/api/jsonPlaceholder.ts`.
- Produces: `type TopologyNode = Node<TopologyNodeData>` and `async function loadTopology(users: User[]): Promise<{ nodes: TopologyNode[]; edges: Edge[] }>` from `buildTopology.ts`; `function layoutTopology(nodes: TopologyNode[], edges: Edge[]): TopologyNode[]` from `layout.ts` — later tasks import both by these exact names.

- [ ] **Step 1: Write the topology builder**

```ts
// src/topology/buildTopology.ts
import type { Edge, Node } from '@xyflow/react';
import type { Comment, Post, TopologyNodeData, User } from '../types';
import { getCommentsByPostId, getPostsByUserId } from '../api/jsonPlaceholder';

const SERVERS_TO_SHOW = 4;
const SERVICES_PER_SERVER = 2;
const CLIENTS_PER_SERVICE = 2;

export type TopologyNode = Node<TopologyNodeData>;

function truncate(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

function serverNode(user: User): TopologyNode {
  return {
    id: `server-${user.id}`,
    type: 'server',
    position: { x: 0, y: 0 },
    data: {
      kind: 'server',
      label: user.company.name,
      sublabel: `${user.name} · ${user.address.city}`,
      status: user.id % 5 === 0 ? 'offline' : 'online',
      resourceId: user.id,
    },
  };
}

function serviceNode(post: Post): TopologyNode {
  return {
    id: `service-${post.id}`,
    type: 'service',
    position: { x: 0, y: 0 },
    data: {
      kind: 'service',
      label: truncate(post.title, 28),
      sublabel: `service #${post.id}`,
      status: post.id % 7 === 0 ? 'offline' : 'online',
      resourceId: post.id,
    },
  };
}

function clientNode(comment: Comment): TopologyNode {
  return {
    id: `client-${comment.id}`,
    type: 'client',
    position: { x: 0, y: 0 },
    data: {
      kind: 'client',
      label: truncate(comment.name, 24),
      sublabel: comment.email,
      status: comment.id % 3 === 0 ? 'offline' : 'online',
      resourceId: comment.id,
    },
  };
}

export async function loadTopology(
  users: User[],
): Promise<{ nodes: TopologyNode[]; edges: Edge[] }> {
  const nodes: TopologyNode[] = [];
  const edges: Edge[] = [];

  for (const user of users.slice(0, SERVERS_TO_SHOW)) {
    const server = serverNode(user);
    nodes.push(server);

    const posts = (await getPostsByUserId(user.id)).slice(0, SERVICES_PER_SERVER);
    for (const post of posts) {
      const service = serviceNode(post);
      nodes.push(service);
      edges.push({ id: `${server.id}-${service.id}`, source: server.id, target: service.id });

      const comments = (await getCommentsByPostId(post.id)).slice(0, CLIENTS_PER_SERVICE);
      for (const comment of comments) {
        const client = clientNode(comment);
        nodes.push(client);
        edges.push({ id: `${service.id}-${client.id}`, source: service.id, target: client.id });
      }
    }
  }

  return { nodes, edges };
}
```

- [ ] **Step 2: Write the dagre layout wrapper**

```ts
// src/topology/layout.ts
import Dagre from '@dagrejs/dagre';
import type { Edge } from '@xyflow/react';
import type { TopologyNode } from './buildTopology';

const NODE_WIDTH = 200;
const NODE_HEIGHT = 70;

export function layoutTopology(nodes: TopologyNode[], edges: Edge[]): TopologyNode[] {
  const graph = new Dagre.graphlib.Graph().setDefaultEdgeLabel(() => ({}));
  graph.setGraph({ rankdir: 'TB', nodesep: 40, ranksep: 90 });

  nodes.forEach((node) => {
    graph.setNode(node.id, { width: NODE_WIDTH, height: NODE_HEIGHT });
  });
  edges.forEach((edge) => {
    graph.setEdge(edge.source, edge.target);
  });

  Dagre.layout(graph);

  return nodes.map((node) => {
    const position = graph.node(node.id);
    return {
      ...node,
      position: {
        x: position.x - NODE_WIDTH / 2,
        y: position.y - NODE_HEIGHT / 2,
      },
    };
  });
}
```

- [ ] **Step 3: Manually verify the transform and layout together**

```ts
// scratch-check-topology.ts (temporary, delete after running)
import { loadTopology } from './src/topology/buildTopology';
import { layoutTopology } from './src/topology/layout';
import { getUsers } from './src/api/jsonPlaceholder';

const users = await getUsers();
const { nodes, edges } = await loadTopology(users);
const laidOut = layoutTopology(nodes, edges);

console.log('node count:', laidOut.length); // expect 4 + up to 8 + up to 16 = up to 28
console.log('edge count:', edges.length);
console.log('sample positions:', laidOut.slice(0, 3).map((n) => n.position));
console.log('has NaN position:', laidOut.some((n) => Number.isNaN(n.position.x) || Number.isNaN(n.position.y)));
```

Run: `npx tsx scratch-check-topology.ts`
Expected: `node count` and `edge count` are sensible non-zero numbers (node count ≤ 28), `has NaN position: false`, and the sample positions are distinct (not all `{x:0,y:0}`).

```bash
rm scratch-check-topology.ts
```

- [ ] **Step 4: Commit**

```bash
git add src/topology/buildTopology.ts src/topology/layout.ts
git commit -m "Add topology builder and dagre layout"
```

---

### Task 4: Custom Node Components & Topology Canvas

**Files:**
- Create: `src/topology/nodeTypes/TopologyNodeCard.tsx`
- Create: `src/topology/nodeTypes/ServerNode.tsx`
- Create: `src/topology/nodeTypes/ServiceNode.tsx`
- Create: `src/topology/nodeTypes/ClientNode.tsx`
- Create: `src/topology/TopologyCanvas.tsx`
- Modify: `src/App.tsx` (temporary manual-test harness, replaced in Task 5)

**Interfaces:**
- Consumes: `TopologyNode`, `TopologyNodeData` types from Task 2/3.
- Produces: `TopologyCanvas` component from `src/topology/TopologyCanvas.tsx` with props `{ initialNodes: TopologyNode[]; initialEdges: Edge[]; onNodeClick?: (node: TopologyNode) => void }` — Task 5 imports this exact component and prop shape.

- [ ] **Step 1: Write the shared node card presentational component**

```tsx
// src/topology/nodeTypes/TopologyNodeCard.tsx
import { Handle, Position } from '@xyflow/react';
import type { TopologyNodeData } from '../../types';

interface Props {
  data: TopologyNodeData;
  icon: string;
  accentColor: string;
  showTarget?: boolean;
  showSource?: boolean;
}

export function TopologyNodeCard({
  data,
  icon,
  accentColor,
  showTarget = true,
  showSource = true,
}: Props) {
  return (
    <div className="topology-node" style={{ borderColor: accentColor }}>
      {showTarget && <Handle type="target" position={Position.Top} />}
      <div className="topology-node__header">
        <span className="topology-node__icon">{icon}</span>
        <span className={`topology-node__status topology-node__status--${data.status}`} />
      </div>
      <div className="topology-node__label">{data.label}</div>
      <div className="topology-node__sublabel">{data.sublabel}</div>
      {showSource && <Handle type="source" position={Position.Bottom} />}
    </div>
  );
}
```

- [ ] **Step 2: Write the three typed node components**

```tsx
// src/topology/nodeTypes/ServerNode.tsx
import type { NodeProps } from '@xyflow/react';
import type { TopologyNode } from '../buildTopology';
import { TopologyNodeCard } from './TopologyNodeCard';

export function ServerNode({ data }: NodeProps<TopologyNode>) {
  return <TopologyNodeCard data={data} icon="🖥️" accentColor="#2563eb" showTarget={false} />;
}
```

```tsx
// src/topology/nodeTypes/ServiceNode.tsx
import type { NodeProps } from '@xyflow/react';
import type { TopologyNode } from '../buildTopology';
import { TopologyNodeCard } from './TopologyNodeCard';

export function ServiceNode({ data }: NodeProps<TopologyNode>) {
  return <TopologyNodeCard data={data} icon="⚙️" accentColor="#d97706" />;
}
```

```tsx
// src/topology/nodeTypes/ClientNode.tsx
import type { NodeProps } from '@xyflow/react';
import type { TopologyNode } from '../buildTopology';
import { TopologyNodeCard } from './TopologyNodeCard';

export function ClientNode({ data }: NodeProps<TopologyNode>) {
  return <TopologyNodeCard data={data} icon="💻" accentColor="#16a34a" showSource={false} />;
}
```

- [ ] **Step 3: Write the TopologyCanvas wrapper**

```tsx
// src/topology/TopologyCanvas.tsx
import { useCallback, type MouseEvent } from 'react';
import {
  Background,
  Controls,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  addEdge,
  useEdgesState,
  useNodesState,
  type Connection,
  type Edge,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import type { TopologyNode } from './buildTopology';
import { ClientNode } from './nodeTypes/ClientNode';
import { ServerNode } from './nodeTypes/ServerNode';
import { ServiceNode } from './nodeTypes/ServiceNode';

const nodeTypes = {
  server: ServerNode,
  service: ServiceNode,
  client: ClientNode,
};

interface TopologyCanvasProps {
  initialNodes: TopologyNode[];
  initialEdges: Edge[];
  onNodeClick?: (node: TopologyNode) => void;
}

function Canvas({ initialNodes, initialEdges, onNodeClick }: TopologyCanvasProps) {
  const [nodes, , onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  const handleConnect = useCallback(
    (connection: Connection) => setEdges((eds) => addEdge(connection, eds)),
    [setEdges],
  );

  const handleNodeClick = useCallback(
    (_event: MouseEvent, node: TopologyNode) => {
      onNodeClick?.(node);
    },
    [onNodeClick],
  );

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      nodeTypes={nodeTypes}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      onConnect={handleConnect}
      onNodeClick={handleNodeClick}
      deleteKeyCode={['Backspace', 'Delete']}
      fitView
    >
      <Background gap={16} />
      <MiniMap pannable zoomable />
      <Controls />
    </ReactFlow>
  );
}

export function TopologyCanvas(props: TopologyCanvasProps) {
  return (
    <ReactFlowProvider>
      <Canvas {...props} />
    </ReactFlowProvider>
  );
}
```

- [ ] **Step 4: Temporarily mount the canvas with static sample data to verify interactions in isolation**

```tsx
// src/App.tsx (temporary — replaced by the router in Task 5)
import { TopologyCanvas } from './topology/TopologyCanvas';
import type { TopologyNode } from './topology/buildTopology';

const sampleNodes: TopologyNode[] = [
  { id: 'server-1', type: 'server', position: { x: 0, y: 0 }, data: { kind: 'server', label: 'Server A', sublabel: 'demo', status: 'online', resourceId: 1 } },
  { id: 'service-1', type: 'service', position: { x: 0, y: 150 }, data: { kind: 'service', label: 'Service A1', sublabel: 'demo', status: 'online', resourceId: 1 } },
  { id: 'client-1', type: 'client', position: { x: 0, y: 300 }, data: { kind: 'client', label: 'Client A1a', sublabel: 'demo', status: 'offline', resourceId: 1 } },
];
const sampleEdges = [
  { id: 'server-1-service-1', source: 'server-1', target: 'service-1' },
  { id: 'service-1-client-1', source: 'service-1', target: 'client-1' },
];

export default function App() {
  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <TopologyCanvas initialNodes={sampleNodes} initialEdges={sampleEdges} />
    </div>
  );
}
```

Run: `npm run dev -- --port 5173`, open `http://localhost:5173` in a browser, and manually verify:
- Three color-coded nodes render in a vertical chain with edges between them.
- Dragging a node repositions it and the connected edges follow.
- Dragging from one node's handle to another (unconnected) node's handle creates a new edge.
- Selecting a node or edge and pressing Delete removes it.
- Scroll-to-zoom, drag-to-pan, the MiniMap, and the Controls box all work.
- No errors in the browser console.

Stop the dev server after confirming.

- [ ] **Step 5: Commit**

```bash
git add src/topology/nodeTypes src/topology/TopologyCanvas.tsx src/App.tsx
git commit -m "Add topology node components and React Flow canvas"
```

---

### Task 5: Router Wiring (Data Router, Nested Detail Route, Error Handling)

**Files:**
- Create: `src/routes/Layout.tsx`
- Create: `src/routes/TopologyRoute.tsx`
- Create: `src/routes/TopologyIndexRoute.tsx`
- Create: `src/routes/NodeDetailRoute.tsx`
- Create: `src/routes/RouteError.tsx`
- Create: `src/router.tsx`
- Modify: `src/main.tsx`
- Delete: `src/App.tsx`, `src/App.css` (no longer the entry point)

**Interfaces:**
- Consumes: `TopologyCanvas` (Task 4), `loadTopology`/`layoutTopology` (Task 3), `getUsers`/`getUserById`/`getPostById`/`getCommentById` (Task 2).
- Produces: `router` (a `createBrowserRouter` instance) from `src/router.tsx`, rendered by `src/main.tsx`.

- [ ] **Step 1: Write the root layout**

```tsx
// src/routes/Layout.tsx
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
```

- [ ] **Step 2: Write the topology route (loader + canvas + outlet)**

```tsx
// src/routes/TopologyRoute.tsx
import { useCallback } from 'react';
import { Outlet, useLoaderData, useNavigate, useNavigation } from 'react-router';
import { getUsers } from '../api/jsonPlaceholder';
import { loadTopology, type TopologyNode } from '../topology/buildTopology';
import { layoutTopology } from '../topology/layout';
import { TopologyCanvas } from '../topology/TopologyCanvas';

export async function topologyLoader() {
  const users = await getUsers();
  const { nodes, edges } = await loadTopology(users);
  return { nodes: layoutTopology(nodes, edges), edges };
}

export function TopologyRoute() {
  const { nodes, edges } = useLoaderData<typeof topologyLoader>();
  const navigate = useNavigate();
  const navigation = useNavigation();

  const handleNodeClick = useCallback(
    (node: TopologyNode) => {
      navigate(`/topology/${node.type}/${node.data.resourceId}`);
    },
    [navigate],
  );

  return (
    <div className="topology-layout">
      <div className="topology-layout__canvas">
        {navigation.state === 'loading' && (
          <div className="topology-layout__pending">Loading…</div>
        )}
        <TopologyCanvas initialNodes={nodes} initialEdges={edges} onNodeClick={handleNodeClick} />
      </div>
      <aside className="topology-layout__panel">
        <Outlet />
      </aside>
    </div>
  );
}
```

- [ ] **Step 3: Write the topology index (empty state) route**

```tsx
// src/routes/TopologyIndexRoute.tsx
export function TopologyIndexRoute() {
  return <p className="panel-empty">Select a node to see its details.</p>;
}
```

- [ ] **Step 4: Write the node detail route**

```tsx
// src/routes/NodeDetailRoute.tsx
import { useLoaderData, type LoaderFunctionArgs } from 'react-router';
import { getCommentById, getPostById, getUserById } from '../api/jsonPlaceholder';
import type { Comment, Post, User } from '../types';

type DetailKind = 'server' | 'service' | 'client';

function assertKind(value: string | undefined): asserts value is DetailKind {
  if (value !== 'server' && value !== 'service' && value !== 'client') {
    throw new Response('Unknown node type', { status: 404 });
  }
}

export async function nodeDetailLoader({ params }: LoaderFunctionArgs) {
  assertKind(params.type);
  const id = Number(params.id);
  if (!Number.isInteger(id) || id <= 0) {
    throw new Response('Invalid node id', { status: 404 });
  }

  if (params.type === 'server') {
    return { kind: 'server' as const, resource: await getUserById(id) };
  }
  if (params.type === 'service') {
    return { kind: 'service' as const, resource: await getPostById(id) };
  }
  return { kind: 'client' as const, resource: await getCommentById(id) };
}

export function NodeDetailRoute() {
  const { kind, resource } = useLoaderData<typeof nodeDetailLoader>();

  if (kind === 'server') {
    const user = resource as User;
    return (
      <div className="panel-detail">
        <h2>{user.company.name}</h2>
        <p>{user.name} — {user.email}</p>
        <p>{user.address.city}</p>
      </div>
    );
  }

  if (kind === 'service') {
    const post = resource as Post;
    return (
      <div className="panel-detail">
        <h2>{post.title}</h2>
        <p>{post.body}</p>
      </div>
    );
  }

  const comment = resource as Comment;
  return (
    <div className="panel-detail">
      <h2>{comment.name}</h2>
      <p>{comment.email}</p>
      <p>{comment.body}</p>
    </div>
  );
}
```

- [ ] **Step 5: Write the shared route error boundary**

```tsx
// src/routes/RouteError.tsx
import { isRouteErrorResponse, useRouteError } from 'react-router';

export function RouteError() {
  const error = useRouteError();

  if (isRouteErrorResponse(error)) {
    return (
      <div className="panel-error">
        <h2>{error.status}</h2>
        <p>{typeof error.data === 'string' ? error.data : error.statusText}</p>
      </div>
    );
  }

  return (
    <div className="panel-error">
      <h2>Unexpected error</h2>
      <p>{error instanceof Error ? error.message : 'Unknown error'}</p>
    </div>
  );
}
```

- [ ] **Step 6: Assemble the router**

```tsx
// src/router.tsx
import { Navigate, createBrowserRouter } from 'react-router';
import { Layout } from './routes/Layout';
import { NodeDetailRoute, nodeDetailLoader } from './routes/NodeDetailRoute';
import { RouteError } from './routes/RouteError';
import { TopologyIndexRoute } from './routes/TopologyIndexRoute';
import { TopologyRoute, topologyLoader } from './routes/TopologyRoute';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: Layout,
    children: [
      { index: true, element: <Navigate to="/topology" replace /> },
      {
        path: 'topology',
        Component: TopologyRoute,
        loader: topologyLoader,
        errorElement: <RouteError />,
        children: [
          { index: true, Component: TopologyIndexRoute },
          {
            path: ':type/:id',
            Component: NodeDetailRoute,
            loader: nodeDetailLoader,
            errorElement: <RouteError />,
          },
        ],
      },
    ],
  },
]);
```

- [ ] **Step 7: Wire the entry point and remove the temporary App**

```tsx
// src/main.tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router/dom';
import { router } from './router';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
```

```bash
rm src/App.tsx src/App.css
```

- [ ] **Step 8: Verify the full app end-to-end against the real API**

Run: `npm run build`
Expected: succeeds with no TypeScript errors.

Run: `npm run dev -- --port 5173`, open `http://localhost:5173`, and manually verify:
- The page redirects to `/topology` and renders ~4 server nodes each connected to ~2 service nodes, each connected to ~2 client nodes (fetched live from JSONPlaceholder).
- Clicking a node updates the URL to `/topology/<type>/<id>` and shows that resource's real detail (name/email/body from the API) in the side panel, **without the canvas resetting position/zoom**.
- Clicking a different node updates only the side panel.
- Manually navigating to `/topology/server/9999` (a non-existent id) shows the 404 error panel instead of a crash.
- Manually navigating to `/topology/bogus/1` (an invalid type) also shows the 404 error panel.
- Dragging a node, connecting two nodes, and deleting a node/edge (from Task 4) still all work in the full app.
- No errors in the browser console.

Stop the dev server after confirming.

- [ ] **Step 9: Commit**

```bash
git add -A
git commit -m "Wire up React Router v7 data router with nested topology detail route"
```

---

### Task 6: Styling Pass & Run Instructions

**Files:**
- Create: `src/styles.css`
- Create: `README.md`
- Delete: `src/index.css` (superseded by `src/styles.css`) if its rules aren't reused

**Interfaces:**
- Consumes: the class names already referenced in Tasks 4–5 (`app-shell`, `app-header`, `app-main`, `topology-layout`, `topology-layout__canvas`, `topology-layout__panel`, `topology-layout__pending`, `panel-empty`, `panel-detail`, `panel-error`, `topology-node` and its `__header`/`__icon`/`__status`/`__label`/`__sublabel` children).
- Produces: nothing consumed by later tasks — this is the last task.

- [ ] **Step 1: Write the stylesheet**

```css
/* src/styles.css */
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: system-ui, -apple-system, sans-serif;
  background: #0f172a;
  color: #e2e8f0;
}

.app-shell {
  display: flex;
  flex-direction: column;
  height: 100vh;
}

.app-header {
  padding: 12px 20px;
  border-bottom: 1px solid #1e293b;
}

.app-header h1 {
  margin: 0;
  font-size: 18px;
}

.app-header p {
  margin: 4px 0 0;
  font-size: 13px;
  color: #94a3b8;
}

.app-main {
  flex: 1;
  min-height: 0;
}

.topology-layout {
  display: grid;
  grid-template-columns: 1fr 320px;
  height: 100%;
}

.topology-layout__canvas {
  position: relative;
}

.topology-layout__pending {
  position: absolute;
  top: 12px;
  left: 12px;
  z-index: 10;
  background: #1e293b;
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 12px;
}

.topology-layout__panel {
  border-left: 1px solid #1e293b;
  padding: 16px;
  overflow-y: auto;
}

.panel-empty {
  color: #94a3b8;
  font-size: 14px;
}

.panel-detail h2 {
  margin-top: 0;
  font-size: 16px;
}

.panel-error h2 {
  color: #f87171;
}

.topology-node {
  min-width: 180px;
  border: 2px solid #64748b;
  border-radius: 10px;
  background: #1e293b;
  padding: 8px 12px;
}

.topology-node__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.topology-node__icon {
  font-size: 18px;
}

.topology-node__status {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.topology-node__status--online {
  background: #22c55e;
}

.topology-node__status--offline {
  background: #ef4444;
}

.topology-node__label {
  margin-top: 6px;
  font-weight: 600;
  font-size: 13px;
}

.topology-node__sublabel {
  margin-top: 2px;
  font-size: 11px;
  color: #94a3b8;
}
```

- [ ] **Step 2: Remove the unused scaffold stylesheet**

```bash
rm src/index.css
```

- [ ] **Step 3: Write run instructions**

```markdown
# Network Topology Demo

Compatibility spike proving `@xyflow/react` (React Flow) and `react-router@7`
(Data Router) work together, using JSONPlaceholder as a stand-in API mapped to
a Server → Service → Client network topology.

## Run

npm install
npm run dev

Open the printed localhost URL. The app redirects to `/topology`, fetches
live data from https://jsonplaceholder.typicode.com, and renders it as a
draggable, connectable graph. Click a node to see its detail in the side
panel via a nested route.

See `docs/superpowers/specs/2026-07-31-network-topology-demo-design.md` for
the full design rationale.
```

- [ ] **Step 4: Final full-app verification**

Run: `npm run build`
Expected: succeeds, no TypeScript errors.

Run: `npm run dev -- --port 5173`, open `http://localhost:5173`, and re-run the full checklist from Task 5 Step 8 once more against the restyled app. Confirm the graph is legible (readable text/contrast) and the side panel is readable.

Stop the dev server after confirming.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "Add topology styling and README run instructions"
```
