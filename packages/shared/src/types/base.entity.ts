export interface BaseEntity {
  id: string;
  tenantId: string;
  organizationId: string;
  createdAt: Date;
  updatedAt: Date;
  version: number;
  isActive: boolean;
}

export abstract class ValueObject<T> {
  protected readonly props: T;

  constructor(props: T) {
    this.props = Object.freeze(props);
  }

  equals(other: ValueObject<T>): boolean {
    return JSON.stringify(this.props) === JSON.stringify(other.props);
  }
}

export class Result<T> {
  public readonly isSuccess: boolean;
  public readonly isFailure: boolean;
  private readonly _error: string | null;
  private readonly _value: T | null;

  private constructor(isSuccess: boolean, error: string | null, value: T | null) {
    this.isSuccess = isSuccess;
    this.isFailure = !isSuccess;
    this._error = error;
    this._value = value;
  }

  get value(): T {
    if (!this.isSuccess) throw new Error('Cannot get value from failed result');
    return this._value as T;
  }

  get error(): string {
    if (this.isSuccess) throw new Error('Cannot get error from successful result');
    return this._error as string;
  }

  static ok<U>(value: U): Result<U> {
    return new Result<U>(true, null, value);
  }

  static fail<U>(error: string): Result<U> {
    return new Result<U>(false, error, null);
  }
}