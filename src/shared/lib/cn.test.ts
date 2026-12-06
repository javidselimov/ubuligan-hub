import { cn } from "./cn";

it("merges conflicting tailwind classes", () => expect(cn("px-2", "px-4")).toBe("px-4"));
it("drops falsy values", () => expect(cn("a", false, undefined)).toBe("a"));
