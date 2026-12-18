import type { ApiResponse } from './response';

export class FalconError extends Error {
  public readonly statusCode: number | null;
  public readonly response: ApiResponse | null;

  constructor(message: string, statusCode: number | null = null, response: ApiResponse | null = null) {
    super(message);
    this.name = new.target.name;
    this.statusCode = statusCode;
    this.response = response;
  }
}

export class AuthError extends FalconError {}

export class ForbiddenError extends FalconError {
  public readonly ability: string | null;

  constructor(
    message: string,
    ability: string | null = null,
    statusCode: number | null = 403,
    response: ApiResponse | null = null
  ) {
    super(message, statusCode, response);
    this.ability = ability;
  }
}

export class NotFoundError extends FalconError {}

export class ValidationError extends FalconError {
  public readonly errors: Record<string, unknown>;

  constructor(
    message: string,
    errors: Record<string, unknown> = {},
    statusCode: number | null = 422,
    response: ApiResponse | null = null
  ) {
    super(message, statusCode, response);
    this.errors = errors;
  }
}

export class QuotaExceededError extends FalconError {
  public static readonly VEHICLE_DAILY_QUOTA = 'vehicle_daily_quota_exceeded';
  public static readonly AI_QUOTA = 'insufficient_quota';

  public readonly reason: string | null;
  public readonly resetsAt: string | null;

  constructor(
    message: string,
    reason: string | null = null,
    resetsAt: string | null = null,
    statusCode: number | null = 402,
    response: ApiResponse | null = null
  ) {
    super(message, statusCode, response);
    this.reason = reason;
    this.resetsAt = resetsAt;
  }

  get isVehicleDailyQuota(): boolean {
    return this.reason === QuotaExceededError.VEHICLE_DAILY_QUOTA;
  }
}

export class RateLimitError extends FalconError {
  public readonly retryAfter: number | null;

  constructor(
    message: string,
    retryAfter: number | null = null,
    statusCode: number | null = 429,
    response: ApiResponse | null = null
  ) {
    super(message, statusCode, response);
    this.retryAfter = retryAfter;
  }
}

export class ServerError extends FalconError {}

export class TimeoutError extends FalconError {}
