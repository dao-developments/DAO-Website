/* eslint-disable @typescript-eslint/no-explicit-any */
export type FieldType = Record<string, any>;
export const TYPES: Record<string, FieldType>;
export const SECTORS: { title: string; value: string }[];
export const SINGLE: string[];
export const MANY: string[];
export const fieldsOf: (t: FieldType) => FieldType[] | null;
export const kindOf: (t: FieldType) => string;
export const membersOf: (t: FieldType) => FieldType[];
export const memberOf: (t: FieldType, v: unknown) => FieldType | undefined;
export const titleOfType: (t: FieldType) => string;
export const nameOf: (d: FieldType) => string;
