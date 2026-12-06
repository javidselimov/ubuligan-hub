import { createRouter } from "@tanstack/react-router";

import { queryClient } from "@/shared/api";

import { routeTree } from "../routeTree.gen";

import { RouteError } from "./layout/RouteError";

export const router = createRouter({
  routeTree,
  context: { queryClient },
  defaultPreload: "intent",
  defaultPreloadStaleTime: 0, // let Query own freshness
  defaultErrorComponent: RouteError,
  scrollRestoration: true,
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
