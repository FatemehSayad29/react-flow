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
