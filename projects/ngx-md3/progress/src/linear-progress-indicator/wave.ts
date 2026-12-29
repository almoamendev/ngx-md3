/** Longest bar the wave is drawn for, in dp. */
const WAVE_SPAN = 4096;

/**
 * A sine-like wave along y = 0, one cubic per half wavelength. Paths of equal wavelength have the
 * same commands whatever their amplitude, so CSS can morph between them.
 */
export function wavePath(wavelength: number, amplitude: number): string {
    const half = wavelength / 2;
    // A cubic reaches 3/4 of its control points' height.
    const control = (amplitude * 4) / 3;
    let path = `M0 0`;

    for (let i = 0; i * half < WAVE_SPAN; i++) {
        const y = i % 2 ? control : -control;
        path += `c${half / 3} ${y} ${(half * 2) / 3} ${y} ${half} 0`;
    }

    return path;
}
