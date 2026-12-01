/**
 * Column spans for the asymmetric project grid. Cards are laid out in rows
 * of two, one 7 wide and one 5 wide. A big card takes the 7 when its row
 * partner is not big, so rows alternate 7|5 and 5|7 naturally. A card left
 * alone in the last row gets 7 (12 if it is the only card).
 */
export type Span = 5 | 7 | 12;

export function assignSpans(big: readonly boolean[]): Span[] {
  if (big.length === 1) return [12];
  const out: Span[] = [];
  for (let i = 0; i < big.length; i += 2) {
    if (i + 1 >= big.length) {
      out.push(7);
    } else if (big[i + 1] && !big[i]) {
      out.push(5, 7);
    } else {
      out.push(7, 5);
    }
  }
  return out;
}

export const spanClass: Record<Span, string> = {
  5: 'md:col-span-5',
  7: 'md:col-span-7',
  12: 'md:col-span-12',
};
