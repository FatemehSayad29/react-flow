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
  // useLoaderData<typeof loader>() runs the return type through react-router's
  // SerializeFrom transform (meant for data crossing a real network boundary in
  // SSR/framework mode). That transform doesn't survive @xyflow/react's Edge/Node
  // types, which carry an optional `label?: ReactNode` for custom edge labels. This
  // Data Router never actually serializes loader data, so casting via
  // Awaited<ReturnType<...>> is the correct type here, not a workaround.
  const { nodes, edges } = useLoaderData() as Awaited<ReturnType<typeof topologyLoader>>;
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
