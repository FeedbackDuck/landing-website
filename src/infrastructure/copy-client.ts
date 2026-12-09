// Copy buttons that name their text by ID: <button data-copy-target="some-id">.
// Every component that renders such a button imports initCopyTargets(). The function is
// idempotent: each button is wired once, even when several scripts call it on one page.
import { trackElement } from "./analytics-client";

const RESET_MS = 2000;

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.append(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  }
}

export function initCopyTargets(): void {
  document.querySelectorAll<HTMLButtonElement>("[data-copy-target]").forEach((button) => {
    if (button.dataset.copyReady === "true") {
      return;
    }
    button.dataset.copyReady = "true";
    const label = button.querySelector<HTMLElement>("[data-copy-text]");
    const status = button.closest("section")?.querySelector<HTMLElement>("[data-copy-status]");
    const defaultLabel = button.getAttribute("aria-label") ?? "Copy";
    const defaultText = label?.textContent ?? "Copy";
    let timer: number | undefined;

    button.addEventListener("click", async () => {
      const targetId = button.dataset.copyTarget;
      const text = targetId ? document.getElementById(targetId)?.textContent : null;
      if (!text) {
        return;
      }
      const ok = await copyText(text.trim());
      if (ok) {
        trackElement(button);
      }
      button.dataset.copied = ok ? "true" : "false";
      if (label) {
        label.textContent = ok ? "Copied" : "Copy failed";
      }
      button.setAttribute("aria-label", ok ? "Copied" : "Copy failed");
      if (status) {
        status.textContent = ok
          ? "Copied to clipboard"
          : "Copy failed. Select the text and copy it.";
      }
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        delete button.dataset.copied;
        if (label) {
          label.textContent = defaultText;
        }
        button.setAttribute("aria-label", defaultLabel);
        if (status) {
          status.textContent = "";
        }
      }, RESET_MS);
    });
  });
}
