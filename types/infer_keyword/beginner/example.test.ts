import { describe, it } from "vitest";
import type { MyArrayElement, MyReturnType } from "./example.js";

type AssertEqual<T, U> = [T] extends [U] ? ([U] extends [T] ? true : false) : false;

const assertEqual = <T, U>(_: AssertEqual<T, U>): void => {};

describe("MyReturnType — extract return type from function types", () => {
  it("extracts string from () => string", () => {
    type Fn = () => string;
    assertEqual<MyReturnType<Fn>, string>(true);
  });

  it("extracts number from (x: number) => number", () => {
    type Fn = (x: number) => number;
    assertEqual<MyReturnType<Fn>, number>(true);
  });

  it("extracts boolean from () => boolean", () => {
    type Fn = () => boolean;
    assertEqual<MyReturnType<Fn>, boolean>(true);
  });

  it("extracts object literal return type", () => {
    type Fn = () => { name: string; age: number };
    assertEqual<MyReturnType<Fn>, { name: string; age: number }>(true);
  });

  it("extracts union return type", () => {
    type Fn = () => string | number;
    assertEqual<MyReturnType<Fn>, string | number>(true);
  });

  it("returns never for non-function type", () => {
    assertEqual<MyReturnType<string>, never>(true);
    assertEqual<MyReturnType<number>, never>(true);
  });
});

describe("MyArrayElement — extract element type from array types", () => {
  it("extracts string from string[]", () => {
    assertEqual<MyArrayElement<string[]>, string>(true);
  });

  it("extracts number from number[]", () => {
    assertEqual<MyArrayElement<number[]>, number>(true);
  });

  it("extracts boolean from boolean[]", () => {
    assertEqual<MyArrayElement<boolean[]>, boolean>(true);
  });

  it("extracts object element type", () => {
    type ObjArray = { id: number; name: string }[];
    assertEqual<MyArrayElement<ObjArray>, { id: number; name: string }>(true);
  });

  it("extracts union element type", () => {
    type Mixed = (string | number)[];
    assertEqual<MyArrayElement<Mixed>, string | number>(true);
  });

  it("returns never for non-array type", () => {
    assertEqual<MyArrayElement<string>, never>(true);
    assertEqual<MyArrayElement<42>, never>(true);
  });
});
