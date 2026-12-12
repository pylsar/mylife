<script setup lang="ts">
/**
 * Попап дня: показывает события выбранного дня и позволяет ими управлять.
 *
 * Список событий с временем начала, кнопки «добавить», «редактировать»,
 * «удалить». Сами формы открываются на уровне страницы, поэтому компонент
 * только сообщает о намерениях через события.
 */
import dayjs from 'dayjs';
import type { CalendarEvent } from '../types/calendar.types';

const props = defineProps<{
  /** Открыто ли окно. */
  open: boolean;
  /** Выбранный день ('YYYY-MM-DD') или null. */
  date: string | null;
  /** События выбранного дня (уже отсортированы по времени). */
  events: CalendarEvent[];
}>();

const emit = defineEmits<{
  (e: 'update:open', value: boolean): void;
  /** Добавить событие в этот день. */
  (e: 'create', date: string): void;
  /** Редактировать событие. */
  (e: 'edit', event: CalendarEvent): void;
  /** Удалить событие. */
  (e: 'remove', event: CalendarEvent): void;
}>();

const { formatEventTime } = useCalendarFormat();

/** Человекочитаемый заголовок дня. */
const title = computed(() =>
  props.date ? dayjs(props.date).format('D MMMM YYYY, dddd') : '',
);

function close(): void {
  emit('update:open', false);
}
</script>

<template>
  <a-modal
    :open="open"
    :title="title"
    :footer="null"
    width="480px"
    @cancel="close"
  >
    <div v-if="events.length" class="day-events__list">
      <div v-for="event in events" :key="event.id" class="day-events__item">
        <div class="day-events__time">{{ formatEventTime(event) }}</div>
        <div class="day-events__body">
          <div class="day-events__title">{{ event.title }}</div>
          <div v-if="event.description" class="day-events__desc">{{ event.description }}</div>
        </div>
        <div class="day-events__actions">
          <a-tooltip title="Редактировать">
            <a-button type="text" size="small" @click="emit('edit', event)">
              <template #icon><EditOutlined /></template>
            </a-button>
          </a-tooltip>
          <a-tooltip title="Удалить">
            <a-button type="text" size="small" danger @click="emit('remove', event)">
              <template #icon><DeleteOutlined /></template>
            </a-button>
          </a-tooltip>
        </div>
      </div>
    </div>
    <a-empty v-else description="На этот день событий нет" />

    <a-button
      v-if="date"
      type="primary"
      block
      class="day-events__add"
      @click="emit('create', date)"
    >
      <template #icon><PlusOutlined /></template>
      Добавить событие
    </a-button>
  </a-modal>
</template>

<style lang="scss" scoped>
.day-events__list {
  @include flex(column, flex-start, stretch, 8px);
  margin-bottom: 16px;
}

.day-events__item {
  @include flex(row, flex-start, center, 12px);
  padding: 10px 12px;
  border: 1px solid $color-border;
  border-left: 3px solid $color-primary;
  border-radius: $radius-sm;
  background: $color-surface;
}

.day-events__time {
  flex-shrink: 0;
  font-weight: 700;
  color: $color-primary-dark;
  font-variant-numeric: tabular-nums;
}

.day-events__body {
  flex: 1;
  min-width: 0;
}

.day-events__title {
  font-weight: 500;
  word-break: break-word;
}

.day-events__desc {
  color: $color-text-secondary;
  font-size: 13px;
  word-break: break-word;
}

.day-events__actions {
  @include flex(row, center, center, 4px);
  flex-shrink: 0;
}

.day-events__add {
  margin-top: 8px;
}
</style>
