<script setup lang="ts">
/**
 * Страница входа.
 *
 * Внешний вид — центрированная карточка с логотипом и формой.
 * Пароль уходит на сервер один раз; в браузере не хранится.
 * После успешного входа — переход на главную.
 */
import { message } from 'ant-design-vue';
import type { LoginValues } from '~/modules/auth/types/auth.types';

definePageMeta({ layout: false });

const auth = useAuthStore();

const form = reactive<LoginValues>({ login: '', password: '' });
const loading = ref(false);

const isValid = computed(() => form.login.trim().length > 0 && form.password.length > 0);

async function handleSubmit(): Promise<void> {
  if (!isValid.value) return;
  loading.value = true;
  try {
    await auth.login({ login: form.login.trim(), password: form.password });
    await navigateTo('/');
  } catch (e) {
    message.error((e as Error).message || 'Не удалось войти');
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="login">
    <div class="login__card">
      <div class="login__logo">
        <span class="login__logo-mark">m</span>
        <span class="login__logo-text">myLife</span>
      </div>
      <p class="login__subtitle">Личная CRM. Вход только для своих.</p>

      <a-form layout="vertical" @submit.prevent="handleSubmit">
        <a-form-item label="Логин">
          <a-input
            v-model:value="form.login"
            size="large"
            placeholder="Логин"
            autocomplete="username"
            @press-enter="handleSubmit"
          >
            <template #prefix><UserOutlined /></template>
          </a-input>
        </a-form-item>

        <a-form-item label="Пароль">
          <a-input-password
            v-model:value="form.password"
            size="large"
            placeholder="Пароль"
            autocomplete="current-password"
            @press-enter="handleSubmit"
          >
            <template #prefix><LockOutlined /></template>
          </a-input-password>
        </a-form-item>

        <a-button
          type="primary"
          size="large"
          block
          :loading="loading"
          :disabled="!isValid"
          @click="handleSubmit"
        >
          Войти
        </a-button>
      </a-form>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.login {
  @include flex(row, center, center);
  min-height: 100vh;
  padding: 24px;
  background: linear-gradient(160deg, $color-primary-dark, $color-primary);
}

.login__card {
  width: 100%;
  max-width: 380px;
  background: $color-surface;
  border-radius: $radius-lg;
  box-shadow: $shadow-lg;
  padding: 32px 28px;
}

.login__logo {
  @include flex(row, center, center, 10px);
  font-size: 24px;
  font-weight: 800;
  color: $color-primary-dark;
}

.login__logo-mark {
  @include flex(row, center, center);
  width: 36px;
  height: 36px;
  border-radius: $radius-sm;
  background: $color-primary;
  color: #fff;
}

.login__subtitle {
  text-align: center;
  color: $color-text-secondary;
  margin: 8px 0 24px;
}
</style>
