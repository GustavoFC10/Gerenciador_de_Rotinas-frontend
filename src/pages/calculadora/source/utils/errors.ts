type Primitive = string | number | boolean | null;

function isPrimitive(value: unknown): value is Primitive {
  return value === null || ["string", "number", "boolean"].includes(typeof value);
}

export function formatApiError(data: unknown, fallback: string): string {
  if (!data) {
    return fallback;
  }

  if (typeof data === "string") {
    return data;
  }

  if (Array.isArray(data)) {
    return data.map((item) => String(item)).join(" ");
  }

  if (typeof data === "object") {
    const record = data as Record<string, unknown>;

    if (typeof record.detail === "string") {
      return record.detail;
    }

    const parts: string[] = [];
    for (const [field, value] of Object.entries(record)) {
      if (Array.isArray(value)) {
        parts.push(`${field}: ${value.map((item) => String(item)).join(" ")}`);
        continue;
      }

      if (isPrimitive(value)) {
        parts.push(`${field}: ${String(value)}`);
      }
    }

    if (parts.length > 0) {
      return parts.join(" | ");
    }
  }

  return fallback;
}
