import type { NodeProps } from '@xyflow/react';
import type { TopologyNode } from '../buildTopology';
import { TopologyNodeCard } from './TopologyNodeCard';

export function ServiceNode({ data }: NodeProps<TopologyNode>) {
  return <TopologyNodeCard data={data} icon="⚙️" accentColor="#d97706" />;
}
