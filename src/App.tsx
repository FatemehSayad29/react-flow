import { TopologyCanvas } from './topology/TopologyCanvas';
import type { TopologyNode } from './topology/buildTopology';

const sampleNodes: TopologyNode[] = [
  {
    id: 'server-1',
    type: 'server',
    position: { x: 0, y: 0 },
    data: { kind: 'server', label: 'Server A', sublabel: 'demo', status: 'online', resourceId: 1 },
  },
  {
    id: 'service-1',
    type: 'service',
    position: { x: 0, y: 150 },
    data: {
      kind: 'service',
      label: 'Service A1',
      sublabel: 'demo',
      status: 'online',
      resourceId: 1,
    },
  },
  {
    id: 'client-1',
    type: 'client',
    position: { x: 0, y: 300 },
    data: {
      kind: 'client',
      label: 'Client A1a',
      sublabel: 'demo',
      status: 'offline',
      resourceId: 1,
    },
  },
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
