"use client";
import React, { useState } from "react";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import type { AnnotationWithFontSize } from "@/lib/types";
import {
  usePDFRenderer,
  getArrayBuffer,
  arrayBufferToFile,
} from "@/hooks/usePDFRenderer";
import { useAnnotationDrag } from "@/hooks/useAnnotationDrag";
import { PDFToolbar } from "./pdf/PDFToolbar";
import { AnnotationLayer } from "./pdf/AnnotationLayer";

export default function PDFEditor({
  url,
  annotations,
  setAnnotations,
  setDateCollector,
  pdfLoading,
  setPdfLoading,
  pdfIndex,
  onSave,
  mode = "fill",
}: {
  url: File;
  annotations: AnnotationWithFontSize[];
  setAnnotations: Function;
  setDateCollector: Function;
  pdfLoading: boolean;
  setPdfLoading: Function;
  pdfIndex: number;
  onSave: Function;
  mode: "create" | "fill";
}) {
  const {
    canvasRef,
    containerRef,
    currentPage,
    pdfd,
    setPdfd,
    loadPDF,
    nextPage,
    prevPage,
  } = usePDFRenderer(url);

  const { textonMouseDown } = useAnnotationDrag(
    annotations,
    setAnnotations as (arr: AnnotationWithFontSize[]) => void,
    canvasRef,
    mode
  );

  const [isPreview, setIsPreview] = useState(false);

  const handleCanvasClick = (
    event: React.MouseEvent<HTMLButtonElement>,
    role: string
  ) => {
    const newAnnotation: AnnotationWithFontSize = {
      annotationType: "text",
      left: "50px",
      top: "150px",
      width: 100,
      height: 20,
      value: "",
      imageType: "",
      page: currentPage,
      role: role as "creator" | "user",
      fontSize: 20,
    };
    setAnnotations([...annotations, newAnnotation]);
  };

  const handleSignatureClick = (
    event: React.MouseEvent<HTMLButtonElement>,
    role: string
  ) => {
    if (role === "user") {
      const newSignature: AnnotationWithFontSize = {
        annotationType: "signature",
        left: "50px",
        top: "200px",
        width: 200,
        height: 200,
        value: "",
        imageType: "",
        page: currentPage,
        role: role as "creator" | "user",
        fontSize: 0,
      };
      setAnnotations([...annotations, newSignature]);
      return;
    }
    const fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.accept = "image/*";
    fileInput.onchange = (e) => {
      const target = e.target as HTMLInputElement;
      const file = target?.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const regex = /data:image\/(png|jpeg);base64/;
          const match = (e.target?.result as string).slice(0, 30).match(regex);
          const img = new Image();
          img.src = e.target?.result as string;
          img.onload = () => {
            const newSignature: AnnotationWithFontSize = {
              annotationType: "signature",
              left: "50px",
              top: "200px",
              width: 200,
              height: 200,
              value: img.src,
              imageType: match?.[1] || "",
              page: currentPage,
              role: role as "creator" | "user",
              fontSize: 0,
            };
            setAnnotations([...annotations, newSignature]);
          };
        };
        reader.readAsDataURL(file);
      }
    };
    fileInput.click();
  };

  const handleDateClick = (
    event: React.MouseEvent<HTMLButtonElement>,
    role: string
  ) => {
    if (role === "user") {
      const newDate: AnnotationWithFontSize = {
        annotationType: "date",
        left: "100px",
        top: "100px",
        width: 100,
        height: 20,
        value: "",
        imageType: "",
        page: currentPage,
        role: role as "creator" | "user",
        fontSize: 20,
      };
      setAnnotations([...annotations, newDate]);
      return;
    }
    const canva = canvasRef.current;
    if (!canva) return;
    const rect = canva.getBoundingClientRect();
    const dateInput = document.createElement("input");
    const time = Date.now();
    dateInput.id = `date-${time}`;
    setDateCollector((prev: string[]) => [...prev, dateInput.id]);
    dateInput.type = "date";
    dateInput.onchange = (e) => {
      const target = e.target as HTMLInputElement;
      const newDate: AnnotationWithFontSize = {
        annotationType: "date",
        left: "100px",
        top: "100px",
        width: 100,
        height: 20,
        value: target.value,
        imageType: "",
        page: currentPage,
        role: role as "creator" | "user",
        fontSize: 20,
      };
      setAnnotations([...annotations, newDate]);
    };
    dateInput.style.position = "absolute";
    dateInput.style.left = `${100 + scrollX + rect.left}px`;
    dateInput.style.top = `${100 + scrollY + rect.top}px`;
    document.body.appendChild(dateInput);
    dateInput.focus();
    dateInput.showPicker();

    dateInput.onblur = () => {
      document.body.removeChild(dateInput);
    };
  };

  const handleSave = () => {
    const newAnnotations = annotations.filter(
      (a: AnnotationWithFontSize) => a.role === "user"
    );
    setAnnotations(newAnnotations);
    onSave(pdfIndex, pdfd);
    setIsPreview(false);
  };

  const handleBack = () => {
    loadPDF(url);
    setIsPreview(false);
  };

  const print = async () => {
    setIsPreview(true);
    const existingPdfBytes = await getArrayBuffer(url);
    const pdfDoc = await PDFDocument.load(new Uint8Array(existingPdfBytes));
    const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const pages = pdfDoc.getPages();

    const canva = canvasRef.current;
    if (!canva) return;
    const rect = canva.getBoundingClientRect();

    for (const val of annotations) {
      if (val.role !== "creator") continue;

      if (val.annotationType === "signature") {
        let img;
        if (val.imageType === "png") {
          img = await pdfDoc.embedPng(val.value);
        } else if (val.imageType === "jpeg") {
          img = await pdfDoc.embedJpg(val.value);
        }
        if (!img) continue;
        pages[val.page - 1].drawImage(img, {
          x: parseInt(val.left),
          y: rect.height - parseInt(val.top) - val.height,
          width: val.width,
          height: val.height,
        });
      } else {
        pages[val.page - 1].drawText(val.value, {
          x: parseInt(val.left),
          y: rect.height - parseInt(val.top) - val.height / 1.2,
          size: val.height / 1.2,
          font: helveticaFont,
          color: rgb(0.95, 0.1, 0.1),
        });
      }
    }

    const pdfBytes = await pdfDoc.save();
    const newFile = arrayBufferToFile(
      pdfBytes,
      `${new Date().getMinutes()} ${new Date().getSeconds()}.pdf`,
      "application/pdf"
    );
    setPdfd(newFile);
    loadPDF(newFile);
  };

  return (
    <div className="flex min-w-fit">
      <PDFToolbar
        mode={mode}
        isPreview={isPreview}
        onPrev={prevPage}
        onNext={nextPage}
        onAddText={handleCanvasClick}
        onAddSign={handleSignatureClick}
        onAddDate={handleDateClick}
        onPreview={print}
        onBack={handleBack}
        onSave={handleSave}
      />
      <div ref={containerRef} className="relative">
        <canvas ref={canvasRef} className="border" />
        <AnnotationLayer
          annotations={annotations}
          setAnnotations={
            setAnnotations as (arr: AnnotationWithFontSize[]) => void
          }
          currentPage={currentPage}
          isPreview={isPreview}
          mode={mode}
          canvasRef={canvasRef}
          setDateCollector={setDateCollector}
          textonMouseDown={textonMouseDown}
        />
      </div>
    </div>
  );
}
