export type ActionError = {
  success: false;
  error: string;
  details?: Record<string, unknown>;
};

export type ActionSuccess<T> = {
  success: true;
  data: T;
};

export type ActionResult<T = void> = ActionSuccess<T> | ActionError;
