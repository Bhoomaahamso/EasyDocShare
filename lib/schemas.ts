import { z } from "zod";

export const dynamicFieldsSchema = z
  .object({
    name: z.string().min(3, "Item Name must contain at least 3 characters"),
    type: z.string(),
    annotations: z
      .array(
        z.object({
          annotationType: z.string(),
          left: z.string(),
          top: z.string(),
          width: z.number(),
          height: z.number(),
          value: z.string(),
          imageType: z.string(),
          page: z.number(),
          role: z.string(),
        })
      )
      .optional(),
    file: z.instanceof(globalThis.File).optional(),
    description: z.string(),
    required: z.boolean(),
  })
  .array()
  .min(1, "Please add at least one item to the form.")
  .refine((fields) => fields.some((field) => field.required), {
    message: "At least one field must be marked as required.",
  });

export const formSchema = z.object({
  title: z.string().min(3, "Title must contain at least 3 characters"),
  rname: z.string().min(2, "Name must contain at least 3 characters"),
  email: z.string().email(),
  message: z.string(),
  dynamicFields: dynamicFieldsSchema,
});
