<script setup lang="ts">
/**
 * Модальное окно подтверждения удаления события.
 */
import type { CalendarEvent } from '../types/calendar.types';

defineProps<{
  /** Открыто ли окно. */
  open: boolean;
  /** Событие, которое удаляем (null — окно закрыто). */
  event: CalendarEvent | null;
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
    title="Удаление события"
    :confirm-loading="loading"
    ok-text="Удалить"
    cancel-text="Отмена"
    :ok-button-props="{ danger: true }"
    @ok="emit('confirm')"
    @cancel="emit('update:open', false)"
  >
    <p>
      Вы уверены, что хотите удалить событие
      <b>#{{ event?.id }} «{{ event?.title }}»</b>?
    </p>
    <p class="event-delete__hint">Это действие нельзя отменить.</p>
  </a-modal>
</template>

<style lang="scss" scoped>
.event-delete__hint {
  color: $color-text-secondary;
  font-size: 13px;
  margin: 0;
}
</style>
