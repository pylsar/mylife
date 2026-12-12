/**
 * Общие типы и утилиты серверной части.
 */

/**
 * Универсальный ответ об ошибке, который отдают все контроллеры.
 */
export interface ApiError {
  /** Машиночитаемый код ошибки. */
  code: string;
  /** Человекочитаемое сообщение. */
  message: string;
  /** Детали валидации (поле -> список проблем), если применимо. */
  details?: unknown;
}

/**
 * Класс прикладной ошибки.
 *
 * Позволяет контроллерам бросать ошибку с нужным HTTP-статусом,
 * а глобальный обработчик — превращать её в единый JSON-ответ.
 */
export class HttpError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}
