import { getCurrentWebview } from "@tauri-apps/api/webview";

/** Zooms this window's whole page; does nothing outside the Tauri shell (browser, tests). */
export function applyUiScale(scale: number) {
  try {
    void getCurrentWebview().setZoom(scale).catch(() => undefined);
  } catch {
    // No webview to zoom.
  }
}
