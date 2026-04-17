// This helper makes the privacy policy explicit in code.
export function clearInMemoryPayload(payload) {
  if (!payload || typeof payload !== "object") {
    return null;
  }

  Object.keys(payload).forEach((key) => {
    payload[key] = undefined;
  });

  return null;
}
