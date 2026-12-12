import { defineStore } from 'pinia';
import * as api from '../api/todo.api';
import type { Tag, Todo, TodoFormValues, TodoListParams } from '../types/todo.types';

/**
 * Store модуля TODO.
 *
 * Хранит список задач, теги, состояние загрузки и текущие фильтры.
 * Все обращения к серверу идут через api модуля, а не напрямую.
 */
export const useTodoStore = defineStore('todo', () => {
  // --- Состояние ---
  /** Текущий список задач. */
  const todos = ref<Todo[]>([]);
  /** Все доступные теги. */
  const tags = ref<Tag[]>([]);
  /** Идёт ли загрузка списка. */
  const loading = ref(false);
  /** Текст последней ошибки (для уведомления). */
  const error = ref<string | null>(null);

  /** Текущие фильтры/сортировка. */
  const filters = reactive<TodoListParams>({
    search: '',
    tagId: undefined,
    sortBy: 'createdAt',
    sortDir: 'desc',
  });

  // --- Действия ---

  /** Загрузить задачи с учётом текущих фильтров. */
  async function loadTodos(): Promise<void> {
    loading.value = true;
    error.value = null;
    try {
      const params: TodoListParams = { ...filters };
      // Пустой поиск не отправляем — иначе сервер получит search=''.
      if (!params.search) delete params.search;
      const { items } = await api.fetchTodos(params);
      todos.value = items;
    } catch (e) {
      error.value = (e as Error).message;
      throw e;
    } finally {
      loading.value = false;
    }
  }

  /** Загрузить список тегов. */
  async function loadTags(): Promise<void> {
    const { items } = await api.fetchTags();
    tags.value = items;
  }

  /** Создать задачу и перезагрузить список. */
  async function addTodo(values: TodoFormValues): Promise<void> {
    await api.createTodo(values);
    await loadTodos();
  }

  /** Обновить задачу и перезагрузить список. */
  async function editTodo(id: number, values: Partial<TodoFormValues>): Promise<void> {
    await api.updateTodo(id, values);
    await loadTodos();
  }

  /** Удалить задачу и перезагрузить список. */
  async function removeTodo(id: number): Promise<void> {
    await api.deleteTodo(id);
    await loadTodos();
  }

  /** Быстро переключить статус «выполнено». */
  async function toggleCompleted(todo: Todo): Promise<void> {
    await api.updateTodo(todo.id, { completed: !todo.completed });
    await loadTodos();
  }

  /** Создать тег и обновить список тегов. */
  async function addTag(name: string): Promise<Tag> {
    const tag = await api.createTag(name);
    await loadTags();
    return tag;
  }

  /** Удалить тег и обновить теги/задачи. */
  async function removeTag(id: number): Promise<void> {
    await api.deleteTag(id);
    await loadTags();
    await loadTodos();
  }

  /** Сбросить фильтры к значениям по умолчанию. */
  function resetFilters(): void {
    filters.search = '';
    filters.tagId = undefined;
    filters.sortBy = 'createdAt';
    filters.sortDir = 'desc';
  }

  return {
    todos,
    tags,
    loading,
    error,
    filters,
    loadTodos,
    loadTags,
    addTodo,
    editTodo,
    removeTodo,
    toggleCompleted,
    addTag,
    removeTag,
    resetFilters,
  };
});
