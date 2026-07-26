"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeftIcon, SparklesIcon } from "./icons";

const storySteps = [
  {
    eyebrow: "شناخت",
    title: "از بافت واقعی مو شروع می‌کنیم",
    description:
      "موج، درخشش، خشکی و حالت طبیعی مو فقط یک تصویر زیبا نیستند؛ هرکدام بخشی از شناخت نیاز واقعی شما هستند.",
    image: "/images/experience/hair-texture.webp",
    position: "center",
  },
  {
    eyebrow: "انتخاب",
    title: "محصولات باید کنار هم معنا پیدا کنند",
    description:
      "شامپو، نرم‌کننده، ماسک و سرم زمانی یک روتین می‌شوند که نقش هر محصول روشن و با بقیه مراحل سازگار باشد.",
    image: "/images/experience/hair-ritual.webp",
    position: "center",
  },
  {
    eyebrow: "نتیجه",
    title: "زیبایی طبیعی، نه یک وعده غیرواقعی",
    description:
      "هدف روتینوب نمایش یک استاندارد دست‌نیافتنی نیست؛ انتخابی است که با ویژگی‌ها، ترجیح‌ها و بودجه خود شما هماهنگ باشد.",
    image: "/images/experience/hair-result.webp",
    position: "center",
  },
] as const;

export function BeautyVisualStory() {
  const [activeStep, setActiveStep] = useState(0);
  const stepRefs = useRef<Array<HTMLLIElement | null>>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntry = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (first, second) =>
              Math.abs(first.boundingClientRect.top - window.innerHeight * 0.45) -
              Math.abs(second.boundingClientRect.top - window.innerHeight * 0.45),
          )[0];

        if (!visibleEntry) return;

        const index = Number(
          (visibleEntry.target as HTMLElement).dataset.storyIndex,
        );
        if (Number.isInteger(index)) setActiveStep(index);
      },
      { rootMargin: "-38% 0px -44% 0px", threshold: 0 },
    );

    const steps = stepRefs.current;
    steps.forEach((step) => {
      if (step) observer.observe(step);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <section
      aria-labelledby="beauty-story-title"
      className="beauty-story-section"
    >
      <div className="store-container px-4 sm:px-6 lg:px-8">
        <div className="beauty-story-intro">
          <div>
            <h2
              id="beauty-story-title"
              className="inline-flex items-center gap-2 text-xs font-black text-[var(--brand-300)]"
            >
              <SparklesIcon className="size-4" />
              داستان تصویری انتخاب آگاهانه
            </h2>
          </div>
          <div className="max-w-xl">
            <p className="text-sm leading-8 text-white/65 sm:text-base">
              این روایت کوتاه نشان می‌دهد روتینوب چطور از شناخت مو به یک روتین
              قابل توضیح می‌رسد؛ آرام، کنترل‌شده و بدون وعده‌های اغراق‌آمیز.
            </p>
            <Link
              href="/hair-assessment"
              className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 text-xs font-black text-[var(--brand-950)] transition hover:bg-[var(--brand-100)]"
            >
              شناخت موی من
              <ArrowLeftIcon className="size-4" />
            </Link>
          </div>
        </div>

        <div className="beauty-story-grid">
          <div
            id="beauty-story-visual"
            className="beauty-story-visual"
            aria-hidden="true"
          >
            {storySteps.map((step, index) => (
              <div
                key={step.image}
                className="beauty-story-image-layer"
                data-active={activeStep === index}
              >
                <Image
                  fill
                  src={step.image}
                  alt=""
                  className="object-cover"
                  style={{ objectPosition: step.position }}
                  sizes="(max-width: 768px) 100vw, 48vw"
                />
              </div>
            ))}
            <div key={activeStep} className="beauty-story-light" />
            <div className="beauty-story-shade" />
            <div className="beauty-story-counter">
              <span>{String(activeStep + 1).padStart(2, "0")}</span>
              <span className="h-px w-9 bg-white/35" />
              <span>{String(storySteps.length).padStart(2, "0")}</span>
            </div>
          </div>

          <ol className="beauty-story-steps">
            {storySteps.map((step, index) => (
              <li
                key={step.title}
                ref={(node) => {
                  stepRefs.current[index] = node;
                }}
                data-story-index={index}
                className="beauty-story-step"
              >
                <article
                  data-active={activeStep === index}
                  onMouseEnter={() => setActiveStep(index)}
                  className="beauty-story-step-button"
                >
                  <span className="text-[0.65rem] font-black tracking-[0.12em] text-[var(--brand-300)]">
                    {String(index + 1).padStart(2, "0")} / {step.eyebrow}
                  </span>
                  <strong className="mt-4 block text-2xl font-extrabold leading-[1.6] text-white sm:text-3xl">
                    {step.title}
                  </strong>
                  <span className="mt-3 block text-sm leading-8 text-white/60">
                    {step.description}
                  </span>
                </article>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
