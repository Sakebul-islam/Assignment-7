// Enum values accepted by the API (Assignment_6 validation files)

export const AMENITIES = [
  "WIFI",
  "LIFT",
  "GENERATOR",
  "PARKING",
  "AC",
  "GAS",
  "SECURITY",
  "CCTV",
  "KITCHEN",
  "WASHING_MACHINE",
] as const;

export const ROOM_TYPES = ["SINGLE", "SHARED", "MASTER"] as const;
export const GENDER_PREFERENCES = ["ANY", "MALE", "FEMALE"] as const;
export const GENDERS = ["MALE", "FEMALE", "OTHER"] as const;
export const PROPERTY_STATUSES = ["PENDING", "APPROVED", "REJECTED"] as const;
export const APPLICATION_STATUSES = [
  "PENDING",
  "APPROVED",
  "REJECTED",
  "WITHDRAWN",
  "EXPIRED",
  "CONVERTED",
] as const;
export const TENANCY_STATUSES = ["ACTIVE", "NOTICE_GIVEN", "ENDED"] as const;
export const PAYMENT_STATUSES = [
  "PENDING",
  "PAID",
  "FAILED",
  "CANCELLED",
  "REFUNDED",
] as const;
export const USER_ROLES = ["TENANT", "OWNER", "ADMIN"] as const;
export const USER_STATUSES = ["ACTIVE", "BLOCKED"] as const;
