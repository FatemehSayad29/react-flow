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
