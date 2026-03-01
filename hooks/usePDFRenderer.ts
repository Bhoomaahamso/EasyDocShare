import { useRef, useEffect, useState } from "react";

let pdfjsLib: { getDocument: ({}) => any };
// @ts-ignore
import("pdfjs-dist/webpack.mjs").then((val) => (pdfjsLib = val));

export function arrayBufferToFile(
  arrayBuffer: Uint8Array,
  fileName: string,
  mimeType: string
) {
  const blob = new Blob([arrayBuffer], { type: mimeType });
  return new File([blob], fileName, { type: mimeType });
}

export function getArrayBuffer(val: File): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target?.result as ArrayBuffer);
    reader.onerror = () => reject("Error reading file");
    reader.readAsArrayBuffer(val);
  });
}

export function usePDFRenderer(initialFile: File) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const pdf = useRef<({ numPages: number; getPage: Function }) | null>(null);
  const lastRenderRef = useRef<{
    pageNumber: number | null;
    viewport?: { width: number; height: number };
  }>({ pageNumber: null });

  const [pdfd, setPdfd] = useState(initialFile);
  const [currentPage, setCurrentPage] = useState(1);

  const renderPage = async () => {
    if (!pdf.current) return;
    const page = await pdf.current.getPage(currentPage);
    const viewport = page.getViewport({ scale: 1 });

    if (
      lastRenderRef.current.pageNumber === currentPage &&
      lastRenderRef.current.viewport &&
      lastRenderRef.current.viewport.width === viewport.width &&
      lastRenderRef.current.viewport.height === viewport.height
    ) {
      return;
    }

    lastRenderRef.current = {
      pageNumber: currentPage,
      viewport: { width: viewport.width, height: viewport.height },
    };

    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    canvas.height = viewport.height;
    canvas.width = viewport.width;

    await page.render({ canvasContext: context, viewport }).promise;
  };

  const loadPDF = async (pdfSource: File) => {
    if (!pdfjsLib) return;
    const data = await getArrayBuffer(pdfSource);
    // @ts-ignore
    pdf.current = await pdfjsLib.getDocument({ data }).promise;
    renderPage();
  };

  useEffect(() => {
    renderPage();
  }, [currentPage]);

  useEffect(() => {
    if (pdfjsLib) loadPDF(pdfd);
  }, [pdfjsLib]);

  const nextPage = () => {
    if (pdf.current?.numPages && currentPage < pdf.current.numPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const prevPage = () => {
    if (pdf.current && currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  return {
    canvasRef,
    containerRef,
    currentPage,
    pdfd,
    setPdfd,
    loadPDF,
    nextPage,
    prevPage,
  };
}
