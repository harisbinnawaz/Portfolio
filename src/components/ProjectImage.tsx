"use client";
import Image from "next/image";
import { useRef } from "react";
export function ProjectImage({ src, alt }: { src: string; alt: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        className="w-full cursor-zoom-in"
        onClick={() => dialog.current?.showModal()}
        aria-label={"Enlarge " + alt}
      >
        <Image
          unoptimized
          src={src}
          alt={alt}
          width={1200}
          height={800}
          className="max-h-[65vh] w-full object-contain"
        />
      </button>
      <dialog
        ref={dialog}
        aria-label={alt}
        className="fixed inset-0 m-auto h-dvh max-h-none w-screen max-w-none bg-black/95 text-white"
        onClick={() => dialog.current?.close()}
      >
        <button
          className="absolute top-2 right-4 bg-black p-4"
          onClick={() => dialog.current?.close()}
        >
          Close ×
        </button>
        <Image
          unoptimized
          src={src}
          alt={alt}
          width={1920}
          height={1080}
          className="h-full w-full object-contain"
        />
      </dialog>
    </>
  );
}
