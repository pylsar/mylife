<script setup lang="ts">
/**
 * Модальное окно создания/редактирования события.
 *
 * Работает в двух режимах:
 *  - create: пустая форма с датой, переданной из клика по дню;
 *  - edit: форма заполняется данными события.
 *
 * Дата выбирается через a-date-picker, время — через a-time-picker (format HH:mm).
 */
import dayjs, { type Dayjs } from 'dayjs';
import type { CalendarEvent, EventFormValues } from '../types/calendar.types';

const props = defineProps<{
  /** Открыто ли окно. */
  open: boolean;
  /** Редактируемое событие (null — создание). */
  event: CalendarEvent | null;
  /** Предзаполненная дата при создании ('YYYY-MM-DD'). */
  defaultDate?: string;
  /** Идёт ли сохранение. */
  saving?: boolean;
}>();

const emit = defineEmits<{
  (e: 'update:open', value: boolean): void;
  (e: 'submit', values: EventFormValues): void;
}>();

const isEdit = computed(() => props.event !== null);

/** Черновик формы: дата и время — как объекты dayjs для пикеров. */
const form = reactive<{
  title: string;
  description: string;
  date: Dayjs;
  time: Dayjs;
}>({
  title: '',
  description: '',
  date: dayjs(),
  time: dayjs(),
});

/** Инициализация формы при открытии окна. */
watch(
  () => props.open,
  (open) => {
    if (!open) return;
    if (props.event) {
      const parsed = dayjs(props.event.startAt.replace(' ', 'T'));
      form.title = props.event.title;
      form.description = props.event.description;
      form.date = parsed;
      form.time = parsed;
    } else {
      form.title = '';
      form.description = '';
      form.date = props.defaultDate ? dayjs(props.defaultDate) : dayjs();
      form.time = dayjs();
    }
  },
);

const isValid = computed(() => form.title.trim().length > 0);

function close(): void {
  emit('update:open', false);
}

function handleOk(): void {
  if (!isValid.value) return;
  // Собираем локальную дату-время 'YYYY-MM-DD HH:mm:00' без таймзоны.
  const startAt = `${form.date.format('YYYY-MM-DD')} ${form.time.format('HH:mm')}:00`;
  emit('submit', { title: form.title.trim(), description: form.description, startAt });
}
</script>

<template>
  <a-modal
    :open="open"
    :title="isEdit ? `Редактирование события #${event?.id}` : 'Новое событие'"
    :confirm-loading="saving"
    :ok-button-props="{ disabled: !isValid }"
    ok-text="Сохранить"
    cancel-text="Отмена"
    width="560px"
    @ok="handleOk"
    @cancel="close"
  >
    <a-form layout="vertical">
      <a-form-item label="Название" required>
        <a-input v-model:value="form.title" placeholder="Например: встреча с командой" />
      </a-form-item>

      <a-form-item label="Описание">
        <a-textarea v-model:value="form.description" :rows="3" placeholder="Детали события" />
      </a-form-item>

      <div class="event-modal__row">
        <a-form-item label="Дата" required>
          <a-date-picker
            v-model:value="form.date"
            format="DD.MM.YYYY"
            :allow-clear="false"
            style="width: 100%"
          />
        </a-form-item>

        <a-form-item label="Время начала" required>
          <a-time-picker
            v-model:value="form.time"
            format="HH:mm"
            :minute-step="5"
            :allow-clear="false"
            style="width: 100%"
          />
        </a-form-item>
      </div>
    </a-form>
  </a-modal>
</template>

<style lang="scss" scoped>
.event-modal__row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}
</style>
