/** Radius of the wavy ring's centre line, in dp. The same at both thicknesses. */
const RADIUS = 20.4;
/** Waves around the ring: the circumference over the 15dp wavelength, rounded. */
const WAVES = 9;
/** Cubic segments per wave. */
const SEGMENTS = 4;

/**
 * A wavy circle around 0,0. It starts one wave before angle 0 and ends at a full turn, so that it
 * can be rotated by up to a wave while a dash keeps starting at the same place. Paths have the
 * same commands whatever their amplitude, so CSS can morph between them.
 */
export function circularWavePath(amplitude: number): string {
    const wave = (2 * Math.PI) / WAVES;
    const step = wave / SEGMENTS;

    // Position, and the control point offset (derivative × a third of the step).
    const at = (angle: number) => {
        const radius = RADIUS + amplitude * Math.cos(WAVES * angle);
        const slope = -amplitude * WAVES * Math.sin(WAVES * angle);
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);

        return {
            x: radius * cos,
            y: radius * sin,
            dx: ((slope * cos - radius * sin) * step) / 3,
            dy: ((slope * sin + radius * cos) * step) / 3,
        };
    };
    const n = (value: number) => +value.toFixed(3);

    let from = at(-wave);
    let path = `M${n(from.x)} ${n(from.y)}`;

    for (let i = 1; i <= (WAVES + 1) * SEGMENTS; i++) {
        const to = at(-wave + i * step);
        path += `C${n(from.x + from.dx)} ${n(from.y + from.dy)} ${n(to.x - to.dx)} ${n(to.y - to.dy)} ${n(to.x)} ${n(to.y)}`;
        from = to;
    }

    return path;
}
