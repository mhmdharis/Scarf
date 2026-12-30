import Image from "next/image";
import { Download } from "lucide-react";

const photos = [
  {
    file: "measure-hijab-flat",
    width: 960,
    height: 640,
    alt: "Measuring tape running from corner to corner along the long hem of a flat pink scarf.",
    title: "Measure both edges",
    tip: "Lay the scarf flat without stretching it. Start at zero and measure along the long edge, then the short edge. Record any fringe separately.",
  },
  {
    file: "measure-front-fold",
    width: 840,
    height: 560,
    alt: "Tape crossing the folded band at a right angle, starting at the crease.",
    title: "Measure the front fold",
    tip: "Fold one long edge over as you would at your hairline. Measure straight from the crease to the folded hem. Subtract this depth from the original width.",
  },
];

export function HijabFittingGuide() {
  return <>
    <div className="mt-5 grid gap-5 sm:grid-cols-2">
      {photos.map(({ file, width, height, alt, title, tip }, index) => (
        <figure key={file}>
          <Image
            src={`/images/guides/${file}.webp`} alt={alt} width={width} height={height}
            unoptimized className="w-full rounded-xl"
          />
          <figcaption className="mt-3 text-[0.9375rem] leading-6 text-[#686057]">
            <strong className="mb-1 block font-heading text-base font-medium text-[#302a23]">
              <span className="mr-2 text-brand-gold-ink">0{index + 1}</span>{title}
            </strong>
            {tip}
          </figcaption>
        </figure>
      ))}
    </div>
    <small className="mt-3 block text-[#686057]">AI illustrations show tape placement. Use your own tape for measurements.</small>

    <h3 className="mt-7 font-heading text-lg">Three folds on a 72 × 34 inch hijab</h3>
    <p>Each example starts with the scarf flat. The length stays at 72 inches. Here’s how much of the 34-inch width remains after one fold.</p>
    <dl className="mt-4 grid grid-cols-3 divide-x divide-brand-gold-line rounded-xl border border-brand-gold-line bg-white py-4 text-center">
      {[2, 4, 6].map(depth => (
        <div key={depth} className="px-1">
          <dt className="text-sm text-[#686057]">{depth}-inch fold</dt>
          <dd className="mt-1 font-heading text-lg text-brand-gold-ink sm:text-xl">{34 - depth} in left</dd>
        </div>
      ))}
    </dl>
    <p>Try each fold with the same wrap and pin position. Check where the back hem falls and whether your shoulders stay covered when you turn your head.</p>
    <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-brand-gold-soft p-5">
      <div>
        <h3 className="font-heading text-lg">Hijab fitting worksheet</h3>
        <span className="text-sm text-[#625745]">One A4 page with a 6-inch ruler. Print at 100% scale.</span>
      </div>
      <a href="/guides/hijab-fitting-worksheet.pdf" download
        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-brand-gold-ink px-5 font-heading text-sm text-white hover:bg-[#5a471f] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-gold-ink">
        <Download aria-hidden="true" className="size-4" />Download worksheet (PDF)
      </a>
    </div>
  </>;
}
