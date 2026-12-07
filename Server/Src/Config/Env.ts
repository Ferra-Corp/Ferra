import dotenv from "dotenv";
import path from "node:path";

// The .env file lives next to this file. Under tsx (dev) __dirname is
// Src/Config; in the compiled bundle (npm start) it's dist/, so the second
// path covers that. On Railway neither file exists and vars come from the
// environment directly; a missing file is skipped, not an error.
dotenv.config({
  path: [
    path.join(__dirname, ".env"),
    path.join(process.cwd(), "Src", "Config", ".env"),
  ],
});

export const DATABASE_URL = process.env.DATABASE_URL,
  SERVER_PORT = process.env.SERVER_PORT,
  REDIRECT_LINK = process.env.REDIRECT_LINK,
  JWT_ACCESS_TOKEN = process.env.JWT_ACCESS_TOKEN,
  JWT_REFRESH_TOKEN = process.env.JWT_REFRESH_TOKEN,
  JWT_INVITE_TOKEN = process.env.JWT_INVITE_TOKEN,
  JWT_TWO_FACTOR_TOKEN = process.env.JWT_TWO_FACTOR_TOKEN,
  JWT_PASSWORD_RESET_TOKEN = process.env.JWT_PASSWORD_RESET_TOKEN,
  RESEND_API_KEY = process.env.RESEND_API_KEY,
  MAIL_FROM = process.env.MAIL_FROM,
  PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY,
  CLOUDINARY_API_KEY = process.env.CLOUDINARY_API_KEY,
  CLOUDINARY_API_SECRET = process.env.CLOUDINARY_API_SECRET,
  CLOUDINARY_CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME,
  CLOUDINARY_FERRA_TEAM_PRESET = process.env.CLOUDINARY_FERRA_TEAM_PRESET,
  CLOUDINARY_FERRA_TESTIMONIALS_PRESET =
    process.env.CLOUDINARY_FERRA_TESTIMONIALS_PRESET,
  CLOUDINARY_FERRA_TESTIMONIALS_ID =
    process.env.CLOUDINARY_FERRA_TESTIMONIALS_ID,
  CLOUDINARY_FERRA_TEAM_PRESET_ID = process.env.CLOUDINARY_FERRA_TEAM_PRESET_ID,
  RAILWAY_API_TOKEN = process.env.RAILWAY_API_TOKEN,
  RAILWAY_POS_TOKEN = process.env.RAILWAY_POS_TOKEN,
  RAILWAY_DG_REALTORS_TOKEN = process.env.RAILWAY_DG_REALTORS_TOKEN,
  SERVER_PUBLIC_URL = process.env.SERVER_PUBLIC_URL;
