import React from "react";
import type { AnnotationWithFontSize } from "@/lib/types";

export function useAnnotationDrag(
  annotations: AnnotationWithFontSize[],
  setAnnotations: (arr: AnnotationWithFontSize[]) => void,
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  mode: "create" | "fill"
) {
  const textonMouseDown = (
    event: React.MouseEvent<HTMLDivElement, MouseEvent>,
    index: number
  ) => {
    if (mode === "fill") return;
    let offsetX: number, offsetY: number;
    let isDragging = false;
    const startX = event.clientX;
    const startY = event.clientY;
    offsetX = event.clientX - parseInt(annotations[index].left);
    offsetY = event.clientY - parseInt(annotations[index].top);

    const onMouseMove = (event: MouseEvent) => {
      const dx = event.clientX - startX;
      const dy = event.clientY - startY;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
        isDragging = true;
        const updated = [...annotations];
        updated[index].left = `${event.clientX - offsetX}px`;
        updated[index].top = `${event.clientY - offsetY}px`;

        const canva = canvasRef.current;
        if (!canva) return;
        const canvasRect = canva.getBoundingClientRect();

        if (parseInt(updated[index].left) < 0) {
          updated[index].left = "0px";
        } else if (
          parseInt(updated[index].left) + updated[index].width >
          canvasRect.width
        ) {
          updated[index].left = `${canvasRect.width - updated[index].width}px`;
        }

        if (parseInt(updated[index].top) < 0) {
          updated[index].top = "0px";
        } else if (
          parseInt(updated[index].top) + updated[index].height >
          canvasRect.height
        ) {
          updated[index].top = `${canvasRect.height - updated[index].height}px`;
        }

        setAnnotations(updated);
      }
    };

    const onMouseUp = () => {
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
    };

    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", onMouseUp);
  };

  return { textonMouseDown };
}
