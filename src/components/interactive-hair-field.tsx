"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

type MotionState = {
  x: number;
  y: number;
  strength: number;
  scroll: number;
  shine: number;
  intro: number;
};

const clamp = (value: number, minimum: number, maximum: number) =>
  Math.min(maximum, Math.max(minimum, value));

const lerp = (from: number, to: number, amount: number) =>
  from + (to - from) * amount;

const smoothstep = (edgeStart: number, edgeEnd: number, value: number) => {
  const normalized = clamp(
    (value - edgeStart) / (edgeEnd - edgeStart || 1),
    0,
    1,
  );
  return normalized * normalized * (3 - 2 * normalized);
};

type Point = {
  x: number;
  y: number;
};

type HairFrame = Point & {
  tangentX: number;
  tangentY: number;
  normalX: number;
  normalY: number;
  radius: number;
  progress: number;
};

const cubicPoint = (
  progress: number,
  [start, controlOne, controlTwo, end]: readonly [
    Point,
    Point,
    Point,
    Point,
  ],
): Point => {
  const inverse = 1 - progress;
  const inverseSquared = inverse * inverse;
  const progressSquared = progress * progress;

  return {
    x:
      inverseSquared * inverse * start.x +
      3 * inverseSquared * progress * controlOne.x +
      3 * inverse * progressSquared * controlTwo.x +
      progressSquared * progress * end.x,
    y:
      inverseSquared * inverse * start.y +
      3 * inverseSquared * progress * controlOne.y +
      3 * inverse * progressSquared * controlTwo.y +
      progressSquared * progress * end.y,
  };
};

const cubicTangent = (
  progress: number,
  [start, controlOne, controlTwo, end]: readonly [
    Point,
    Point,
    Point,
    Point,
  ],
): Point => {
  const inverse = 1 - progress;
  return {
    x:
      3 * inverse * inverse * (controlOne.x - start.x) +
      6 * inverse * progress * (controlTwo.x - controlOne.x) +
      3 * progress * progress * (end.x - controlTwo.x),
    y:
      3 * inverse * inverse * (controlOne.y - start.y) +
      6 * inverse * progress * (controlTwo.y - controlOne.y) +
      3 * progress * progress * (end.y - controlTwo.y),
  };
};

const easeOutCubic = (value: number) => 1 - Math.pow(1 - value, 3);

export function InteractiveHairField() {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!stage || !canvas || !context) return;

    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    const current: MotionState = {
      x: 0.54,
      y: 0.48,
      strength: 0,
      scroll: 0,
      shine: 0,
      intro: reducedMotionQuery.matches ? 1 : 0,
    };
    const target: MotionState = { ...current, intro: 1 };

    let width = 1;
    let height = 1;
    let frameId = 0;
    let scrollFrameId = 0;
    let touchReleaseTimer = 0;
    let isVisible = false;
    let hasIntroduced = false;
    let introStartedAt = 0;
    let previousFrameAt = 0;
    let previousPointerAt = 0;
    let previousPointerX = 0;
    let previousPointerY = 0;
    let activeTouchPointer = -1;
    let hasPointerSample = false;

    const draw = () => {
      context.clearRect(0, 0, width, height);

      const reveal = reducedMotionQuery.matches ? 1 : current.intro;
      const pointCount = width < 560 ? 44 : 58;
      const pointerX = current.x * width;
      const pointerY = current.y * height;
      const entranceAlpha = 0.68 + reveal * 0.32;
      const photoShiftX =
        (current.x - 0.5) * current.strength * -5;
      const photoShiftY =
        (current.y - 0.5) * current.strength * -4 -
        current.scroll * 3;
      stage.style.setProperty(
        "--hair-photo-x",
        `${photoShiftX.toFixed(2)}px`,
      );
      stage.style.setProperty(
        "--hair-photo-y",
        `${photoShiftY.toFixed(2)}px`,
      );
      stage.style.setProperty(
        "--hair-photo-scale",
        (
          1.018 +
          current.scroll * 0.014 +
          current.strength * 0.004
        ).toFixed(4),
      );
      const controlPoints = [
        { x: width * 0.98, y: -height * 0.08 },
        { x: width * 1.18, y: height * 0.16 },
        {
          x: width * (0.8 - current.scroll * 0.012),
          y: height * (0.52 + current.scroll * 0.014),
        },
        { x: width * 0.275, y: height * 0.88 },
      ] as const;

      context.lineCap = "round";
      context.lineJoin = "round";

      const getBaseFrame = (progress: number): HairFrame => {
        const center = cubicPoint(progress, controlPoints);
        const tangent = cubicTangent(progress, controlPoints);
        const tangentLength = Math.max(
          Math.hypot(tangent.x, tangent.y),
          1,
        );
        const tangentX = tangent.x / tangentLength;
        const tangentY = tangent.y / tangentLength;
        const normalX = -tangentY;
        const normalY = tangentX;
        const radius =
          height *
          (0.105 + 0.018 * Math.sin(Math.PI * progress)) *
          (1 - 0.92 * smoothstep(0.7, 1, progress));

        return {
          ...center,
          tangentX,
          tangentY,
          normalX,
          normalY,
          radius,
          progress,
        };
      };

      const centerSamples = Array.from({ length: 64 }, (_, index) =>
        getBaseFrame(index / 63),
      );
      let focusFrame = centerSamples[0]!;
      let closestDistanceSquared = Number.POSITIVE_INFINITY;

      centerSamples.forEach((sample) => {
        const deltaX = pointerX - sample.x;
        const deltaY = pointerY - sample.y;
        const distanceSquared = deltaX * deltaX + deltaY * deltaY;
        if (distanceSquared < closestDistanceSquared) {
          closestDistanceSquared = distanceSquared;
          focusFrame = sample;
        }
      });

      const focusDistance = Math.sqrt(closestDistanceSquared);
      const presence =
        1 -
        smoothstep(
          focusFrame.radius * 1.05,
          focusFrame.radius * 1.85,
          focusDistance,
        );
      const signedNormalDistance =
        (pointerX - focusFrame.x) * focusFrame.normalX +
        (pointerY - focusFrame.y) * focusFrame.normalY;
      const maximumBend = 7 + current.strength * 7;
      const bendTarget =
        clamp(
          signedNormalDistance * 0.17,
          -maximumBend,
          maximumBend,
        ) *
        current.strength *
        presence;
      const introGlint = lerp(
        0.2,
        0.62,
        easeOutCubic(reveal),
      );
      const interactionBlend = smoothstep(
        0.02,
        0.24,
        current.strength,
      );
      const glintProgress = lerp(
        introGlint,
        focusFrame.progress,
        interactionBlend,
      );

      const getFrame = (progress: number): HairFrame => {
        const base = getBaseFrame(progress);
        const along = Math.exp(
          -0.5 *
            Math.pow(
              (progress - focusFrame.progress) / 0.095,
              2,
            ),
        );
        const localBend = bendTarget * along;
        const compression =
          1 -
          along *
            presence *
            current.strength *
            0.04;

        return {
          ...base,
          x: base.x + base.normalX * localBend,
          y: base.y + base.normalY * localBend,
          radius: base.radius * compression,
        };
      };

      const createBodyPath = (
        scale = 1,
        verticalShift = 0,
      ) => {
        const path = new Path2D();
        const bodyEnd = 0.968;
        for (let point = 0; point < pointCount; point += 1) {
          const progress =
            (point / (pointCount - 1)) * bodyEnd;
          const frame = getFrame(progress);
          const tipTaper =
            1 - 0.94 * smoothstep(0.88, bodyEnd, progress);
          const bodyRadius = frame.radius * tipTaper;
          const bodyPoint = {
            x: frame.x - frame.normalX * bodyRadius * scale,
            y:
              frame.y -
              frame.normalY * bodyRadius * scale +
              verticalShift,
          };
          if (point === 0) path.moveTo(bodyPoint.x, bodyPoint.y);
          else path.lineTo(bodyPoint.x, bodyPoint.y);
        }

        for (let point = pointCount - 1; point >= 0; point -= 1) {
          const progress =
            (point / (pointCount - 1)) * bodyEnd;
          const frame = getFrame(progress);
          const tipTaper =
            1 - 0.94 * smoothstep(0.88, bodyEnd, progress);
          const bodyRadius = frame.radius * tipTaper;
          path.lineTo(
            frame.x + frame.normalX * bodyRadius * scale,
            frame.y +
              frame.normalY * bodyRadius * scale +
              verticalShift,
          );
        }
        path.closePath();
        return path;
      };

      const bodyPath = createBodyPath(0.82);

      const glintFrame = getFrame(glintProgress);
      const bandHalfWidth = clamp(
        Math.min(width, height) * 0.14,
        44,
        84,
      );
      const glintGradient = context.createLinearGradient(
        glintFrame.x -
          glintFrame.tangentX * bandHalfWidth,
        glintFrame.y -
          glintFrame.tangentY * bandHalfWidth,
        glintFrame.x +
          glintFrame.tangentX * bandHalfWidth,
        glintFrame.y +
          glintFrame.tangentY * bandHalfWidth,
      );
      glintGradient.addColorStop(0, "rgba(229, 223, 207, 0)");
      glintGradient.addColorStop(0.18, "rgba(229, 223, 207, 0.018)");
      glintGradient.addColorStop(
        0.38,
        `rgba(218, 225, 217, ${
          0.09 + current.shine * 0.045
        })`,
      );
      glintGradient.addColorStop(
        0.46,
        `rgba(231, 232, 219, ${
          0.15 + current.shine * 0.075
        })`,
      );
      glintGradient.addColorStop(
        0.5,
        `rgba(245, 239, 220, ${
          0.22 +
          current.strength * 0.06 +
          current.shine * 0.11
        })`,
      );
      glintGradient.addColorStop(
        0.55,
        `rgba(207, 219, 212, ${
          0.14 + current.shine * 0.065
        })`,
      );
      glintGradient.addColorStop(0.63, "rgba(215, 224, 217, 0.065)");
      glintGradient.addColorStop(0.82, "rgba(229, 223, 207, 0.012)");
      glintGradient.addColorStop(1, "rgba(229, 223, 207, 0)");

      context.save();
      context.clip(bodyPath);
      context.globalAlpha =
        entranceAlpha *
        (0.62 + current.strength * 0.2);
      context.fillStyle = glintGradient;
      context.fillRect(0, 0, width, height);
      context.restore();

      context.globalAlpha = 1;
    };

    const isSettled = () =>
      Math.abs(target.x - current.x) < 0.0008 &&
      Math.abs(target.y - current.y) < 0.0008 &&
      Math.abs(target.strength - current.strength) < 0.0015 &&
      Math.abs(target.scroll - current.scroll) < 0.001 &&
      Math.abs(target.shine - current.shine) < 0.0015 &&
      current.intro >= 0.999;

    const wake = () => {
      if (
        frameId ||
        !isVisible ||
        document.hidden ||
        reducedMotionQuery.matches
      ) {
        return;
      }
      frameId = window.requestAnimationFrame(tick);
    };

    const tick = (now: number) => {
      frameId = 0;
      const delta = clamp(
        previousFrameAt ? (now - previousFrameAt) / 16.667 : 1,
        0.5,
        2,
      );
      previousFrameAt = now;
      const easing = 1 - Math.pow(0.78, delta);

      current.x = lerp(current.x, target.x, easing);
      current.y = lerp(current.y, target.y, easing);
      current.strength = lerp(current.strength, target.strength, easing);
      current.scroll = lerp(current.scroll, target.scroll, easing * 0.72);
      current.shine = lerp(current.shine, target.shine, easing);
      target.shine *= Math.pow(0.78, delta);

      if (!hasIntroduced) {
        current.intro = 1;
      } else if (current.intro < 1) {
        const elapsed = clamp((now - introStartedAt) / 820, 0, 1);
        current.intro = easeOutCubic(elapsed);
      }

      draw();
      if (!isSettled()) wake();
      else previousFrameAt = 0;
    };

    const calculateScrollTarget = () => {
      const bounds = stage.getBoundingClientRect();
      const departure = clamp(
        -bounds.top / Math.max(bounds.height * 0.82, 1),
        0,
        1,
      );
      return smoothstep(0.64, 1, departure);
    };

    const resizeCanvas = () => {
      const bounds = stage.getBoundingClientRect();
      width = Math.max(1, Math.round(bounds.width));
      height = Math.max(1, Math.round(bounds.height));
      const maximumRatio = width < 560 ? 1.4 : 1.75;
      const pixelRatio = Math.min(
        window.devicePixelRatio || 1,
        maximumRatio,
      );
      const bitmapWidth = Math.round(width * pixelRatio);
      const bitmapHeight = Math.round(height * pixelRatio);

      if (
        canvas.width !== bitmapWidth ||
        canvas.height !== bitmapHeight
      ) {
        canvas.width = bitmapWidth;
        canvas.height = bitmapHeight;
      }

      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      if (isVisible) draw();
    };

    const updatePointer = (event: PointerEvent, force: number) => {
      if (reducedMotionQuery.matches) return;
      const bounds = stage.getBoundingClientRect();
      const nextX = clamp((event.clientX - bounds.left) / bounds.width, 0, 1);
      const nextY = clamp((event.clientY - bounds.top) / bounds.height, 0, 1);
      const now = performance.now();
      const elapsed = Math.max(now - previousPointerAt, 16);
      const speed = hasPointerSample
        ? Math.hypot(
            event.clientX - previousPointerX,
            event.clientY - previousPointerY,
          ) / elapsed
        : 0;

      target.x = nextX;
      target.y = nextY;
      target.strength = force;
      target.shine = clamp(speed / 1.05, 0, 0.85);
      previousPointerAt = now;
      previousPointerX = event.clientX;
      previousPointerY = event.clientY;
      hasPointerSample = true;
      stage.dataset.engaged = "true";
      wake();
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") {
        if (event.pointerId === activeTouchPointer) {
          updatePointer(event, 0.92);
        }
        return;
      }
      updatePointer(event, event.buttons ? 1 : 0.62);
    };

    const onPointerDown = (event: PointerEvent) => {
      window.clearTimeout(touchReleaseTimer);
      if (event.pointerType === "touch") {
        activeTouchPointer = event.pointerId;
      }
      updatePointer(event, event.pointerType === "mouse" ? 1 : 0.86);
      target.shine = Math.max(
        target.shine,
        event.pointerType === "mouse" ? 0.24 : 0.38,
      );
      wake();
    };

    const releasePointer = (event: PointerEvent) => {
      if (event.pointerId === activeTouchPointer) {
        activeTouchPointer = -1;
      }
      target.shine = 0;
      if (event.pointerType === "mouse") {
        target.strength = 0.16;
      } else {
        window.clearTimeout(touchReleaseTimer);
        touchReleaseTimer = window.setTimeout(() => {
          target.strength = 0;
          wake();
        }, 280);
      }
      wake();
    };

    const leavePointer = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      target.strength = 0;
      target.shine = 0;
      hasPointerSample = false;
      wake();
    };

    const onScroll = () => {
      if (
        !isVisible ||
        scrollFrameId ||
        reducedMotionQuery.matches
      ) {
        return;
      }

      scrollFrameId = window.requestAnimationFrame(() => {
        scrollFrameId = 0;
        target.scroll = calculateScrollTarget();
        wake();
      });
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        window.cancelAnimationFrame(frameId);
        frameId = 0;
        previousFrameAt = 0;
      } else if (isVisible) {
        draw();
        wake();
      }
    };

    const onMotionPreferenceChange = () => {
      const reduced = reducedMotionQuery.matches;
      stage.dataset.reducedMotion = reduced ? "true" : "false";
      window.cancelAnimationFrame(frameId);
      frameId = 0;
      previousFrameAt = 0;

      if (reduced) {
        current.x = target.x = 0.54;
        current.y = target.y = 0.48;
        current.strength = target.strength = 0;
        current.scroll = target.scroll = 0;
        current.shine = target.shine = 0;
        current.intro = 1;
        stage.dataset.canvasReady = "false";
      } else {
        current.intro = 1;
        target.scroll = calculateScrollTarget();
        stage.dataset.canvasReady = "true";
        draw();
      }
    };

    const resizeObserver = new ResizeObserver(resizeCanvas);
    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        isVisible = Boolean(entry?.isIntersecting);
        if (!isVisible) {
          window.cancelAnimationFrame(frameId);
          frameId = 0;
          previousFrameAt = 0;
          return;
        }

        target.scroll = reducedMotionQuery.matches
          ? 0
          : calculateScrollTarget();

        if (!hasIntroduced && !reducedMotionQuery.matches) {
          hasIntroduced = true;
          introStartedAt = performance.now();
          current.intro = 0;
          stage.dataset.canvasReady = "true";
        }

        draw();
        wake();
      },
      { threshold: [0, 0.05, 0.25] },
    );

    stage.dataset.reducedMotion = reducedMotionQuery.matches
      ? "true"
      : "false";
    resizeObserver.observe(stage);
    intersectionObserver.observe(stage);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointerup", releasePointer);
    canvas.addEventListener("pointercancel", releasePointer);
    canvas.addEventListener("pointerleave", leavePointer);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", resizeCanvas, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);
    reducedMotionQuery.addEventListener("change", onMotionPreferenceChange);
    resizeCanvas();

    return () => {
      window.cancelAnimationFrame(frameId);
      window.cancelAnimationFrame(scrollFrameId);
      window.clearTimeout(touchReleaseTimer);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointerup", releasePointer);
      canvas.removeEventListener("pointercancel", releasePointer);
      canvas.removeEventListener("pointerleave", leavePointer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", resizeCanvas);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      reducedMotionQuery.removeEventListener(
        "change",
        onMotionPreferenceChange,
      );
    };
  }, []);

  return (
    <div
      ref={stageRef}
      className="beauty-flow-stage"
      aria-hidden="true"
    >
      <Image
        fill
        priority
        src="/images/experience/healthy-hair-hero-v2.webp"
        alt=""
        className="beauty-hair-photo"
        sizes="(max-width: 1023px) 100vw, 55vw"
        draggable={false}
      />
      <div className="beauty-hair-photo-grade" />
      <canvas ref={canvasRef} className="beauty-flow-canvas" />
      <div className="beauty-flow-cue">
        <i />
        <span>حرکت دهید؛ درخشش مو را دنبال کنید</span>
      </div>
      <div className="beauty-flow-signature">
        <span>Routinob</span>
        <i />
      </div>
    </div>
  );
}
