<script setup lang="ts">
/**
 * Карточка одной задачи.
 *
 * Показывает номер, приоритет, название, описание, комментарий, теги,
 * даты создания/редактирования и блок кнопок-иконок (выполнить/изменить/удалить).
 */
import { PRIORITY_META, type Todo } from '../types/todo.types';

const props = defineProps<{
  /** Отображаемая задача. */
  todo: Todo;
}>();

const emit = defineEmits<{
  /** Запрос на переключение статуса «выполнено». */
  (e: 'toggle', todo: Todo): void;
  /** Запрос на редактирование. */
  (e: 'edit', todo: Todo): void;
  /** Запрос на удаление. */
  (e: 'remove', todo: Todo): void;
}>();

const { formatDate } = useDateFormat();

/** Метаданные приоритета (подпись и цвет). */
const priorityMeta = computed(() => PRIORITY_META[props.todo.priority]);
</script>

<template>
  <article class="todo-card" :class="{ 'todo-card--done': todo.completed }">
    <div class="todo-card__main">
      <!-- Номер + приоритет -->
      <div class="todo-card__head">
        <span class="todo-card__id">#{{ todo.id }}</span>
        <a-tag :color="priorityMeta.color">{{ priorityMeta.label }}</a-tag>
        <a-tag v-if="todo.completed" color="green">Выполнено</a-tag>
      </div>

      <!-- Название -->
      <h3 class="todo-card__title">{{ todo.title }}</h3>

      <!-- Описание -->
      <p v-if="todo.description" class="todo-card__desc">{{ todo.description }}</p>

      <!-- Комментарий -->
      <p v-if="todo.comment" class="todo-card__comment">💬 {{ todo.comment }}</p>

      <!-- Теги -->
      <div v-if="todo.tags.length" class="todo-card__tags">
        <a-tag v-for="tag in todo.tags" :key="tag.id" color="green">{{ tag.name }}</a-tag>
      </div>

      <!-- Даты -->
      <div class="todo-card__dates">
        <span>Создано: {{ formatDate(todo.createdAt) }}</span>
        <span>Изменено: {{ formatDate(todo.updatedAt) }}</span>
      </div>
    </div>

    <!-- Блок кнопок-иконок -->
    <div class="todo-card__actions">
      <a-tooltip :title="todo.completed ? 'Вернуть в работу' : 'Отметить выполненной'">
        <a-button type="text" @click="emit('toggle', todo)">
          <template #icon>
            <CheckCircleOutlined v-if="todo.completed" />
            <CheckCircleFilled v-else />
          </template>
        </a-button>
      </a-tooltip>

      <a-tooltip title="Редактировать">
        <a-button type="text" @click="emit('edit', todo)">
          <template #icon><EditOutlined /></template>
        </a-button>
      </a-tooltip>

      <a-tooltip title="Удалить">
        <a-button type="text" danger @click="emit('remove', todo)">
          <template #icon><DeleteOutlined /></template>
        </a-button>
      </a-tooltip>
    </div>
  </article>
</template>

<style lang="scss" scoped>
.todo-card {
  @include flex(row, space-between, stretch, 16px);
  background: $color-surface;
  border: 1px solid $color-border;
  border-left: 4px solid $color-primary;
  border-radius: $radius-md;
  padding: 16px;
  box-shadow: $shadow-sm;
  transition:
    box-shadow $transition-fast,
    transform $transition-fast;

  &:hover {
    box-shadow: $shadow-md;
  }

  &--done {
    border-left-color: $color-border;
    opacity: 0.7;

    .todo-card__title {
      text-decoration: line-through;
      color: $color-text-secondary;
    }
  }

  &__main {
    flex: 1;
    min-width: 0;
  }

  &__head {
    @include flex(row, flex-start, center, 8px);
    margin-bottom: 6px;
  }

  &__id {
    font-weight: 700;
    color: $color-primary-dark;
  }

  &__title {
    font-size: 16px;
    margin-bottom: 4px;
    word-break: break-word;
  }

  &__desc {
    color: $color-text-secondary;
    margin: 0 0 4px;
    word-break: break-word;
  }

  &__comment {
    color: $color-text-secondary;
    font-style: italic;
    margin: 0 0 8px;
  }

  &__tags {
    margin-bottom: 8px;
  }

  &__dates {
    @include flex(row, flex-start, center, 16px);
    font-size: 12px;
    color: $color-text-secondary;
    flex-wrap: wrap;
  }

  &__actions {
    @include flex(column, center, center, 4px);
    flex-shrink: 0;
  }
}
</style>
