import type { NodeProps } from '@xyflow/react';
import type { TopologyNode } from '../buildTopology';
import { TopologyNodeCard } from './TopologyNodeCard';

export function ClientNode({ data }: NodeProps<TopologyNode>) {
  return <TopologyNodeCard data={data} icon="💻" accentColor="#16a34a" showSource={false} />;
}
