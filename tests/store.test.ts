import { afterEach, describe, expect, setSystemTime, test } from "bun:test";
import { InMemoryConversationStore } from "../src/store.ts";

describe("InMemoryConversationStore", () => {
  afterEach(() => {
    setSystemTime();
  });

  test("expires entries after the TTL", () => {
    // A fixed clock instead of a real sleep: exact at the boundary and immune to a slow runner.
    const t0 = new Date("2026-01-01T00:00:00Z");
    setSystemTime(t0);
    const store = new InMemoryConversationStore(20, 10);
    store.set("a", [{ role: "user", content: "hola" }]);
    setSystemTime(new Date(t0.getTime() + 19));
    expect(store.get("a")).toHaveLength(1);
    setSystemTime(new Date(t0.getTime() + 20));
    expect(store.get("a")).toBeUndefined();
  });

  test("evicts the oldest entries above the cap", () => {
    const store = new InMemoryConversationStore(60_000, 2);
    store.set("a", []);
    store.set("b", []);
    store.set("c", []);
    expect(store.get("a")).toBeUndefined();
    expect(store.get("c")).toBeDefined();
  });
});
