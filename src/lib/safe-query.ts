export type QueryResult<T> = {
  data: T;
  error: string | null;
};

function extractErrorMessage(error: unknown): string {
  if (!error) return "Unknown data error";
  if (typeof error === "string") return error;
  if (typeof error === "object") {
    const e = error as { message?: string; details?: string; hint?: string; code?: string };
    return [e.message, e.details, e.hint].filter(Boolean).join(" — ") || e.code || "Unknown data error";
  }
  return "Unknown data error";
}

/**
 * Empty tables (0 rows) are success.
 * Real query/network failures are logged and returned as `error` (never thrown as raw JSON).
 */
export async function queryRows<T>(
  label: string,
  query: PromiseLike<{ data: T[] | null; error: unknown }>,
): Promise<QueryResult<T[]>> {
  try {
    const { data, error } = await query;
    if (error) {
      const message = extractErrorMessage(error);
      console.error(`[data:${label}]`, message, error);
      return { data: [], error: message };
    }
    return { data: Array.isArray(data) ? data : [], error: null };
  } catch (err) {
    const message = extractErrorMessage(err);
    console.error(`[data:${label}]`, message, err);
    return { data: [], error: message };
  }
}

export async function queryMaybeRow<T>(
  label: string,
  query: PromiseLike<{ data: T | null; error: unknown }>,
): Promise<QueryResult<T | null>> {
  try {
    const { data, error } = await query;
    if (error) {
      const message = extractErrorMessage(error);
      console.error(`[data:${label}]`, message, error);
      return { data: null, error: message };
    }
    return { data: data ?? null, error: null };
  } catch (err) {
    const message = extractErrorMessage(err);
    console.error(`[data:${label}]`, message, err);
    return { data: null, error: message };
  }
}
