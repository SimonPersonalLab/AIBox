const focusable = "button:not(:disabled), [href], input:not(:disabled), textarea:not(:disabled), [tabindex='0']";

export function createCourseDialogs(root, app, { listen }) {
  const layer = root.querySelector(".course-modal-layer");
  let current = null;
  let trigger = null;

  function close() {
    if (!current) return;
    const dialog = current;
    current = null;
    dialog.close();
    layer.hidden = true;
    app.inert = false;
    if (trigger?.isConnected) trigger.focus({ preventScroll: true });
    trigger = null;
  }

  function open(dialog) {
    if (current === dialog) return;
    close();
    trigger = document.activeElement;
    current = dialog;
    app.inert = true;
    layer.hidden = false;
    dialog.show();
    dialog.querySelector(focusable)?.focus({ preventScroll: true });
  }

  listen(layer, "click", event => {
    if (event.target === layer || event.target.closest("[data-close]")) close();
  });
  listen(layer, "keydown", event => {
    if (!current) return;
    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }
    if (event.key !== "Tab") return;
    const buttons = [...current.querySelectorAll(focusable)].filter(node => node.getClientRects().length);
    const first = buttons[0];
    const last = buttons.at(-1);
    if (!first) return;
    if (event.shiftKey && event.target === first || !event.shiftKey && event.target === last) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus({ preventScroll: true });
    }
  });
  return { open, close };
}
