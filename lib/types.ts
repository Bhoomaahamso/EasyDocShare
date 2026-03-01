import { Document, Field, Attachment } from "@prisma/client";

export type FieldWithAttachments = Field & { attachments: Attachment[] };

export type DocumentWithFields = Document & { fields: FieldWithAttachments[] };

export interface Annotation {
  annotationType: string;
  left: string;
  top: string;
  width: number;
  height: number;
  value: string;
  imageType: string;
  page: number;
  role: "creator" | "user";
}

export type AnnotationWithFontSize = Annotation & { fontSize: number };
