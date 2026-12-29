/**
 * Reads an aspect ratio from an input value.
 *
 * Accepts a number (`1.778`) or the more readable fraction form (`"16 / 9"`). Anything that is
 * not a positive, finite ratio resolves to `undefined`, which leaves the size to CSS.
 */
export function parseCarouselAspectRatio(value: unknown): number | undefined {
    if (value === null || value === undefined || value === '') {
        return undefined;
    }

    let ratio: number;

    if (typeof value === 'number') {
        ratio = value;
    } else {
        const parts = String(value).split('/');
        ratio = parts.length === 2
            ? Number(parts[0]) / Number(parts[1])
            : Number(parts[0]);
    }

    return Number.isFinite(ratio) && ratio > 0 ? ratio : undefined;
}
