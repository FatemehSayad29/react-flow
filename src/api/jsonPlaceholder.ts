import type { Comment, Post, User } from '../types';

const BASE_URL = 'https://jsonplaceholder.typicode.com';

async function fetchJson<T>(path: string): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`);
  if (!response.ok) {
    throw new Response(`Failed to fetch ${path}`, { status: response.status });
  }
  return response.json() as Promise<T>;
}

export function getUsers(): Promise<User[]> {
  return fetchJson<User[]>('/users');
}

export function getPostsByUserId(userId: number): Promise<Post[]> {
  return fetchJson<Post[]>(`/posts?userId=${userId}`);
}

export function getCommentsByPostId(postId: number): Promise<Comment[]> {
  return fetchJson<Comment[]>(`/comments?postId=${postId}`);
}

export function getUserById(id: number): Promise<User> {
  return fetchJson<User>(`/users/${id}`);
}

export function getPostById(id: number): Promise<Post> {
  return fetchJson<Post>(`/posts/${id}`);
}

export function getCommentById(id: number): Promise<Comment> {
  return fetchJson<Comment>(`/comments/${id}`);
}
