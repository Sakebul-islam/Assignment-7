// Zod schemas can't cross the Server → Client boundary (they are class instances),
// so Server Components pass a plain { key, params } reference and the client resolves it here.
import type { z } from "zod";
import {
  applicationSchema,
  blockUserSchema,
  changePasswordSchema,
  emailOtpSchema,
  endTenancySchema,
  loginSchema,
  noticeSchema,
  profileSchema,
  propertySchema,
  reasonSchema,
  registerSchema,
  roleChangeSchema,
  roomSchema,
} from "@/lib/schemas";

type Params = Record<string, string>;

const SCHEMAS = {
  login: () => loginSchema,
  register: () => registerSchema,
  emailOtp: () => emailOtpSchema,
  profile: () => profileSchema,
  changePassword: () => changePasswordSchema,
  property: () => propertySchema,
  room: (params?: Params) => roomSchema({ minDate: params?.minDate }),
  application: (params?: Params) =>
    applicationSchema({
      earliest: params?.earliest ?? "",
      today: params?.today ?? "",
    }),
  notice: (params?: Params) => noticeSchema({ today: params?.today ?? "" }),
  endTenancy: () => endTenancySchema,
  reason: () => reasonSchema,
  blockUser: () => blockUserSchema,
  roleChange: () => roleChangeSchema,
} satisfies Record<string, (params?: Params) => z.ZodType>;

export type SchemaKey = keyof typeof SCHEMAS;

// Serialisable pointer to a schema: safe to pass from a Server Component
export type SchemaRef = { key: SchemaKey; params?: Params };

export function resolveSchema(ref: SchemaRef): z.ZodType {
  return SCHEMAS[ref.key](ref.params);
}
