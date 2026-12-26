"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { assetUrl, type Asset } from "@/lib/projects";

export function MediaGallery({
  items,
  title,
}: {
  items: Asset[];
  title: string;
}) {
  const [index, setIndex] = useState(0);
  const modal = useRef<HTMLDialogElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const active = items[index];
  if (!active) return null;
  function move(delta: number) {
    setIndex((i) => (i + delta + items.length) % items.length);
  }
  const navigation = {
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        move(e.key === "ArrowRight" ? 1 : -1);
      }
    },
    onTouchStart: (e: React.TouchEvent) => {
      const t = e.touches[0];
      touch.current =
        e.touches.length === 1 && t ? { x: t.clientX, y: t.clientY } : null;
    },
    onTouchEnd: (e: React.TouchEvent) => {
      const t = e.changedTouches[0],
        start = touch.current;
      touch.current = null;
      if (!start || !t) return;
      const dx = t.clientX - start.x;
      if (
        Math.abs(dx) > 48 &&
        Math.abs(dx) > 1.5 * Math.abs(t.clientY - start.y)
      )
        move(dx < 0 ? 1 : -1);
    },
    onTouchCancel: () => {
      touch.current = null;
    },
  };
  const control =
    "grid size-12 shrink-0 place-items-center border border-luxury-gold/40 text-luxury-gold hover:bg-luxury-gold/10";
  function controls() {
    return (
      <div className="flex items-center justify-between gap-4 py-3">
        {items.length > 1 && (
          <button
            className={control}
            aria-label="Previous image"
            onClick={() => move(-1)}
          >
            <ChevronLeft />
          </button>
        )}
        <span className="text-sm tabular-nums text-luxury-gold">
          {index + 1} / {items.length}
        </span>
        {items.length > 1 && (
          <button
            className={control}
            aria-label="Next image"
            onClick={() => move(1)}
          >
            <ChevronRight />
          </button>
        )}
      </div>
    );
  }
  const caption = (
    <p
      aria-live="polite"
      aria-atomic="true"
      className="text-base leading-6 text-luxury-ivory"
    >
      {active.caption || active.alt || title}
    </p>
  );
  const photo = (
    <Image
      unoptimized
      src={assetUrl(active)}
      alt={active.alt || active.caption || title}
      width={1920}
      height={1080}
      className="h-full w-full object-contain"
    />
  );
  return (
    <section aria-label={title + " gallery"} className="my-10">
      <div {...navigation}>
        <button
          aria-label="View full screen"
          onClick={() => modal.current?.showModal()}
          className="relative block w-full [&_img]:h-auto [&_img]:max-h-[min(62svh,38rem)] cursor-zoom-in touch-pan-y touch-pinch-zoom bg-black"
        >
          {photo}
          <Expand
            aria-hidden
            className="absolute right-3 top-3 size-10 bg-black/80 p-2 text-luxury-gold"
          />
        </button>
        {controls()}
        {caption}
        <div className="mt-5 flex flex-wrap gap-1.5 sm:gap-2">
          {items.map((item, i) => (
            <button
              key={item.path}
              aria-label={"Show image " + (i + 1)}
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
              className="size-12 sm:size-16 border border-charcoal-600 bg-black p-1 aria-pressed:border-luxury-gold"
            >
              <Image
                unoptimized
                src={assetUrl(item)}
                alt=""
                width={64}
                height={64}
                className="size-full object-contain"
              />
            </button>
          ))}
        </div>
      </div>
      <dialog
        ref={modal}
        aria-label={title + " full screen"}
        className="fixed inset-0 m-auto h-dvh max-h-none w-screen max-w-none bg-black p-3 text-white backdrop:bg-black"
      >
        <div
          className="mx-auto flex h-full max-w-screen-2xl flex-col"
          {...navigation}
        >
          <button
            className={control + " self-end"}
            aria-label="Close full screen"
            onClick={() => modal.current?.close()}
          >
            <X />
          </button>
          <div className="min-h-0 flex-1 touch-pan-y touch-pinch-zoom">
            {photo}
          </div>
          {controls()}
          <div className="max-h-[22dvh] overflow-auto pb-[env(safe-area-inset-bottom)] text-center">
            {caption}
          </div>
        </div>
      </dialog>
    </section>
  );
}
