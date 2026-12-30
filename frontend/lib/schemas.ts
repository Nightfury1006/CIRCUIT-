import { z } from "zod";

export const roleSchema = z.enum([
  "construction_site",
  "recycler",
  "project_owner",
  "admin",
]);

export const loginSchema = z.object({
  email: z.string().email("Enter a valid work email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: roleSchema,
});

export const registerSchema = z.object({
  name: z.string().min(2, "Full name is required"),
  organization: z.string().min(2, "Organization name is required"),
  email: z.string().email("Enter a valid work email"),
  password: z.string().min(8, "Use at least 8 characters"),
  role: roleSchema,
});

export const quantificationFormSchema = z.object({
  lengthM: z.coerce.number().min(0.4, "Min 0.4 m").max(80, "Max 80 m"),
  widthM: z.coerce.number().min(0.4, "Min 0.4 m").max(80, "Max 80 m"),
  heightM: z.coerce.number().min(0.2, "Min 0.2 m").max(20, "Max 20 m"),
  shape: z.enum([
    "conical",
    "frustum",
    "triangular_prism",
    "rectangular",
    "irregular",
  ]),
  calibrationMethod: z.enum([
    "reference_marker",
    "known_dimension",
    "lwh_measured",
    "multi_view",
  ]),
});

export const materialRequestSchema = z.object({
  requesterName: z.string().min(2, "Enter your organization or project name"),
  requestedTonnes: z.coerce
    .number()
    .positive("Quantity must be greater than 0")
    .max(500, "Max 500 t per request"),
  offeredPricePerTonne: z.coerce.number().min(0, "Cannot be negative").max(2000),
  pickupWindow: z.string().min(4, "Provide a target pickup date/window"),
  notes: z.string().max(400).optional(),
});

export const publishListingSchema = z.object({
  title: z.string().min(5, "Add a descriptive lot title"),
  askingPriceUsd: z.coerce.number().min(0).max(2000).optional(),
  processingRequired: z.string().min(3, "Specify required processing step"),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;
export type MaterialRequestFormValues = z.infer<typeof materialRequestSchema>;
export type PublishListingFormValues = z.infer<typeof publishListingSchema>;
