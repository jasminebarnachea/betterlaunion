export const TOUCH_GESTURE_CLASS = "tl-touch";

export function capturePointer(el: Element, pointerId: number) {
  try {
    (el as HTMLElement).setPointerCapture?.(pointerId);
  } catch {
    /* pointer capture unsupported */
  }
}

export function releasePointer(el: Element, pointerId: number) {
  try {
    const node = el as HTMLElement;
    if (node.hasPointerCapture?.(pointerId)) node.releasePointerCapture(pointerId);
  } catch {
    /* pointer capture unsupported */
  }
}
