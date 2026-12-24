/**
 * @name ShadowHubCursor
 * @description Accent-colored mouse tail and click ripple for the system24 // shadow hub theme.
 * @author ShadowGrey000
 * @version 1.0.0
 * @website https://github.com/ShadowGrey000/Discord-system24-And-Vertical-Servers-Theme-For-Browser
 * @source https://github.com/ShadowGrey000/Discord-system24-And-Vertical-Servers-Theme-For-Browser/blob/main/plugins/ShadowHubCursor.plugin.js
 */

function createCursorEffects() {
    const enabled = { tail: true, ripple: true };
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const canvas = document.createElement("canvas");
    canvas.id = "shadow-hub-cursor";
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:2147483647;pointer-events:none";
    const context = canvas.getContext("2d");
    let points = [], ripples = [], frame = 0, lastTime = 0, accent = "";

    function draw(time) {
        // Fade by elapsed time, so the tail is the same length at 60 Hz and 240 Hz.
        const fade = Math.min(3, (time - lastTime) / 16.7) * 0.055;
        lastTime = time;
        const ratio = Math.min(devicePixelRatio || 1, 2);
        const width = Math.round(innerWidth * ratio), height = Math.round(innerHeight * ratio);
        if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
        context.clearRect(0, 0, innerWidth, innerHeight);
        points = points.filter(point => (point.life -= fade) > 0);
        ripples = ripples.filter(ripple => (ripple.life -= fade) > 0);
        context.strokeStyle = accent;
        context.lineCap = "round";
        for (let index = 1; index < points.length; index++) {
            const from = points[index - 1], to = points[index], weight = index / points.length;
            for (const [size, strength] of [[10, 0.26], [3.2, 0.85]]) {
                context.globalAlpha = weight * to.life * strength;
                context.lineWidth = Math.max(1, weight * size);
                context.beginPath();
                context.moveTo(from.x, from.y);
                context.lineTo(to.x, to.y);
                context.stroke();
            }
        }
        context.lineWidth = 1.4;
        for (const ripple of ripples) {
            const radius = (1 - ripple.life) * 48;
            context.globalAlpha = ripple.life * 0.85;
            context.strokeRect(ripple.x - radius, ripple.y - radius, radius * 2, radius * 2);
        }
        // Stop as soon as everything has faded, so an idle mouse costs nothing.
        frame = points.length || ripples.length ? requestAnimationFrame(draw) : 0;
    }
    function wake() {
        if (frame) return;
        accent = getComputedStyle(document.body).getPropertyValue("--hub-accent").trim() || "#79c7d6";
        lastTime = performance.now();
        frame = requestAnimationFrame(draw);
    }
    function onMove(event) {
        if (!enabled.tail || event.pointerType !== "mouse" || reducedMotion.matches) return;
        points.push({ x: event.clientX, y: event.clientY, life: 1 });
        if (points.length > 26) points.shift();
        wake();
    }
    function onDown(event) {
        if (!enabled.ripple || event.pointerType !== "mouse" || reducedMotion.matches) return;
        ripples.push({ x: event.clientX, y: event.clientY, life: 1 });
        wake();
    }
    const options = { passive: true, capture: true };
    return {
        enabled,
        start() {
            document.body.append(canvas);
            addEventListener("pointermove", onMove, options);
            addEventListener("pointerdown", onDown, options);
        },
        stop() {
            removeEventListener("pointermove", onMove, options);
            removeEventListener("pointerdown", onDown, options);
            cancelAnimationFrame(frame);
            frame = 0;
            points = [];
            ripples = [];
            canvas.remove();
        }
    };
}

module.exports = () => createCursorEffects();
