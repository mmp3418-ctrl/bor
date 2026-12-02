/**
 * Empty tables (0 rows) are a valid Admin state — never treat them as connection failures.
 * Always return a safe value; never throw to the UI layer.
 */
export async function safeRows<T>(
  query: PromiseLike<{ data: T[] | null; error: unknown }>,
): Promise<T[]> {
  try {
    const { data, error } = await query;
    // Empty array is success. Only skip payload when a real error is present.
    if (error) return [];
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export async function safeMaybeRow<T>(
  query: PromiseLike<{ data: T | null; error: unknown }>,
): Promise<T | null> {
  try {
    const { data, error } = await query;
    if (error) return null;
    return data ?? null;
  } catch {
    return null;
  }
}
