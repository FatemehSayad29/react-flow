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
