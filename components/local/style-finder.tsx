"use client";

import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Share2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { type FormEvent, type Ref, useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";
import { getStyleResult, readStyleAnswers, styleFinderPath, styleQuestions, styleResultPath, type StyleAnswers, type StyleMatches } from "@/lib/style-finder";

const focusClass = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-gold-ink";
const buttonClass = `inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors motion-reduce:transition-none ${focusClass}`;
const primaryClass = `${buttonClass} bg-[#4d3729] text-white hover:bg-[#684b38]`;
const secondaryClass = `${buttonClass} border border-[#e0d3c4] text-[#503a2b] hover:bg-[#f3ece2]`;
const headingClass = "scroll-mt-[calc(var(--site-header-height)+1rem)] font-heading font-light tracking-tight outline-none";

function Swatches({ colours }: { colours: readonly string[] }) {
  return (
    <span aria-hidden="true" className="inline-flex shrink-0 -space-x-1">
      {colours.map((colour) => (
        <span key={colour} className="size-5 rounded-full border border-white shadow-[0_0_0_1px_#624c3214]" style={{ backgroundColor: colour }} />
      ))}
    </span>
  );
}

type StyleResultProps = {
  answers: StyleAnswers;
  look: ReturnType<typeof getStyleResult>;
  headingRef: Ref<HTMLHeadingElement>;
  onRestart: () => void;
};

function StyleResult({ answers, look, headingRef, onRestart }: StyleResultProps) {
  const [feedback, setFeedback] = useState("");
  const [manualLink, setManualLink] = useState("");
  const palette = styleQuestions[1].options.find(({ id }) => id === answers.palette)!;

  async function shareLook() {
    const url = new URL(styleResultPath(answers), window.location.origin).href;
    setFeedback("");
    setManualLink("");

    if (navigator.share) {
      try {
        await navigator.share({ title: `${look.name} — HS by Saman`, text: `My hijab style match is ${look.name}. Find yours at HS by Saman.`, url });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setFeedback("Link copied. Share it with a friend.");
    } catch {
      setManualLink(url);
      setFeedback("Copy the link below to share your look.");
    }
  }

  return (
    <div className="flex flex-col justify-center">
      <p className="text-xs font-semibold tracking-[0.16em] text-brand-gold-ink uppercase">{look.href ? "Your style match" : "No exact match in stock"}</p>
      <h2 ref={headingRef} tabIndex={-1} className={`${headingClass} mt-2 text-4xl leading-tight lg:text-5xl`}>{look.name}</h2>
      <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 border-y border-[#ece2d7] py-3.5">
        <Swatches colours={palette.swatches} />
        <p className="text-sm text-[#6a5b50]"><span className="font-semibold text-[#4d3729]">{palette.label}</span> · {palette.detail}</p>
      </div>
      <h3 className="mt-5 font-semibold text-[#4d3729]">How to wear it</h3>
      <p className="mt-1 max-w-[47ch] leading-relaxed text-[#6a5b50]">{look.tip}</p>
      <div className="mt-6 flex flex-wrap gap-2.5">
        {look.href && <Link prefetch={false} href={look.href} className={primaryClass}>
          View this hijab<ArrowUpRight aria-hidden="true" className="size-4" />
        </Link>}
        <Link prefetch={false} href={look.collection.href} className={secondaryClass}>
          {look.collection.label}<ArrowUpRight aria-hidden="true" className="size-4" />
        </Link>
        <button type="button" onClick={shareLook} className={secondaryClass}>
          Share look<Share2 aria-hidden="true" className="size-4" />
        </button>
      </div>
      <div role="status" className="mt-2 text-sm text-[#6a5b50] empty:mt-0">{feedback}</div>
      {manualLink && (
        <input aria-label="Shareable result link" readOnly value={manualLink} onFocus={(event) => event.currentTarget.select()} className={`mt-2 w-full rounded-md border border-[#e0d3c4] px-3 py-2 text-base ${focusClass}`} />
      )}
      <button type="button" onClick={onRestart} className={`mt-3 min-h-11 self-start rounded-sm text-sm font-semibold text-brand-gold-ink underline underline-offset-4 ${focusClass}`}>
        Try another look
      </button>
    </div>
  );
}

export function StyleFinder({ initialAnswers, matches }: { initialAnswers: StyleAnswers | null; matches: StyleMatches }) {
  const questionCount = styleQuestions.length;
  const [step, setStep] = useState(initialAnswers ? questionCount : 0);
  const [answers, setAnswers] = useState<Partial<StyleAnswers>>(initialAnswers ?? {});
  const headingRef = useRef<HTMLHeadingElement>(null);
  const focusHeading = useRef(false);
  const question = styleQuestions[step];
  const resultAnswers = question ? null : readStyleAnswers(answers);
  const look = resultAnswers ? getStyleResult(resultAnswers, matches) : null;

  useEffect(() => {
    if (!focusHeading.current) return;
    headingRef.current?.focus();
    focusHeading.current = false;
  }, [step]);

  function goToStep(nextStep: number) {
    focusHeading.current = true;
    setStep(nextStep);
  }

  function advance(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!answers[question.id]) return;

    if (step + 1 === questionCount) {
      const completedAnswers = readStyleAnswers(answers);
      if (!completedAnswers) return;
      window.history.replaceState(null, "", styleResultPath(completedAnswers));
    }

    goToStep(step + 1);
  }

  function restart() {
    window.history.replaceState(null, "", styleFinderPath);
    setAnswers({});
    goToStep(0);
  }

  return (
    <div className="grid overflow-hidden rounded-2xl border border-[#e7dbcd] bg-[#fffdf9] shadow-[0_18px_55px_-36px_#66442670] md:min-h-[32rem] md:grid-cols-[minmax(0,0.86fr)_minmax(0,1.14fr)]">
      <div className={cn("relative bg-[#e7d7c7] md:min-h-full", look ? "aspect-[5/4] sm:aspect-[2/1] md:aspect-auto" : "h-[clamp(9rem,38vw,15rem)] md:h-auto")}>
        <Image
          src={look?.image ?? "/images/shop-the-look-cocoa-modal.png"}
          alt={look?.imageAlt ?? "Woman styling a cocoa hijab with a cream blouse"}
          fill
          sizes="(min-width: 1152px) 480px, (min-width: 768px) 41vw, 94vw"
          className={look ? "object-contain" : "object-cover object-[67%_31%]"}
        />
      </div>

      <div className="flex min-w-0 flex-col justify-center p-5 sm:p-8 lg:p-10">
        {question ? (
          <form onSubmit={advance}>
            <p className="text-xs font-semibold tracking-[0.15em] text-brand-gold-ink uppercase">Question {step + 1} of {questionCount}</p>
            <div aria-hidden="true" className="mt-2.5 grid grid-cols-3 gap-1.5">
              {styleQuestions.map(({ id }, index) => (
                <span key={id} className={cn("h-1 rounded-full", index <= step ? "bg-[#9b7855]" : "bg-[#ede4d9]")} />
              ))}
            </div>
            <h2 ref={headingRef} tabIndex={-1} className={`${headingClass} mt-5 text-[clamp(1.8rem,4vw,2.55rem)] leading-tight`}>
              {question.title}
            </h2>
            <fieldset key={question.id} className="mt-4 grid gap-2.5">
              <legend className="sr-only">{question.title}</legend>
              {question.options.map((option) => (
                <label key={option.id} className="block cursor-pointer">
                  <input
                    type="radio"
                    name={question.id}
                    value={option.id}
                    checked={answers[question.id] === option.id}
                    onChange={() => setAnswers((previous) => ({ ...previous, [question.id]: option.id }))}
                    className="peer sr-only"
                    required
                  />
                  <span className="flex min-h-[4rem] items-center gap-2.5 rounded-lg border border-[#e6dcd0] bg-white px-3 py-2.5 hover:border-[#bda185] peer-checked:border-[#9b7855] peer-checked:bg-[#f6eee4] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-gold-ink sm:px-4">
                    <span aria-hidden="true" className={cn("flex size-[1.125rem] shrink-0 items-center justify-center rounded-full border", answers[question.id] === option.id ? "border-[#79593d] bg-[#79593d] text-white" : "border-[#b7a391]")}>
                      {answers[question.id] === option.id ? <Check className="size-3" strokeWidth={2.4} /> : null}
                    </span>
                    <span className="flex-1">
                      <span className="block text-sm font-semibold sm:text-base">{option.label}</span>
                      <span className="block text-sm leading-snug text-[#6a5b50]">{option.detail}</span>
                    </span>
                    {"swatches" in option ? <span className="hidden min-[390px]:inline-flex"><Swatches colours={option.swatches} /></span> : null}
                  </span>
                </label>
              ))}
            </fieldset>
            <div className="mt-5 flex justify-between gap-2">
              {step > 0 ? (
                <button type="button" onClick={() => goToStep(step - 1)} className={secondaryClass}>
                  <ArrowLeft aria-hidden="true" className="size-4" />Back
                </button>
              ) : null}
              <button type="submit" disabled={!answers[question.id]} className={`${primaryClass} ml-auto disabled:cursor-not-allowed disabled:bg-[#e9e0d5] disabled:text-[#706257]`}>
                {step + 1 === questionCount ? "See my match" : "Continue"}<ArrowRight aria-hidden="true" className="size-4" />
              </button>
            </div>
          </form>
        ) : resultAnswers && look ? <StyleResult answers={resultAnswers} look={look} headingRef={headingRef} onRestart={restart} /> : null}
      </div>
    </div>
  );
}
