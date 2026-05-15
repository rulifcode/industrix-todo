import React, { createContext, useContext, useReducer, useCallback } from 'react';
import type { Todo, Category, TodoFilter, PaginationMeta } from '../types';
import { todoApi, categoryApi } from '../services/api';

// ─── State ────────────────────────────────────────────────────────────────────

interface AppState {
  todos: Todo[];
  categories: Category[];
  pagination: PaginationMeta;
  filter: TodoFilter;
  loading: boolean;
  error: string | null;
}

const initialFilter: TodoFilter = { page: 1, limit: 10, sort_by: 'created_at', sort_order: 'desc' };

const initialState: AppState = {
  todos: [],
  categories: [],
  pagination: { current_page: 1, per_page: 10, total: 0, total_pages: 0 },
  filter: initialFilter,
  loading: false,
  error: null,
};

// ─── Actions ──────────────────────────────────────────────────────────────────

type Action =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_TODOS'; payload: { todos: Todo[]; pagination: PaginationMeta } }
  | { type: 'SET_CATEGORIES'; payload: Category[] }
  | { type: 'ADD_TODO'; payload: Todo }
  | { type: 'UPDATE_TODO'; payload: Todo }
  | { type: 'DELETE_TODO'; payload: number }
  | { type: 'ADD_CATEGORY'; payload: Category }
  | { type: 'UPDATE_CATEGORY'; payload: Category }
  | { type: 'DELETE_CATEGORY'; payload: number }
  | { type: 'SET_FILTER'; payload: Partial<TodoFilter> };

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_LOADING':   return { ...state, loading: action.payload };
    case 'SET_ERROR':     return { ...state, error: action.payload };
    case 'SET_TODOS':     return { ...state, todos: action.payload.todos, pagination: action.payload.pagination };
    case 'SET_CATEGORIES': return { ...state, categories: action.payload };
    case 'ADD_TODO':      return { ...state, todos: [action.payload, ...state.todos] };
    case 'UPDATE_TODO':   return { ...state, todos: state.todos.map(t => t.id === action.payload.id ? action.payload : t) };
    case 'DELETE_TODO':   return { ...state, todos: state.todos.filter(t => t.id !== action.payload) };
    case 'ADD_CATEGORY':  return { ...state, categories: [...state.categories, action.payload] };
    case 'UPDATE_CATEGORY': return { ...state, categories: state.categories.map(c => c.id === action.payload.id ? action.payload : c) };
    case 'DELETE_CATEGORY': return { ...state, categories: state.categories.filter(c => c.id !== action.payload) };
    case 'SET_FILTER':    return { ...state, filter: { ...state.filter, ...action.payload } };
    default: return state;
  }
}

// ─── Context ──────────────────────────────────────────────────────────────────

interface AppContextValue extends AppState {
  fetchTodos: (filter?: Partial<TodoFilter>) => Promise<void>;
  fetchCategories: () => Promise<void>;
  createTodo: (data: Parameters<typeof todoApi.create>[0]) => Promise<void>;
  updateTodo: (id: number, data: Parameters<typeof todoApi.update>[1]) => Promise<void>;
  deleteTodo: (id: number) => Promise<void>;
  toggleTodo: (id: number) => Promise<void>;
  createCategory: (data: Parameters<typeof categoryApi.create>[0]) => Promise<void>;
  updateCategory: (id: number, data: Parameters<typeof categoryApi.update>[1]) => Promise<void>;
  deleteCategory: (id: number) => Promise<void>;
  setFilter: (filter: Partial<TodoFilter>) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

// ─── Provider ─────────────────────────────────────────────────────────────────

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, initialState);

  const fetchTodos = useCallback(async (filterOverride?: Partial<TodoFilter>) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });
    try {
      const mergedFilter = { ...state.filter, ...filterOverride };
      if (filterOverride) dispatch({ type: 'SET_FILTER', payload: filterOverride });
      const res = await todoApi.getAll(mergedFilter);
      dispatch({ type: 'SET_TODOS', payload: { todos: res.data, pagination: res.pagination } });
    } catch {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to fetch todos' });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, [state.filter]);

  const fetchCategories = useCallback(async () => {
    try {
      const cats = await categoryApi.getAll();
      dispatch({ type: 'SET_CATEGORIES', payload: cats });
    } catch {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to fetch categories' });
    }
  }, []);

  const createTodo = useCallback(async (data: Parameters<typeof todoApi.create>[0]) => {
    const todo = await todoApi.create(data);
    dispatch({ type: 'ADD_TODO', payload: todo });
  }, []);

  const updateTodo = useCallback(async (id: number, data: Parameters<typeof todoApi.update>[1]) => {
    const todo = await todoApi.update(id, data);
    dispatch({ type: 'UPDATE_TODO', payload: todo });
  }, []);

  const deleteTodo = useCallback(async (id: number) => {
    await todoApi.delete(id);
    dispatch({ type: 'DELETE_TODO', payload: id });
  }, []);

  const toggleTodo = useCallback(async (id: number) => {
    const todo = await todoApi.toggleComplete(id);
    dispatch({ type: 'UPDATE_TODO', payload: todo });
  }, []);

  const createCategory = useCallback(async (data: Parameters<typeof categoryApi.create>[0]) => {
    const cat = await categoryApi.create(data);
    dispatch({ type: 'ADD_CATEGORY', payload: cat });
  }, []);

  const updateCategory = useCallback(async (id: number, data: Parameters<typeof categoryApi.update>[1]) => {
    const cat = await categoryApi.update(id, data);
    dispatch({ type: 'UPDATE_CATEGORY', payload: cat });
  }, []);

  const deleteCategory = useCallback(async (id: number) => {
    await categoryApi.delete(id);
    dispatch({ type: 'DELETE_CATEGORY', payload: id });
  }, []);

  const setFilter = useCallback((filter: Partial<TodoFilter>) => {
    dispatch({ type: 'SET_FILTER', payload: filter });
  }, []);

  return (
    <AppContext.Provider value={{
      ...state,
      fetchTodos, fetchCategories,
      createTodo, updateTodo, deleteTodo, toggleTodo,
      createCategory, updateCategory, deleteCategory,
      setFilter,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = (): AppContextValue => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
