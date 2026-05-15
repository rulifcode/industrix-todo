export type Priority = 'high' | 'medium' | 'low';

export interface Category {
  id: number;
  name: string;
  color: string;
  created_at: string;
  updated_at: string;
}

export interface Todo {
  id: number;
  title: string;
  description: string;
  completed: boolean;
  priority: Priority;
  due_date?: string | null;
  category_id?: number | null;
  category?: Category | null;
  created_at: string;
  updated_at: string;
}

export interface PaginationMeta {
  current_page: number;
  per_page: number;
  total: number;
  total_pages: number;
}

export interface TodoListResponse {
  data: Todo[];
  pagination: PaginationMeta;
}

export interface TodoFilter {
  search?: string;
  completed?: boolean | null;
  category_id?: number | null;
  priority?: Priority | '';
  page?: number;
  limit?: number;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}

export interface CreateTodoPayload {
  title: string;
  description?: string;
  priority?: Priority;
  due_date?: string | null;
  category_id?: number | null;
}

export interface UpdateTodoPayload extends Partial<CreateTodoPayload> {
  completed?: boolean;
}

export interface CreateCategoryPayload {
  name: string;
  color: string;
}

export interface UpdateCategoryPayload extends Partial<CreateCategoryPayload> {}
