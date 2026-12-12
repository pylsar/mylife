<script setup lang="ts">
/**
 * Модальное окно подтверждения удаления задачи.
 */
import type { Todo } from '../types/todo.types';

defineProps<{
  /** Открыто ли окно. */
  open: boolean;
  /** Задача, которую удаляем (null — окно закрыто). */
  todo: Todo | null;
  /** Идёт ли удаление. */
  loading?: boolean;
}>();

const emit = defineEmits<{
  (e: 'update:open', value: boolean): void;
  (e: 'confirm'): void;
}>();
</script>

<template>
  <a-modal
    :open="open"
    title="Удаление задачи"
    :confirm-loading="loading"
    ok-text="Удалить"
    cancel-text="Отмена"
    :ok-button-props="{ danger: true }"
    @ok="emit('confirm')"
    @cancel="emit('update:open', false)"
  >
    <p>
      Вы уверены, что хотите удалить задачу
      <b>#{{ todo?.id }} «{{ todo?.title }}»</b>?
    </p>
    <p class="todo-delete__hint">Это действие нельзя отменить.</p>
  </a-modal>
</template>

<style lang="scss" scoped>
.todo-delete__hint {
  color: $color-text-secondary;
  font-size: 13px;
  margin: 0;
}
</style>
