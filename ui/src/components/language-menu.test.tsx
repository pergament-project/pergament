// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { Language } from "@/lib/api";
import type { BibleChoice } from "@/lib/bible";

const defaultLanguages: Language[] = [
  { code: "X", name: "German", vernacular: "Deutsch", rtl: false, signLanguage: false },
];
let mockLanguages: Language[] = defaultLanguages;

vi.mock("@/lib/api", async (orig) => ({
  ...(await orig<typeof import("@/lib/api")>()),
  api: {
    languages: async () => mockLanguages,
  },
}));

import { LANGUAGE_PAGE_SIZE, LanguageMenu, resetLanguagesCache, type Translations } from "./language-menu";

beforeEach(() => {
  mockLanguages = defaultLanguages;
  resetLanguagesCache();
});
afterEach(cleanup);

const choice = (symbol: string, dir: string | null): BibleChoice => ({ lang: "X", symbol, title: symbol, dir, entry: null });
const choices = [choice("nwtsty", "nwtsty_X"), choice("nwt", null)];

const menu = (over: Partial<Translations>) => {
  const translations: Translations = { choicesFor: () => choices, current: "nwtsty", onPick: vi.fn(), progress: () => undefined, ...over };
  return <LanguageMenu value="X" onChange={() => undefined} libraryCodes={["X"]} translations={translations} />;
};

describe("language menu translations", () => {
  it("closes at once for a downloaded translation", async () => {
    const onPick = vi.fn();
    render(menu({ onPick }));
    fireEvent.click(screen.getByLabelText("Language"));
    fireEvent.click(await screen.findByText("nwtsty"));
    expect(onPick).toHaveBeenCalledWith(choices[0]);
    expect(screen.queryByPlaceholderText("Search languages")).toBeNull();
  });

  it("stays open for a download and closes when it is over, but not for someone else's download", async () => {
    const running = { done: 1, total: 10 };
    const { rerender } = render(menu({}));
    fireEvent.click(screen.getByLabelText("Language"));
    // A download started elsewhere (not picked here) neither keeps nor closes the menu.
    rerender(menu({ progress: (c) => (c.symbol === "nwt" ? running : undefined) }));
    rerender(menu({}));
    expect(screen.queryByPlaceholderText("Search languages")).not.toBeNull();

    fireEvent.click(await screen.findByText("nwt"));
    expect(screen.queryByPlaceholderText("Search languages")).not.toBeNull();
    rerender(menu({ progress: (c) => (c.symbol === "nwt" ? running : undefined) }));
    expect(screen.queryByPlaceholderText("Search languages")).not.toBeNull();
    rerender(menu({}));
    expect(screen.queryByPlaceholderText("Search languages")).toBeNull();
  });
});

describe("language menu pagination", () => {
  const manyLanguages: Language[] = [
    ...defaultLanguages,
    ...Array.from({ length: 120 }, (_, i) => {
      const n = String(i + 1).padStart(3, "0");
      return { code: `L${n}`, name: `Language ${n}`, vernacular: `Lang ${n}`, rtl: false, signLanguage: false };
    }),
  ];

  const renderMany = () => {
    mockLanguages = manyLanguages;
    resetLanguagesCache();
    render(<LanguageMenu value="X" onChange={() => undefined} libraryCodes={["X"]} />);
  };

  it("renders library languages and only the first page of all languages", async () => {
    renderMany();
    fireEvent.click(screen.getByLabelText("Language"));
    expect(await screen.findByText("Deutsch")).not.toBeNull();
    expect(screen.getByText("Lang 001")).not.toBeNull();
    expect(screen.getByText(`Lang ${String(LANGUAGE_PAGE_SIZE).padStart(3, "0")}`)).not.toBeNull();
    expect(screen.queryByText(`Lang ${String(LANGUAGE_PAGE_SIZE + 1).padStart(3, "0")}`)).toBeNull();
    expect(screen.queryByText("Lang 120")).toBeNull();
  });

  it("finds languages beyond the first page when searching", async () => {
    renderMany();
    fireEvent.click(screen.getByLabelText("Language"));
    fireEvent.change(await screen.findByPlaceholderText("Search languages"), { target: { value: "120" } });
    expect(await screen.findByText("Lang 120")).not.toBeNull();
  });

  it("loads the next page when scrolling near the bottom", async () => {
    renderMany();
    fireEvent.click(screen.getByLabelText("Language"));
    await screen.findByText("Lang 001");
    const list = screen.getByRole("listbox");
    Object.defineProperty(list, "scrollHeight", { value: 2000, configurable: true });
    Object.defineProperty(list, "clientHeight", { value: 400, configurable: true });
    Object.defineProperty(list, "scrollTop", { value: 1500, configurable: true });
    fireEvent.scroll(list);
    expect(await screen.findByText(`Lang ${String(LANGUAGE_PAGE_SIZE + 1).padStart(3, "0")}`)).not.toBeNull();
    expect(screen.getByText(`Lang ${String(LANGUAGE_PAGE_SIZE * 2).padStart(3, "0")}`)).not.toBeNull();
    expect(screen.queryByText(`Lang ${String(LANGUAGE_PAGE_SIZE * 2 + 1).padStart(3, "0")}`)).toBeNull();
  });

  it("resets back to the first page after closing and reopening", async () => {
    renderMany();
    const trigger = screen.getByRole("button", { name: "Language" });
    fireEvent.click(trigger);
    await screen.findByText("Lang 001");
    const list = screen.getByRole("listbox");
    Object.defineProperty(list, "scrollHeight", { value: 2000, configurable: true });
    Object.defineProperty(list, "clientHeight", { value: 400, configurable: true });
    Object.defineProperty(list, "scrollTop", { value: 1500, configurable: true });
    fireEvent.scroll(list);
    expect(await screen.findByText(`Lang ${String(LANGUAGE_PAGE_SIZE + 1).padStart(3, "0")}`)).not.toBeNull();

    fireEvent.click(trigger);
    expect(screen.queryByPlaceholderText("Search languages")).toBeNull();

    fireEvent.click(trigger);
    await screen.findByText("Lang 001");
    expect(screen.queryByText(`Lang ${String(LANGUAGE_PAGE_SIZE + 1).padStart(3, "0")}`)).toBeNull();
  });
});
