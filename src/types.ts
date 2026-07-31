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
