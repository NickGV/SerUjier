const omit = <T extends Record<string, unknown>>(data: T, empty: unknown[]) =>
  Object.fromEntries(
    Object.entries(data).filter(([, value]) => !empty.includes(value))
  ) as Partial<T>;

/** For a new document: leaves out the fields without a value. */
export const cleanDataForFirebase = <T extends Record<string, unknown>>(
  data: T
) => omit(data, [undefined, null, '']);

/**
 * For an update, where a field left out keeps its stored value: an emptied
 * text stays, so that it replaces the old one.
 */
export const cleanUpdateForFirebase = <T extends Record<string, unknown>>(
  data: T
) => omit(data, [undefined, null]);
