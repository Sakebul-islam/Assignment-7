// Client-side validation. Each schema mirrors the backend's rules
// (Assignment_6/src/app/module/*/*.validation.ts) with friendlier messages.
import { z } from "zod";
import {
  AMENITIES,
  GENDER_PREFERENCES,
  GENDERS,
  ROOM_TYPES,
} from "@/lib/constants";

// "" from an empty input counts as "not provided"
const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess(
    (value) => (value === "" || value === null ? undefined : value),
    schema.optional(),
  );

export const emailField = z
  .string()
  .trim()
  .min(1, "Enter your email address")
  .pipe(z.email("Enter a valid email address").max(254, "Email is too long"));

export const strongPasswordField = z
  .string()
  .min(8, "Use at least 8 characters")
  .max(64, "Use at most 64 characters")
  .regex(/[A-Z]/, "Add an uppercase letter")
  .regex(/[a-z]/, "Add a lowercase letter")
  .regex(/[0-9]/, "Add a number")
  .regex(/[^A-Za-z0-9]/, "Add a symbol");

export const phoneField = z
  .string()
  .trim()
  .regex(/^01[3-9]\d{8}$/, "Use a Bangladeshi mobile number, like 01712345678");

export const genderField = z.enum(GENDERS, "Choose a gender");
export const dateField = (what: string) => z.iso.date(`Choose ${what}`);

const addDays = (date: string, days: number) => {
  const next = new Date(`${date}T00:00:00Z`);
  next.setUTCDate(next.getUTCDate() + days);
  return next.toISOString().slice(0, 10);
};

// Auth
export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Enter your password").max(64),
  next: z.string().optional(),
});

export const emailOtpSchema = z.object({
  email: emailField,
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter the 6-digit verification code"),
});

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters")
      .max(100, "Name must be at most 100 characters"),
    email: emailField,
    password: strongPasswordField,
    confirmPassword: z.string().min(1, "Repeat your password"),
    role: z.enum(
      ["TENANT", "OWNER"],
      "Choose how you want to use RoomMate Hub",
    ),
    phone: optional(phoneField),
    gender: optional(genderField),
  })
  .refine((value) => value.password === value.confirmPassword, {
    message: "The passwords don't match",
    path: ["confirmPassword"],
  });

export const changePasswordSchema = z
  .object({
    currentPassword: optional(z.string().max(64)),
    newPassword: strongPasswordField,
    confirmPassword: z.string().min(1, "Repeat the new password"),
  })
  .refine((value) => value.currentPassword !== value.newPassword, {
    message: "The new password must be different from the current one",
    path: ["newPassword"],
  })
  .refine((value) => value.confirmPassword === value.newPassword, {
    message: "The passwords don't match",
    path: ["confirmPassword"],
  });

// Profile
export const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name must be at most 100 characters"),
  phone: optional(phoneField),
  gender: optional(genderField),
});

// Property
const propertyFields = {
  title: z
    .string()
    .trim()
    .min(5, "Title must be at least 5 characters")
    .max(150, "Title must be at most 150 characters"),
  description: z
    .string()
    .trim()
    .min(20, "Describe the place in at least 20 characters")
    .max(3000, "Description must be at most 3000 characters"),
  city: z.string().trim().min(2, "Enter the city").max(60),
  area: z.string().trim().min(2, "Enter the area").max(80),
  address: z
    .string()
    .trim()
    .min(5, "Enter the street address")
    .max(255, "Address must be at most 255 characters"),
  amenities: z.array(z.enum(AMENITIES)).max(10, "At most 10 amenities"),
  houseRules: z
    .string()
    .trim()
    .max(1000, "House rules must be at most 1000 characters"),
};

export const propertyBasicsSchema = z.object({
  title: propertyFields.title,
  description: propertyFields.description,
  city: propertyFields.city,
  area: propertyFields.area,
  address: propertyFields.address,
});

export const propertyExtrasSchema = z.object({
  amenities: propertyFields.amenities,
  houseRules: propertyFields.houseRules,
});

export const propertySchema = propertyBasicsSchema.extend(
  propertyExtrasSchema.shape,
);

// Room. The create form forbids past dates; the edit form keeps the saved date as is.
export const roomSchema = ({ minDate }: { minDate?: string } = {}) =>
  z
    .object({
      title: z
        .string()
        .trim()
        .min(3, "Title must be at least 3 characters")
        .max(120, "Title must be at most 120 characters"),
      roomType: z.enum(ROOM_TYPES, "Choose a room type"),
      monthlyRent: z.coerce
        .number("Enter the monthly rent")
        .min(500, "Rent must be at least ৳500")
        .max(200000, "Rent must be at most ৳200,000"),
      deposit: z.coerce
        .number("Enter the deposit")
        .min(0, "Deposit can't be negative")
        .max(1200000, "Deposit is too high"),
      capacity: z.coerce
        .number("Enter the number of seats")
        .int("Seats must be a whole number")
        .min(1, "At least 1 seat")
        .max(10, "At most 10 seats"),
      genderPreference: z.enum(GENDER_PREFERENCES, "Choose who can live here"),
      availableFrom: dateField("the date the room is free from").refine(
        (value) => !minDate || value >= minDate,
        "The date can't be in the past",
      ),
    })
    .refine((room) => room.roomType !== "SINGLE" || room.capacity === 1, {
      message: "A single room has exactly 1 seat",
      path: ["capacity"],
    })
    .refine((room) => room.deposit <= room.monthlyRent * 6, {
      message: "Deposit can't be more than 6 months of rent",
      path: ["deposit"],
    });

// Application: move in between the room's available date (or today) and 60 days from today
export const applicationSchema = ({
  earliest,
  today,
}: {
  earliest: string;
  today: string;
}) =>
  z.object({
    moveInDate: dateField("a move-in date")
      .refine(
        (value) => value >= earliest,
        `Choose a date on or after ${earliest}`,
      )
      .refine(
        (value) => value <= addDays(today, 60),
        "Move-in must be within the next 60 days",
      ),
    message: optional(
      z.string().trim().max(500, "Keep the note under 500 characters"),
    ),
  });

// Tenancy
export const noticeSchema = ({ today }: { today: string }) =>
  z.object({
    endDate: dateField("your last day").refine(
      (value) => value >= addDays(today, 30),
      "Notice must be at least 30 days ahead",
    ),
  });

export const endTenancySchema = z.object({
  endDate: optional(dateField("an end date")),
  reason: optional(
    z
      .string()
      .trim()
      .min(5, "Reason must be at least 5 characters")
      .max(300, "Reason must be at most 300 characters"),
  ),
});

// Decisions and admin
export const reasonSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(10, "Give a reason of at least 10 characters")
    .max(300, "Keep the reason under 300 characters"),
});

export const blockUserSchema = z.object({
  reason: optional(
    z.string().trim().max(300, "Keep the reason under 300 characters"),
  ),
});

export const roleChangeSchema = z.object({
  role: z.enum(["TENANT", "OWNER"], "Choose a role"),
});

// Contact page (opens the visitor's email app)
export const contactSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(100),
  email: emailField,
  subject: z.string().trim().min(3, "Add a short subject").max(120),
  message: z
    .string()
    .trim()
    .min(20, "Tell us a little more (at least 20 characters)")
    .max(2000, "Keep the message under 2000 characters"),
});
export type ContactValues = z.input<typeof contactSchema>;

export type LoginValues = z.input<typeof loginSchema>;
export type RegisterValues = z.input<typeof registerSchema>;
export type ProfileValues = z.input<typeof profileSchema>;
export type PropertyValues = z.input<typeof propertySchema>;
export type RoomValues = z.input<ReturnType<typeof roomSchema>>;
