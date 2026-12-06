import { http as mswHttp, HttpResponse } from "msw";
import { toast } from "sonner";

import { server } from "@/shared/config/tests/msw/server";

import { ApiError } from "./api-error";
import { http } from "./http";

vi.mock("sonner", () => ({ toast: { error: vi.fn<(message: string) => void>() } }));

afterEach(() => vi.mocked(toast.error).mockClear());

it("returns data for 2xx", async () => {
  server.use(mswHttp.get("*/ok.json", () => HttpResponse.json({ a: 1 })));
  const { data } = await http.get<{ a: number }>("/ok.json");
  expect(data).toEqual({ a: 1 });
});

it("rejects a 4xx with ApiError and no toast", async () => {
  server.use(mswHttp.get("*/missing.json", () => HttpResponse.json({}, { status: 404 })));
  const error: unknown = await http.get("/missing.json").catch((e: unknown) => e);
  expect(error).toBeInstanceOf(ApiError);
  expect(error).toHaveProperty("status", 404);
  expect(toast.error).not.toHaveBeenCalled();
});

it("rejects a 5xx with ApiError and exactly one toast", async () => {
  server.use(mswHttp.get("*/boom.json", () => HttpResponse.json({}, { status: 503 })));
  const error: unknown = await http.get("/boom.json").catch((e: unknown) => e);
  expect(error).toBeInstanceOf(ApiError);
  expect(error).toHaveProperty("status", 503);
  expect(toast.error).toHaveBeenCalledTimes(1);
});
