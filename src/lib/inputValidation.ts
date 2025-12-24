import { z } from "zod";

// Maximum allowed input length to prevent DoS
const MAX_INPUT_LENGTH = 10000;
const MAX_EMOJI_INPUT_LENGTH = 1000;

// Schema for encoding input
export const encodeInputSchema = z
  .string()
  .max(MAX_INPUT_LENGTH, { message: `Message must be less than ${MAX_INPUT_LENGTH} characters` })
  .refine((val) => val.trim().length > 0, { message: "Message cannot be empty" });

// Schema for decoding input (emoji with hidden data)
export const decodeInputSchema = z
  .string()
  .max(MAX_EMOJI_INPUT_LENGTH, { message: `Input must be less than ${MAX_EMOJI_INPUT_LENGTH} characters` })
  .refine((val) => val.trim().length > 0, { message: "Input cannot be empty" });

/**
 * Sanitizes input by removing potentially dangerous characters
 * while preserving the ability to encode any text
 */
export const sanitizeInput = (input: string): string => {
  // Remove null bytes and other control characters that could cause issues
  // but preserve normal text including special characters needed for encoding
  return input
    .replace(/\0/g, "") // Remove null bytes
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, ""); // Remove control chars except newline, tab, carriage return
};

/**
 * Validates and sanitizes encoding input
 */
export const validateEncodeInput = (input: string): { success: boolean; data?: string; error?: string } => {
  const sanitized = sanitizeInput(input);
  const result = encodeInputSchema.safeParse(sanitized);
  
  if (!result.success) {
    return { success: false, error: result.error.errors[0]?.message || "Invalid input" };
  }
  
  return { success: true, data: sanitized };
};

/**
 * Validates and sanitizes decoding input
 */
export const validateDecodeInput = (input: string): { success: boolean; data?: string; error?: string } => {
  const sanitized = sanitizeInput(input);
  const result = decodeInputSchema.safeParse(sanitized);
  
  if (!result.success) {
    return { success: false, error: result.error.errors[0]?.message || "Invalid input" };
  }
  
  return { success: true, data: sanitized };
};
