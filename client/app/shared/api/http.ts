/**
 * Базовый HTTP-клиент приложения.
 *
 * Тонкая обёртка над $fetch (ofetch), которая:
 *  - подставляет базовый адрес API из runtimeConfig;
 *  - шлёт cookie сессии (credentials: 'include') для аутентификации;
 *  - превращает ответы об ошибках в понятные исключения.
 *
 * Модули (todo, calendar, ...) строят свои api-файлы поверх этого клиента.
 */
export interface ApiErrorBody {
  code: string;
  message: string;
  details?: unknown;
}

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(status: number, body: ApiErrorBody) {
    super(body.message);
    this.status = status;
    this.code = body.code;
    this.details = body.details;
  }
}

type Method = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';

/**
 * Выполняет запрос к API и возвращает типизированный ответ.
 *
 * @param path   путь относительно базового адреса (например, '/todos')
 * @param method HTTP-метод
 * @param options тело запроса и/или query-параметры
 */
export async function apiRequest<T>(
  path: string,
  method: Method = 'GET',
  options: { body?: unknown; query?: Record<string, unknown> | object } = {},
): Promise<T> {
  const config = useRuntimeConfig();
  const baseURL = config.public.apiBase;

  try {
    return await $fetch<T>(path, {
      baseURL,
      method,
      body: options.body as never,
      query: options.query as Record<string, unknown>,
      // Важно: без этого браузер не отправит cookie сессии.
      credentials: 'include',
    });
  } catch (error: unknown) {
    // $fetch бросает FetchError с полем data — телом ответа от сервера.
    const fetchError = error as { status?: number; data?: ApiErrorBody };
    const body: ApiErrorBody = fetchError.data ?? {
      code: 'NETWORK_ERROR',
      message: 'Не удалось связаться с сервером',
    };
    throw new ApiError(fetchError.status ?? 0, body);
  }
}
