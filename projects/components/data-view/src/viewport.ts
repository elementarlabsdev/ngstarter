// Keep the spacer below browser layout limits and allow real rows to retain their height.
const MAX_SCROLL_HEIGHT = 8_000_000;

export function verticalScrollRange(content: number, viewport: number) {
  const spacerHeight = Math.min(content, MAX_SCROLL_HEIGHT);
  const logicalMax = Math.max(0, content - viewport);
  const physicalMax = Math.max(0, spacerHeight - viewport);
  const scale = physicalMax > 0 ? logicalMax / physicalMax : 1;
  return { spacerHeight, logicalMax, physicalMax, scale };
}

export interface ViewportRange {
  start: number;
  end: number;
}

export function sameRange(a: ViewportRange, b: ViewportRange): boolean {
  return a.start === b.start && a.end === b.end;
}

/** Offsets include the end of the last column. */
export function columnWindow(offsets: Float64Array, left: number, width: number): ViewportRange {
  const overscan = 160;
  const boundary = (position: number, inclusive: boolean) => {
    let start = 0;
    let end = offsets.length;
    while (start < end) {
      const mid = (start + end) >>> 1;
      if (offsets[mid] < position || (inclusive && offsets[mid] === position)) start = mid + 1;
      else end = mid;
    }
    return start;
  };

  return {
    start: Math.min(offsets.length - 1, Math.max(0, boundary(left - overscan, true) - 1)),
    end: Math.min(offsets.length - 1, boundary(left + width + overscan, false)),
  };
}
