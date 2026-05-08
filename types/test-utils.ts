/** Utility for compile-time type equality assertions in tests. */
export type AssertEqual<T, U> = [T] extends [U] ? ([U] extends [T] ? true : false) : false;
