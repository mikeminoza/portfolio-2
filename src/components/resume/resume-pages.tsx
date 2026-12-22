"use client";

import { useEffect, useRef, useState } from "react";
import type { PDFDocumentLoadingTask, PDFDocumentProxy, RenderTask } from "pdfjs-dist";

/** Sharp at the sheet's full width on a high-density screen. */
const RENDER_WIDTH = 1640;

const SHEET = "overflow-hidden rounded-lg bg-white shadow-[0_1px_3px_rgb(12_10_20/0.2)]";

/*
 * PDF.js draws the pages because phones can't show a PDF inside a page. It is
 * large, so it loads on first use. The legacy build is the one that supports
 * older browsers.
 */
async function openPdf(url: string): Promise<PDFDocumentLoadingTask> {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/legacy/build/pdf.worker.min.mjs",
    import.meta.url,
  ).toString();
  return pdfjs.getDocument({ url });
}

/** Every page of the résumé, one under the other. */
export function ResumePages({ url }: { url: string }) {
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let left = false;
    let task: PDFDocumentLoadingTask | undefined;

    const load = async () => {
      try {
        task = await openPdf(url);
        if (left) return void task.destroy();
        const opened = await task.promise;
        if (!left) setPdf(opened);
      } catch {
        if (!left) setFailed(true);
      }
    };
    void load();

    return () => {
      left = true;
      void task?.destroy();
    };
  }, [url]);

  if (failed) {
    return (
      <p role="alert" className="py-16 text-center text-lg">
        The résumé didn’t load here.{" "}
        <a href={url} target="_blank" rel="noreferrer" className="text-link">
          Open the PDF
        </a>
      </p>
    );
  }

  if (!pdf) {
    return (
      <p role="status" className={`${SHEET} grid aspect-[1/1.414] place-items-center text-[#5c5866]`}>
        Loading…
      </p>
    );
  }

  return (
    <div className="grid gap-4">
      {Array.from({ length: pdf.numPages }, (_, index) => (
        <Page key={index} pdf={pdf} number={index + 1} onError={() => setFailed(true)} />
      ))}
    </div>
  );
}

function Page({
  pdf,
  number,
  onError,
}: {
  pdf: PDFDocumentProxy;
  number: number;
  onError: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const errorRef = useRef(onError);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    errorRef.current = onError;
  }, [onError]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let left = false;
    let render: RenderTask | undefined;

    const draw = async () => {
      try {
        const page = await pdf.getPage(number);
        if (left) return;
        const viewport = page.getViewport({
          scale: RENDER_WIDTH / page.getViewport({ scale: 1 }).width,
        });
        canvas.width = Math.round(viewport.width);
        canvas.height = Math.round(viewport.height);
        render = page.render({ canvas, viewport });
        await render.promise;
        if (!left) setDrawn(true);
      } catch {
        if (!left) errorRef.current();
      }
    };
    void draw();

    return () => {
      left = true;
      render?.cancel();
    };
  }, [pdf, number]);

  return (
    <div className={SHEET}>
      {/* A4 until the page says otherwise, so nothing jumps when it arrives. */}
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`Résumé, page ${number} of ${pdf.numPages}`}
        width={RENDER_WIDTH}
        height={Math.round(RENDER_WIDTH * Math.SQRT2)}
        className={`block h-auto w-full transition-opacity duration-300 ${drawn ? "" : "opacity-0"}`}
      />
    </div>
  );
}
