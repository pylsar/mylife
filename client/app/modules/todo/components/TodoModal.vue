<script setup lang="ts">
/**
 * Модальное окно создания/редактирования задачи.
 *
 * Работает в двух режимах:
 *  - create: пустая форма;
 *  - edit: форма заполняется данными переданной задачи.
 *
 * Управление видимостью — через v-model:open (open/update:open).
 */
import { PRIORITY_META, type Todo, type TodoFormValues, type TodoPriority } from '../types/todo.types';

const props = defineProps<{
  /** Открыто ли окно. */
  open: boolean;
  /** Редактируемая задача (null — создание новой). */
  todo: Todo | null;
  /** Доступные теги для выбора. */
  tags: { id: number; name: string }[];
  /** Идёт ли сохранение. */
  saving?: boolean;
}>();

const emit = defineEmits<{
  (e: 'update:open', value: boolean): void;
  /** Форма отправлена (создание или обновление). */
  (e: 'submit', values: TodoFormValues): void;
}>();

const store = useTodoStore();

/** Режим окна. */
const isEdit = computed(() => props.todo !== null);

/** Черновик формы. */
const form = reactive<TodoFormValues>({
  title: '',
  description: '',
  comment: '',
  priority: 'medium',
  completed: false,
  tagIds: [],
});

/** Поле для ввода нового тега. */
const newTagName = ref('');

/** Список приоритетов для селекта. */
const priorityOptions = (Object.keys(PRIORITY_META) as TodoPriority[]).map((value) => ({
  value,
  label: PRIORITY_META[value].label,
}));

/** Инициализация формы при открытии окна. */
watch(
  () => props.open,
  (open) => {
    if (!open) return;
    if (props.todo) {
      form.title = props.todo.title;
      form.description = props.todo.description;
      form.comment = props.todo.comment;
      form.priority = props.todo.priority;
      form.completed = props.todo.completed;
      form.tagIds = props.todo.tags.map((tag) => tag.id);
    } else {
      form.title = '';
      form.description = '';
      form.comment = '';
      form.priority = 'medium';
      form.completed = false;
      form.tagIds = [];
    }
    newTagName.value = '';
  },
);

/** Валидна ли форма. */
const isValid = computed(() => form.title.trim().length > 0);

/** Закрыть окно. */
function close(): void {
  emit('update:open', false);
}

/** Отправить форму. */
function handleOk(): void {
  if (!isValid.value) return;
  emit('submit', { ...form });
}

/** Создать новый тег и сразу выбрать его. */
async function handleAddTag(): Promise<void> {
  const name = newTagName.value.trim();
  if (!name) return;
  const tag = await store.addTag(name);
  if (!form.tagIds.includes(tag.id)) form.tagIds.push(tag.id);
  newTagName.value = '';
}
</script>

<template>
  <a-modal
    :open="open"
    :title="isEdit ? `Редактирование задачи #${todo?.id}` : 'Новая задача'"
    :confirm-loading="saving"
    :ok-button-props="{ disabled: !isValid }"
    ok-text="Сохранить"
    cancel-text="Отмена"
    width="640px"
    @ok="handleOk"
    @cancel="close"
  >
    <a-form layout="vertical">
      <a-form-item label="Название" required>
        <a-input v-model:value="form.title" placeholder="Например: купить продукты" />
      </a-form-item>

      <a-form-item label="Описание">
        <a-textarea v-model:value="form.description" :rows="3" placeholder="Детали задачи" />
      </a-form-item>

      <a-form-item label="Комментарий">
        <a-textarea v-model:value="form.comment" :rows="2" placeholder="Заметка к задаче" />
      </a-form-item>

      <div class="todo-modal__row">
        <a-form-item label="Приоритет">
          <a-select v-model:value="form.priority" :options="priorityOptions" style="width: 100%" />
        </a-form-item>

        <a-form-item label="Выполнено">
          <a-switch v-model:checked="form.completed" />
        </a-form-item>
      </div>

      <a-form-item label="Теги">
        <a-select
          v-model:value="form.tagIds"
          mode="multiple"
          placeholder="Выберите теги"
          :options="tags.map((t) => ({ value: t.id, label: t.name }))"
          style="width: 100%"
        />
        <div class="todo-modal__new-tag">
          <a-input
            v-model:value="newTagName"
            placeholder="Новый тег"
            @press-enter="handleAddTag"
          />
          <a-button :disabled="!newTagName.trim()" @click="handleAddTag">Добавить тег</a-button>
        </div>
      </a-form-item>
    </a-form>
  </a-modal>
</template>

<style lang="scss" scoped>
.todo-modal__row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.todo-modal__new-tag {
  @include flex(row, flex-start, center, 8px);
  margin-top: 8px;
}
</style>
