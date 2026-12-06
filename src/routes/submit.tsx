import { createFileRoute } from "@tanstack/react-router";

import { SubmitView } from "@/views/submit";

export const Route = createFileRoute("/submit")({ component: SubmitView });
