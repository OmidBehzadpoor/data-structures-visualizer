export type Item = { id: string; value: number };
export type Step<T> = { state: T; highlight: string[]; codeLine: number; message: string };
