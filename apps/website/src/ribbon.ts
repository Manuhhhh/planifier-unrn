/** Course of the bands that join two courses over the board. Pure geometry, in board pixels. */

export interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/** A column between the two courses, with everything in it the band must not touch. */
export interface Between {
  left: number;
  right: number;
  blocks: readonly Box[];
}

/** Height at which a band leaves or reaches a card: level with the first line of its name. */
const portOf = (box: Box) => box.top + Math.min((box.bottom - box.top) / 2, 20);

/** Least room a band needs between two blocks. */
const ROOM = 6;

/** The free height of a column nearest to `wanted`: between two blocks, or under the last. */
export function freeHeight(blocks: readonly Box[], wanted: number): number {
  const sorted = [...blocks].sort((a, b) => a.top - b.top);
  if (sorted.length === 0) return wanted;
  const gaps = sorted.slice(1).flatMap((block, index) => {
    const above = sorted[index]!.bottom;
    return block.top - above < ROOM ? [] : [(above + block.top) / 2];
  });
  const under = Math.max(sorted.at(-1)!.bottom + 12, wanted);
  return [...gaps, under].reduce((best, y) =>
    Math.abs(y - wanted) < Math.abs(best - wanted) ? y : best,
  );
}

/**
 * Path of the band from one course to another. It crosses the columns in between only through
 * the space their cards leave, so it never seems to join a course it just passes by. `between`
 * goes in the order the band meets them. Courses in the same column are joined by the side.
 * `lanes` are the heights it took in them, so another band can be kept off.
 */
export function ribbonPath(
  from: Box,
  to: Box,
  between: readonly Between[],
): { d: string; lanes: number[] } {
  const y1 = portOf(from);
  const y2 = portOf(to);
  if (Math.abs(from.left - to.left) < 1) {
    const x = from.right;
    return { d: `M${x} ${y1}C${x + 24} ${y1} ${x + 24} ${y2} ${x} ${y2}`, lanes: [] };
  }
  const forward = to.left > from.left;
  let x = forward ? from.right : from.left;
  let y = y1;
  let d = `M${x} ${y}`;
  const lanes: number[] = [];
  const curveTo = (nextX: number, nextY: number) => {
    const middle = (x + nextX) / 2;
    d += `C${middle} ${y} ${middle} ${nextY} ${nextX} ${nextY}`;
    x = nextX;
    y = nextY;
  };
  const end = forward ? to.left : to.right;
  for (const column of between) {
    const near = forward ? column.left : column.right;
    const far = forward ? column.right : column.left;
    const straight = y1 + ((y2 - y1) * ((near + far) / 2 - x)) / (end - x || 1);
    curveTo(near, freeHeight(column.blocks, straight));
    lanes.push(y);
    d += `H${far}`;
    x = far;
  }
  curveTo(end, y2);
  return { d, lanes };
}
