// Only replay reads. A disconnect during a write can leave its outcome unknown.
export async function retryProjectRead<T>(read: () => Promise<T>): Promise<T> {
  try {
    return await read();
  } catch (cause) {
    if (!(cause instanceof Error)) throw cause;
    const code = "code" in cause ? cause.code : undefined;
    if (
      !["P1001", "P1002", "P1017", "ECONNRESET", "ETIMEDOUT"].includes(
        String(code),
      ) &&
      !/server has closed the connection|disconnected before secure TLS|connection terminated|timeout exceeded when trying to connect/i.test(
        cause.message,
      )
    )
      throw cause;
    return read();
  }
}
