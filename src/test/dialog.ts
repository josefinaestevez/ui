/*
 * jsdom has no showModal()/close(). This stand-in does the parts Dialog relies on, the way
 * browsers do: `open` toggles, showModal() focuses the first focusable element, Escape fires a
 * cancelable `cancel` and closes unless it's prevented, and close() fires `close`. It does NOT
 * restore focus on close (browsers do), so the tests check the component's own restore.
 * Top-layer inertness, the backdrop, the scroll lock and the animation need a real browser
 * (Storybook). Call `installDialogStandIn()` at the top of a test file that renders a Dialog.
 */
const FOCUSABLE = "button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])";
const escapeListeners = new WeakMap<HTMLDialogElement, (event: KeyboardEvent) => void>();

export function installDialogStandIn() {
  beforeAll(() => {
    HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
      if (this.open) return;
      this.setAttribute("open", "");
      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key !== "Escape") return;
        const cancel = new Event("cancel", { cancelable: true });
        if (this.dispatchEvent(cancel)) this.close();
      };
      escapeListeners.set(this, onKeyDown);
      this.ownerDocument.addEventListener("keydown", onKeyDown);
      (this.querySelector<HTMLElement>(FOCUSABLE) ?? this).focus();
    };
    HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
      if (!this.open) return;
      this.removeAttribute("open");
      const onKeyDown = escapeListeners.get(this);
      if (onKeyDown) this.ownerDocument.removeEventListener("keydown", onKeyDown);
      // A closed dialog is display: none, so focus can't stay in it.
      if (this.contains(document.activeElement)) (document.activeElement as HTMLElement).blur();
      this.dispatchEvent(new Event("close"));
    };
  });

  afterAll(() => {
    // @ts-expect-error removing the stand-ins installed above
    delete HTMLDialogElement.prototype.showModal;
    // @ts-expect-error removing the stand-ins installed above
    delete HTMLDialogElement.prototype.close;
  });
}
