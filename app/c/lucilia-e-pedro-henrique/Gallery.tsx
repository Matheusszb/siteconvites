"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, X, ZoomIn } from "lucide-react";
import { asset, photos } from "./details";
import s from "./wedding.module.css";
export default function Gallery() {
  const [index, setIndex] = useState(0),
    [opened, setOpened] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null),
    touch = useRef<number | null>(null);
  const move = (n: number) =>
    setIndex((i) => (i + n + photos.length) % photos.length);
  useEffect(() => {
    if (opened) dialog.current?.showModal();
    else dialog.current?.close();
  }, [opened]);
  useEffect(() => {
    if (!opened) return;
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = old;
    };
  }, [opened]);
  return (
    <>
      <div className={s.gallery} aria-label="Nossas fotografias">
        {photos.map((p, i) => (
          <button
            key={p.src}
            type="button"
            className={s.thumbnail}
            onClick={() => {
              setIndex(i);
              setOpened(true);
            }}
            aria-label={`Ampliar fotografia ${i + 1} de ${photos.length}`}
          >
            <Image
              src={asset(p.src)}
              alt={p.alt}
              width={p.width}
              height={p.height}
              sizes="(max-width:600px) 42vw, 210px"
            />
            <ZoomIn size={19} />
          </button>
        ))}
      </div>
      <p className={s.galleryNote}>
        Memórias que nos trouxeram até aqui.{" "}
        <span>Toque nas fotos para ampliar.</span>
      </p>
      <dialog
        ref={dialog}
        className={s.lightbox}
        aria-label="Galeria de fotografias"
        onClose={() => setOpened(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setOpened(false);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") move(1);
          if (e.key === "ArrowLeft") move(-1);
        }}
      >
        <button
          type="button"
          className={s.closeGallery}
          aria-label="Fechar galeria"
          onClick={() => setOpened(false)}
        >
          <X />
        </button>
        {opened && (
          <div
            className={s.lightboxImage}
            onTouchStart={(e) => {
              touch.current = e.changedTouches[0].clientX;
            }}
            onTouchEnd={(e) => {
              if (touch.current !== null) {
                const d = e.changedTouches[0].clientX - touch.current;
                if (Math.abs(d) > 50) move(d > 0 ? -1 : 1);
              }
              touch.current = null;
            }}
          >
            <Image
              key={index}
              src={asset(photos[index].src)}
              alt={photos[index].alt}
              width={photos[index].width}
              height={photos[index].height}
              loading="eager"
              unoptimized
            />
          </div>
        )}
        <div className={s.galleryControls}>
          <button
            type="button"
            aria-label="Fotografia anterior"
            onClick={() => move(-1)}
          >
            <ArrowLeft />
          </button>
          <p aria-live="polite">
            {index + 1} / {photos.length}
          </p>
          <button
            type="button"
            aria-label="Próxima fotografia"
            onClick={() => move(1)}
          >
            <ArrowRight />
          </button>
        </div>
      </dialog>
    </>
  );
}
