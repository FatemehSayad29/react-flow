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
        <p>
          {user.name} — {user.email}
        </p>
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
