import type { NodeProps } from '@xyflow/react';
import type { TopologyNode } from '../buildTopology';
import { TopologyNodeCard } from './TopologyNodeCard';

export function ServerNode({ data }: NodeProps<TopologyNode>) {
  return <TopologyNodeCard data={data} icon="🖥️" accentColor="#2563eb" showTarget={false} />;
}
