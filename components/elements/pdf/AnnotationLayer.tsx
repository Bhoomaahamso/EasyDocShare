import React, { useState, useEffect } from "react";
import { MoveDiagonal2, Pencil } from "lucide-react";
import type { AnnotationWithFontSize } from "@/lib/types";

interface AnnotationLayerProps {
  annotations: AnnotationWithFontSize[];
  setAnnotations: (arr: AnnotationWithFontSize[]) => void;
  currentPage: number;
  isPreview: boolean;
  mode: "create" | "fill";
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  setDateCollector: Function;
  textonMouseDown: (
    event: React.MouseEvent<HTMLDivElement, MouseEvent>,
    index: number
  ) => void;
}

export function AnnotationLayer({
  annotations,
  setAnnotations,
  currentPage,
  isPreview,
  mode,
  canvasRef,
  setDateCollector,
  textonMouseDown,
}: AnnotationLayerProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [resizingIndex, setResizingIndex] = useState<number | null>(null);
  const [resizeStart, setResizeStart] = useState<{
    startX: number;
    startY: number;
    startWidth: number;
    startHeight: number;
  } | null>(null);

  const handleChange = (index: number, value: string) => {
    const updated = annotations.map((a, i) =>
      i === index ? { ...a, value } : a
    );
    setAnnotations(updated);
  };

  const handleDelete = (index: number) => {
    setAnnotations(annotations.filter((_, i) => i !== index));
  };

  const handleResizeStart = (
    index: number,
    event: React.MouseEvent<HTMLDivElement>
  ) => {
    setResizingIndex(index);
    setResizeStart({
      startX: event.clientX,
      startY: event.clientY,
      startWidth: annotations[index].width,
      startHeight: annotations[index].height,
    });
    event.stopPropagation();
  };

  const handleMouseMove = (event: MouseEvent) => {
    if (resizingIndex !== null && resizeStart) {
      const dx = event.clientX - resizeStart.startX;
      const dy = event.clientY - resizeStart.startY;
      const newWidth = resizeStart.startWidth + dx;
      const newHeight = resizeStart.startHeight + dy;
      const updated = annotations.map((a, i) =>
        i === resizingIndex
          ? {
              ...a,
              width: newWidth,
              height: a.annotationType === "signature" ? newHeight : 1.2 * newHeight,
              fontSize: newHeight,
            }
          : a
      );
      setAnnotations(updated);
    }
  };

  const handleMouseUp = () => {
    setResizingIndex(null);
    setResizeStart(null);
  };

  useEffect(() => {
    if (mode === "fill") return;
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  });

  const editSignature = (
    event: React.MouseEvent<HTMLDivElement>,
    index: number
  ) => {
    const fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.accept = "image/*";
    fileInput.onchange = (e) => {
      const target = e.target as HTMLInputElement;
      const file = target.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const regex = /data:image\/(png|jpeg);base64/;
          const match = (e.target?.result as string).slice(0, 30).match(regex);
          const img = new Image();
          img.src = e.target?.result as string;
          img.onload = () => {
            const updated = annotations.map((a, i) =>
              i === index
                ? { ...a, value: img.src, imageType: match?.[1] || "" }
                : a
            );
            setAnnotations(updated);
          };
        };
        reader.readAsDataURL(file);
      }
    };
    fileInput.click();
  };

  const editDate = (
    event: React.MouseEvent<HTMLDivElement>,
    index: number
  ) => {
    const canva = canvasRef.current;
    if (!canva) return;
    const rect = canva.getBoundingClientRect();
    const dateInput = document.createElement("input");
    const time = Date.now();
    dateInput.id = `date-${time}`;
    setDateCollector((prev: string[]) => [...prev, dateInput.id]);
    dateInput.type = "date";
    dateInput.onchange = (e: Event) => {
      const target = e.target as HTMLInputElement;
      handleChange(index, target.value);
      document.body.removeChild(dateInput);
    };
    dateInput.style.position = "absolute";
    dateInput.style.left = `${100 + scrollX + rect.left}px`;
    dateInput.style.top = `${100 + scrollY + rect.top}px`;
    document.body.appendChild(dateInput);
    dateInput.focus();
    dateInput.showPicker();
  };

  return (
    <>
      {annotations.map((annotation, index) => {
        if (annotation.page !== currentPage) return null;
        if (isPreview && annotation.role === "creator") return null;
        if (mode === "fill" && annotation.role === "creator") return null;

        const isHovered = hoveredIndex === index;
        const isCreatorInCreate =
          annotation.role === "creator" && mode === "create";
        const isUserInFill =
          annotation.role === "user" && mode === "fill";
        const canEdit = isCreatorInCreate || isUserInFill;
        const showResize = !isPreview && mode === "create";
        const showDelete = isHovered && mode === "create" && !isPreview;

        if (annotation.annotationType === "text") {
          return (
            <div
              key={index}
              className="group"
              style={{
                position: "absolute",
                left: annotation.left,
                top: annotation.top,
                backgroundColor:
                  annotation.role === "user" && mode === "create" ? "blue" : "",
              }}
              onMouseDown={(e) => !isPreview && textonMouseDown(e, index)}
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              <input
                className="bg-transparent border border-red-500 resize-none -trackings-[3px]"
                style={{
                  width: `${annotation.width}px`,
                  height: `${annotation.height}px`,
                  fontSize: `${annotation.fontSize}px`,
                }}
                value={annotation.value}
                readOnly={annotation.role === "user" && mode === "create"}
                onChange={(e) => {
                  if (annotation.role === "user" && mode === "create") return;
                  handleChange(index, e.target.value);
                }}
              />
              {showDelete && (
                <button
                  className="absolute top-0 right-0 bg-red-500 text-white p-1"
                  onClick={() => handleDelete(index)}
                >
                  X
                </button>
              )}
              {showResize && (
                <div
                  className="absolute bottom-0 right-0 bg-blue-500 text-white p-1 cursor-se-resize"
                  onMouseDown={(e) => handleResizeStart(index, e)}
                >
                  <MoveDiagonal2 size={12} color="#ffffff" strokeWidth={1.5} />
                </div>
              )}
            </div>
          );
        }

        if (annotation.annotationType === "signature") {
          return (
            <div
              key={index}
              className="group"
              style={{
                position: "absolute",
                left: annotation.left,
                top: annotation.top,
                width: `${annotation.width}px`,
                height: `${annotation.height}px`,
                backgroundColor:
                  annotation.role === "user" && mode === "create" ? "blue" : "",
                border: "2px solid black",
              }}
              onMouseDown={(e) => !isPreview && textonMouseDown(e, index)}
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              {canEdit && (
                <img
                  src={annotation.value}
                  alt="Signature"
                  style={{
                    width: "100%",
                    height: "100%",
                    border: "2px solid black",
                  }}
                  draggable={false}
                />
              )}
              {showDelete && (
                <button
                  className="absolute top-0 right-0 bg-red-500 text-white p-1"
                  onClick={() => handleDelete(index)}
                >
                  X
                </button>
              )}
              {isHovered && canEdit && !isPreview && (
                <div
                  className="absolute bottom-0 left-0 bg-yellow-500 text-white p-1 cursor-pointer"
                  onClick={(e) => editSignature(e, index)}
                >
                  <Pencil size={12} strokeWidth={1} />
                </div>
              )}
              {showResize && (
                <div
                  className="absolute bottom-0 right-0 bg-blue-500 text-white p-1 cursor-se-resize"
                  onMouseDown={(e) => handleResizeStart(index, e)}
                >
                  <MoveDiagonal2 size={12} color="#ffffff" strokeWidth={1.5} />
                </div>
              )}
            </div>
          );
        }

        if (annotation.annotationType === "date") {
          return (
            <div
              key={index}
              className="group bg-transparent hover:text-red-500"
              style={{
                position: "absolute",
                left: annotation.left,
                top: annotation.top,
                backgroundColor:
                  annotation.role === "user" && mode === "create" ? "blue" : "",
                padding: "2px",
              }}
              onMouseDown={(e) => !isPreview && textonMouseDown(e, index)}
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              <input
                className="bg-transparent border border-red-500 resize-none -trackings-[3px]"
                style={{
                  width: `${annotation.width}px`,
                  height: `${annotation.height}px`,
                  fontSize: `${annotation.fontSize}px`,
                }}
                value={annotation.value}
                readOnly
              />
              {showDelete && (
                <button
                  className="absolute top-0 right-0 bg-red-500 text-white p-1"
                  onClick={() => handleDelete(index)}
                >
                  X
                </button>
              )}
              {isHovered && canEdit && !isPreview && (
                <div
                  className="absolute bottom-0 left-0 bg-yellow-500 text-white p-1 cursor-pointer"
                  onClick={(e) => editDate(e, index)}
                >
                  <Pencil size={12} strokeWidth={1} />
                </div>
              )}
              {showResize && (
                <div
                  className="absolute bottom-0 right-0 bg-blue-500 text-white p-1 cursor-se-resize"
                  onMouseDown={(e) => handleResizeStart(index, e)}
                >
                  <MoveDiagonal2 size={12} color="#ffffff" strokeWidth={1.5} />
                </div>
              )}
            </div>
          );
        }

        return null;
      })}
    </>
  );
}
