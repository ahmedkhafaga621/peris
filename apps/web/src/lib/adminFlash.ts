/** Show an in-page notice and a browser alert for admin save/error feedback. */
export function adminFlash(
  setNote: (message: string) => void,
  message: string,
) {
  setNote(message);
  window.alert(message);
  queueMicrotask(() => {
    document
      .querySelector<HTMLElement>("[data-admin-flash]")
      ?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
}
