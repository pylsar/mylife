<script setup lang="ts">
/**
 * Корневой маршрут: сразу уводим пользователя на TODO.
 */
definePageMeta({ layout: 'crm' });
await navigateTo('/todo');
</script>

<template>
  <div />
</template>
