import { z } from "zod";
import { DEFAULT_ENABLED, LINK_KEYS, type LinkKey } from "./profile";

const optionalText = (max: number) => z.string().trim().max(max).default("");

const photoSchema = z
  .string()
  .trim()
  .max(500)
  .refine(
    (value) =>
      !value ||
      value === "/avatar-default.svg" ||
      value.startsWith("/uploads/") ||
      /^https:\/\/[^\s]+\.(png|jpe?g|webp|avif|gif)(\?.*)?$/i.test(value),
    "Недопустимый URL фотографии",
  );

const emailSchema = z
  .string()
  .trim()
  .max(160)
  .refine((value) => !value || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value), "Некорректный email")
  .default("");

const enabledSchema = z
  .object(Object.fromEntries(LINK_KEYS.map((key) => [key, z.boolean().optional()])) as Record<
    LinkKey,
    z.ZodOptional<z.ZodBoolean>
  >)
  .default({});

export const profileSchema = z.object({
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9][a-z0-9-]{0,38}[a-z0-9]$/, "slug: 2–40 символов, a-z, 0-9 и дефис"),
  firstName: z.string().trim().min(1, "Укажите имя").max(60),
  lastName: z.string().trim().min(1, "Укажите фамилию").max(60),
  position: optionalText(100),
  company: optionalText(100),
  bioRu: optionalText(600),
  bioKg: optionalText(600),
  bioEn: optionalText(600),
  photoUrl: photoSchema.default("/avatar-default.svg"),
  phone: optionalText(40),
  email: emailSchema,
  website: optionalText(200),
  instagram: optionalText(200),
  whatsapp: optionalText(40),
  telegram: optionalText(200),
  theme: z.enum(["dark", "light"]).default("dark"),
  locale: z.enum(["ru", "kg", "en"]).default("ru"),
  enabled: enabledSchema,
  published: z.boolean().default(true),
});

export type ProfileInput = z.infer<typeof profileSchema>;

/** Only admins may pass ownerId; the API resolves and validates it separately. */
export const createProfileSchema = profileSchema.extend({
  ownerId: z.string().trim().optional(),
});

export function normalizedEnabled(input: ProfileInput["enabled"]): Record<LinkKey, boolean> {
  return Object.fromEntries(
    LINK_KEYS.map((key) => [key, input[key] ?? DEFAULT_ENABLED[key]]),
  ) as Record<LinkKey, boolean>;
}

export const loginSchema = z.object({
  // Accept a username like "shaqirovvv" or a full email. The API appends @onetap.kg.
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, "Некорректный логин")
    .max(160)
    .refine((value) => /^[a-z0-9._@-]+$/.test(value), "Некорректный логин"),
  password: z.string().min(6, "Пароль слишком короткий").max(200),
});

export const createUserSchema = z.object({
  email: z.string().trim().toLowerCase().email("Некорректный email"),
  password: z.string().min(10, "Минимум 10 символов").max(200),
  name: z.string().trim().min(2).max(80),
  role: z.enum(["ADMIN", "OWNER"]).default("OWNER"),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(10).max(200),
});

export const uploadSchema = z.object({
  slug: z.string().trim().regex(/^[a-z0-9-]{2,40}$/),
});
