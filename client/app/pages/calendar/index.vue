<script setup lang="ts">
/**
 * Страница модуля «Календарь».
 *
 * Основной вид — сетка месяца (a-calendar). В каждой ячейке-дне
 * отображаются события этого дня (время + название). Клик по дню
 * открывает попап со списком событий и CRUD.
 * Состояние живёт в useCalendarStore.
 */
import dayjs, { type Dayjs } from 'dayjs';
import 'dayjs/locale/ru';
import { message } from 'ant-design-vue';
import ruRU from 'ant-design-vue/es/locale/ru_RU';
import type { CalendarEvent, EventFormValues } from '~/modules/calendar/types/calendar.types';
import DayEventsModal from '~/modules/calendar/components/DayEventsModal.vue';
import EventModal from '~/modules/calendar/components/EventModal.vue';
import EventDeleteModal from '~/modules/calendar/components/EventDeleteModal.vue';

definePageMeta({ layout: 'crm' });

dayjs.locale('ru');

const store = useCalendarStore();
const { groupByDay, toDateKey } = useCalendarFormat();

/** Текущий отображаемый месяц. */
const panelValue = ref<Dayjs>(dayjs());

// --- Попап дня ---
const dayOpen = ref(false);
const selectedDate = ref<string | null>(null);

// --- Модалка создания/редактирования ---
const modalOpen = ref(false);
const editingEvent = ref<CalendarEvent | null>(null);
const defaultDate = ref<string | undefined>(undefined);
const saving = ref(false);

// --- Модалка удаления ---
const deleteOpen = ref(false);
const deletingEvent = ref<CalendarEvent | null>(null);
const deleting = ref(false);

/** События, сгруппированные по дню. */
const eventsByDay = computed(() => groupByDay(store.events));

/** События выбранного дня. */
const selectedEvents = computed(() =>
  selectedDate.value ? (eventsByDay.value.get(selectedDate.value) ?? []) : [],
);

/** Русская локаль Ant Design. */
const locale = ruRU;

/** Загрузка событий текущего месяца при входе. */
onMounted(loadMonth);

/** Загрузить события отображаемого месяца. */
async function loadMonth(): Promise<void> {
  const start = panelValue.value.startOf('month').startOf('week');
  const end = panelValue.value.endOf('month').endOf('week');
  try {
    await store.loadEvents({ from: toDateKey(start.toDate()), to: toDateKey(end.toDate()) });
  } catch (e) {
    message.error((e as Error).message);
  }
}

/** Смена месяца — перезагружаем диапазон. */
async function onPanelChange(value: Dayjs): Promise<void> {
  panelValue.value = value;
  await loadMonth();
}

/** Клик по дню — открываем попап. */
function onSelectDay(value: Dayjs): void {
  selectedDate.value = toDateKey(value.toDate());
  dayOpen.value = true;
}

/** Открыть создание события (из попапа дня). */
function openCreate(date: string): void {
  editingEvent.value = null;
  defaultDate.value = date;
  dayOpen.value = false;
  modalOpen.value = true;
}

/** Открыть редактирование. */
function openEdit(event: CalendarEvent): void {
  editingEvent.value = event;
  defaultDate.value = undefined;
  dayOpen.value = false;
  modalOpen.value = true;
}

/** Сохранить (создание или обновление). */
async function handleSubmit(values: EventFormValues): Promise<void> {
  saving.value = true;
  try {
    if (editingEvent.value) {
      await store.editEvent(editingEvent.value.id, values);
      message.success('Событие обновлено');
    } else {
      await store.addEvent(values);
      message.success('Событие создано');
    }
    modalOpen.value = false;
    await loadMonth();
    // Если попап дня был открыт — обновим выбранный день.
    if (selectedDate.value) dayOpen.value = true;
  } catch (e) {
    message.error((e as Error).message);
  } finally {
    saving.value = false;
  }
}

/** Открыть удаление. */
function openDelete(event: CalendarEvent): void {
  deletingEvent.value = event;
  deleteOpen.value = true;
}

/** Подтвердить удаление. */
async function handleDelete(): Promise<void> {
  if (!deletingEvent.value) return;
  deleting.value = true;
  try {
    await store.removeEvent(deletingEvent.value.id);
    message.success('Событие удалено');
    deleteOpen.value = false;
    await loadMonth();
    if (selectedDate.value) dayOpen.value = true;
  } catch (e) {
    message.error((e as Error).message);
  } finally {
    deleting.value = false;
  }
}
</script>

<template>
  <div class="calendar-page">
    <h1 class="page-title">Календарь</h1>

    <a-spin :spinning="store.loading">
      <div class="calendar-page__panel panel">
        <a-calendar
          v-model:value="panelValue"
          :locale="locale"
          @panel-change="onPanelChange"
          @select="onSelectDay"
        >
          <template #dateCellRender="{ current }">
            <div class="cal-cell">
              <div
                v-for="event in eventsByDay.get(toDateKey(current.toDate())) ?? []"
                :key="event.id"
                class="cal-cell__event"
              >
                {{ event.title }}
              </div>
            </div>
          </template>
        </a-calendar>
      </div>
    </a-spin>

    <!-- Попап дня -->
    <DayEventsModal
      v-model:open="dayOpen"
      :date="selectedDate"
      :events="selectedEvents"
      @create="openCreate"
      @edit="openEdit"
      @remove="openDelete"
    />

    <!-- Создание/редактирование -->
    <EventModal
      v-model:open="modalOpen"
      :event="editingEvent"
      :default-date="defaultDate"
      :saving="saving"
      @submit="handleSubmit"
    />

    <!-- Удаление -->
    <EventDeleteModal
      v-model:open="deleteOpen"
      :event="deletingEvent"
      :loading="deleting"
      @confirm="handleDelete"
    />
  </div>
</template>

<style lang="scss" scoped>
.calendar-page__panel {
  padding: 12px;
}

// Ячейка дня: список названий событий.
.cal-cell {
  @include flex(column, flex-start, stretch, 2px);

  &__event {
    padding: 1px 4px;
    border-radius: 4px;
    background: $color-primary-soft;
    font-size: 12px;
    line-height: 1.3;
    color: $color-text;
    cursor: pointer;
    @include truncate;
  }
}

// Увеличиваем высоту ячеек календаря, чтобы события помещались.
:deep(.ant-picker-calendar-date) {
  min-height: 96px;
}

:deep(.ant-picker-calendar-date-content) {
  height: auto;
}

:deep(.ant-picker-calendar-date-today .ant-picker-calendar-date-value) {
  color: $color-primary;
}
</style>
