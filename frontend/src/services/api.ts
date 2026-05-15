import axios from 'axios';
import type {
  Todo, TodoListResponse, TodoFilter,
  CreateTodoPayload, UpdateTodoPayload,
  Category, CreateCategoryPayload, UpdateCategoryPayload,
} from '../types';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// ─── Todos ────────────────────────────────────────────────────────────────────

export const todoApi = {
  getAll: async (filter: TodoFilter = {}): Promise<TodoListResponse> => {
    const params: Record<string, string | number | boolean> = {};
    if (filter.search)      params.search      = filter.search;
    if (filter.priority)    params.priority    = filter.priority;
    if (filter.sort_by)     params.sort_by     = filter.sort_by;
    if (filter.sort_order)  params.sort_order  = filter.sort_order;
    if (filter.page)        params.page        = filter.page;
    if (filter.limit)       params.limit       = filter.limit;
    if (filter.category_id != null) params.category_id = filter.category_id;
    if (filter.completed   != null) params.completed   = filter.completed;

    const res = await api.get<TodoListResponse>('/todos', { params });
    return res.data;
  },

  getById: async (id: number): Promise<Todo> => {
    const res = await api.get<{ data: Todo }>(`/todos/${id}`);
    return res.data.data;
  },

  create: async (payload: CreateTodoPayload): Promise<Todo> => {
    const res = await api.post<{ data: Todo }>('/todos', payload);
    return res.data.data;
  },

  update: async (id: number, payload: UpdateTodoPayload): Promise<Todo> => {
    const res = await api.put<{ data: Todo }>(`/todos/${id}`, payload);
    return res.data.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/todos/${id}`);
  },

  toggleComplete: async (id: number): Promise<Todo> => {
    const res = await api.patch<{ data: Todo }>(`/todos/${id}/complete`);
    return res.data.data;
  },
};

// ─── Categories ───────────────────────────────────────────────────────────────

export const categoryApi = {
  getAll: async (): Promise<Category[]> => {
    const res = await api.get<{ data: Category[] }>('/categories');
    return res.data.data;
  },

  create: async (payload: CreateCategoryPayload): Promise<Category> => {
    const res = await api.post<{ data: Category }>('/categories', payload);
    return res.data.data;
  },

  update: async (id: number, payload: UpdateCategoryPayload): Promise<Category> => {
    const res = await api.put<{ data: Category }>(`/categories/${id}`, payload);
    return res.data.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/categories/${id}`);
  },
};
