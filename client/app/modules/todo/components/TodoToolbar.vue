<script setup lang="ts">
/**
 * Панель управления списком задач.
 *
 * Содержит: поиск, фильтр по тегу, сортировку (по дате/приоритету) и
 * кнопку создания новой задачи. Работает с фильтрами store напрямую.
 */

const emit = defineEmits<{
  /** Запрос на создание новой задачи. */
  (e: 'create'): void;
  /** Изменились фильтры — нужно перезагрузить список. */
  (e: 'change'): void;
}>();

const store = useTodoStore();

/** Опции сортировки. */
const sortOptions = [
  { value: 'createdAt', label: 'По дате создания' },
  { value: 'updatedAt', label: 'По дате изменения' },
  { value: 'priority', label: 'По приоритету' },
];

/** Опции направления. */
const dirOptions = [
  { value: 'desc', label: 'Убывание' },
  { value: 'asc', label: 'Возрастание' },
];

/** Опции тегов. */
const tagOptions = computed(() => store.tags.map((tag) => ({ value: tag.id, label: tag.name })));

/** Поиск с задержкой (debounce), чтобы не дёргать сервер на каждый символ. */
let searchTimer: ReturnType<typeof setTimeout> | undefined;
function onSearchInput(): void {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => emit('change'), 300);
}

/** Сбросить все фильтры. */
function reset(): void {
  store.resetFilters();
  emit('change');
}
</script>

<template>
  <div class="todo-toolbar">
    <div class="todo-toolbar__left">
      <a-input
        v-model:value="store.filters.search"
        class="todo-toolbar__search"
        placeholder="Поиск по названию, описанию, комментарию"
        allow-clear
        @input="onSearchInput"
        @change="emit('change')"
      >
        <template #prefix><SearchOutlined /></template>
      </a-input>

      <a-select
        v-model:value="store.filters.tagId"
        class="todo-toolbar__filter"
        placeholder="Все теги"
        allow-clear
        :options="tagOptions"
        @change="emit('change')"
      />

      <a-select
        v-model:value="store.filters.sortBy"
        class="todo-toolbar__filter"
        :options="sortOptions"
        @change="emit('change')"
      />

      <a-select
        v-model:value="store.filters.sortDir"
        class="todo-toolbar__filter todo-toolbar__filter--sm"
        :options="dirOptions"
        @change="emit('change')"
      />

      <a-button @click="reset">Сбросить</a-button>
    </div>

    <a-button type="primary" @click="emit('create')">
      <template #icon><PlusOutlined /></template>
      Новая задача
    </a-button>
  </div>
</template>

<style lang="scss" scoped>
.todo-toolbar {
  @include flex(row, space-between, center, 16px);
  flex-wrap: wrap;
  margin-bottom: 16px;

  &__left {
    @include flex(row, flex-start, center, 8px);
    flex-wrap: wrap;
    flex: 1;
  }

  &__search {
    width: 320px;
    max-width: 100%;
  }

  &__filter {
    width: 180px;

    &--sm {
      width: 140px;
    }
  }

  @include media-down($bp-tablet) {
    &__search,
    &__filter,
    &__filter--sm {
      width: 100%;
    }
  }
}
</style>
