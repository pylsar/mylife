<script setup lang="ts">
/**
 * Страница модуля TODO.
 *
 * Композиция: панель управления + список карточек + модальные окна
 * создания/редактирования и подтверждения удаления.
 * Состояние живёт в useTodoStore.
 */
import { message } from 'ant-design-vue';
import TodoToolbar from '~/modules/todo/components/TodoToolbar.vue';
import TodoCard from '~/modules/todo/components/TodoCard.vue';
import TodoModal from '~/modules/todo/components/TodoModal.vue';
import TodoDeleteModal from '~/modules/todo/components/TodoDeleteModal.vue';
import type { Todo, TodoFormValues } from '~/modules/todo/types/todo.types';

definePageMeta({ layout: 'crm' });

const store = useTodoStore();

// --- Состояние модальных окон ---
const modalOpen = ref(false);
const editingTodo = ref<Todo | null>(null);
const saving = ref(false);

const deleteOpen = ref(false);
const deletingTodo = ref<Todo | null>(null);
const deleting = ref(false);

/** Загрузка данных при входе на страницу. */
onMounted(async () => {
  await store.loadTags();
  await store.loadTodos();
});

/** Открыть окно создания. */
function openCreate(): void {
  editingTodo.value = null;
  modalOpen.value = true;
}

/** Открыть окно редактирования. */
function openEdit(todo: Todo): void {
  editingTodo.value = todo;
  modalOpen.value = true;
}

/** Сохранить (создание или обновление). */
async function handleSubmit(values: TodoFormValues): Promise<void> {
  saving.value = true;
  try {
    if (editingTodo.value) {
      await store.editTodo(editingTodo.value.id, values);
      message.success('Задача обновлена');
    } else {
      await store.addTodo(values);
      message.success('Задача создана');
    }
    modalOpen.value = false;
  } catch (e) {
    message.error((e as Error).message);
  } finally {
    saving.value = false;
  }
}

/** Открыть окно удаления. */
function openDelete(todo: Todo): void {
  deletingTodo.value = todo;
  deleteOpen.value = true;
}

/** Подтвердить удаление. */
async function handleDelete(): Promise<void> {
  if (!deletingTodo.value) return;
  deleting.value = true;
  try {
    await store.removeTodo(deletingTodo.value.id);
    message.success('Задача удалена');
    deleteOpen.value = false;
  } catch (e) {
    message.error((e as Error).message);
  } finally {
    deleting.value = false;
  }
}

/** Переключить статус выполнения. */
async function handleToggle(todo: Todo): Promise<void> {
  try {
    await store.toggleCompleted(todo);
  } catch (e) {
    message.error((e as Error).message);
  }
}

/** Перезагрузить список после смены фильтров. */
async function handleFiltersChange(): Promise<void> {
  await store.loadTodos();
}
</script>

<template>
  <div class="todo-page">
    <h1 class="page-title">TODO</h1>

    <TodoToolbar @create="openCreate" @change="handleFiltersChange" />

    <a-spin :spinning="store.loading">
      <div v-if="store.todos.length" class="todo-page__list">
        <TodoCard
          v-for="todo in store.todos"
          :key="todo.id"
          :todo="todo"
          @toggle="handleToggle"
          @edit="openEdit"
          @remove="openDelete"
        />
      </div>
      <a-empty v-else description="Задач пока нет" class="todo-page__empty" />
    </a-spin>

    <!-- Модальные окна -->
    <TodoModal
      v-model:open="modalOpen"
      :todo="editingTodo"
      :tags="store.tags"
      :saving="saving"
      @submit="handleSubmit"
    />
    <TodoDeleteModal
      v-model:open="deleteOpen"
      :todo="deletingTodo"
      :loading="deleting"
      @confirm="handleDelete"
    />
  </div>
</template>

<style lang="scss" scoped>
.todo-page__list {
  @include flex(column, flex-start, stretch, 12px);
}

.todo-page__empty {
  margin-top: 48px;
}
</style>
