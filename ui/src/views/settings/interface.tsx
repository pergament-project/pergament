import { useState } from "react";
import { useApp } from "@/app";
import { ChevronDown } from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Layout, NoteOpen, Theme } from "@/lib/settings";
import { t, uiLanguages } from "@/lib/i18n";
import type { UiLangSetting } from "@/lib/i18n";

const uiLangs: { value: UiLangSetting; label: string }[] = [
  { value: "system", label: "System" },
  ...uiLanguages().map((l) => ({ value: l.code, label: l.name })),
];

// Language names are shown in their own language; only "System" is translated.
const label = (l: { value: UiLangSetting; label: string }) => (l.value === "system" ? t(l.label) : l.label);

const themes: { value: Theme; label: string }[] = [
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

const layouts: { value: Layout; label: string }[] = [
  { value: "centered", label: "Centered" },
  { value: "wide", label: "Full width" },
];

const noteOpens: { value: NoteOpen; label: string }[] = [
  { value: "page", label: "In the page" },
  { value: "window", label: "In a separate window" },
];

export function InterfaceTab() {
  const { uiLang, setUiLang, theme, setTheme, layout, setLayout, uiScale, setUiScale, noteOpen, setNoteOpen } = useApp();
  // Zooming while the thumb is dragged would move the slider away from the pointer, so the zoom applies on release.
  const [draftScale, setDraftScale] = useState<number | null>(null);
  const shownScale = draftScale ?? uiScale;
  return (
    <div className="space-y-10">
      <section>
        <h2 className="mb-3 text-sm font-semibold">{t("Interface language")}</h2>
        {/* A list rather than buttons, so it keeps its size as languages are added. */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" aria-label={t("Interface language")} className="min-w-56 justify-between font-normal">
              {label(uiLangs.find((l) => l.value === uiLang) ?? uiLangs[0])}
              <ChevronDown size={16} className="text-muted" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuRadioGroup value={uiLang} onValueChange={(v) => setUiLang(v as UiLangSetting)}>
              {uiLangs.map((l) => (
                <DropdownMenuRadioItem key={l.value} value={l.value}>
                  {label(l)}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </section>
      <section>
        <h2 className="mb-3 text-sm font-semibold">{t("Appearance")}</h2>
        {/* A click on the chosen one would turn it off; one always stays chosen. */}
        <ToggleGroup type="single" aria-label={t("Appearance")} value={theme} onValueChange={(v) => v && setTheme(v as typeof theme)}>
          {themes.map((x) => (
            <ToggleGroupItem key={x.value} value={x.value}>
              {t(x.label)}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </section>
      <section>
        <h2 className="mb-3 text-sm font-semibold">{t("Interface size")}</h2>
        <div className="flex items-center gap-4">
          <Slider
            label={t("Interface size")}
            min={0.8}
            max={2}
            step={0.1}
            value={[shownScale]}
            onValueChange={([v]) => setDraftScale(v)}
            onValueCommit={([v]) => {
              setUiScale(v);
              setDraftScale(null);
            }}
            className="w-72"
          />
          <span className="w-12 text-sm text-muted">{Math.round(shownScale * 100)} %</span>
        </div>
        <p className="mt-2 max-w-xl text-sm text-muted">
          {t("Scales the whole window, for example on a 4K screen.")}
        </p>
      </section>
      <section>
        <h2 className="mb-3 text-sm font-semibold">{t("Content width")}</h2>
        {/* A click on the chosen one would turn it off; one always stays chosen. */}
        <ToggleGroup type="single" aria-label={t("Content width")} value={layout} onValueChange={(v) => v && setLayout(v as typeof layout)}>
          {layouts.map((x) => (
            <ToggleGroupItem key={x.value} value={x.value}>
              {t(x.label)}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <p className="mt-2 max-w-xl text-sm text-muted">
          {t("A centered column is easier to read; full width uses the whole window for lists, covers and the reader.")}
        </p>
      </section>
      <section>
        <h2 className="mb-3 text-sm font-semibold">{t("Open notes")}</h2>
        {/* A click on the chosen one would turn it off; one always stays chosen. */}
        <ToggleGroup type="single" aria-label={t("Open notes")} value={noteOpen} onValueChange={(v) => v && setNoteOpen(v as NoteOpen)}>
          {noteOpens.map((x) => (
            <ToggleGroupItem key={x.value} value={x.value}>
              {t(x.label)}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <p className="mt-2 max-w-xl text-sm text-muted">
          {t("Notes open next to the text they belong to, or in a window of their own that stays open while you read on.")}
        </p>
      </section>
    </div>
  );
}
