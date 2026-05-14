/**
 * Generic async retry utility with exponential backoff.
 * Retries the given function up to `retries` times before re-throwing the last error.
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  options: { retries?: number; delayMs?: number; label?: string } = {}
): Promise<T> {
  const { retries = 2, delayMs = 1000, label = "operation" } = options;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      if (attempt === retries) throw error;
      const backoffMs = delayMs * (attempt + 1);
      console.warn(
        `[retry] ${label} failed (attempt ${attempt + 1}/${retries + 1}), retrying in ${backoffMs}ms...`,
        error instanceof Error ? error.message : error
      );
      await new Promise((resolve) => setTimeout(resolve, backoffMs));
    }
  }

  // TypeScript: unreachable, but satisfies the return type
  throw new Error("Unreachable");
}
