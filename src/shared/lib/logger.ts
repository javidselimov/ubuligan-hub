type Ctx = Record<string, string | number | boolean | null>;

const isDev = import.meta.env.DEV;

/** The only logging API — no console.* elsewhere. */
export const logger = {
  warn: (msg: string, ctx?: Ctx) => {
    if (isDev) console.warn(msg, ctx ?? "");
  },
  error: (err: unknown, ctx?: Ctx) => {
    console.error(err, ctx ?? "");
  },
};
