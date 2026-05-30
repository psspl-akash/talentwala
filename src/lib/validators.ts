/**
 * Shared validation utilities used across all forms.
 * Every validator returns an empty string on pass, or an error message string on fail.
 */

export const v = {
  /** Non-empty after trimming */
  required(value: string, label = "This field"): string {
    return !value.trim() ? `${label} is required.` : "";
  },

  /** 2–100 chars, letters/spaces/hyphens/apostrophes */
  name(value: string, label = "Name"): string {
    if (!value.trim()) return `${label} is required.`;
    if (value.trim().length < 2) return `${label} must be at least 2 characters.`;
    if (value.trim().length > 100) return `${label} must not exceed 100 characters.`;
    if (!/^[a-zA-Z\s\-'.]+$/.test(value.trim()))
      return `${label} may only contain letters, spaces, hyphens, or apostrophes.`;
    return "";
  },

  /** Valid email format */
  email(value: string): string {
    if (!value.trim()) return "Email address is required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim()))
      return "Enter a valid email address (e.g. name@example.com).";
    if (value.length > 255) return "Email address is too long.";
    return "";
  },

  /** Exactly 10 digits, strips +91 prefix */
  phone(value: string, required = true): string {
    const digits = value.replace(/\D/g, "").replace(/^91/, "");
    if (!digits) return required ? "Mobile number is required." : "";
    if (digits.length !== 10) return "Enter a valid 10-digit mobile number.";
    if (!/^[6-9]/.test(digits)) return "Mobile number must start with 6, 7, 8, or 9.";
    return "";
  },

  /** Min 6 chars, ideally mixed */
  password(value: string): string {
    if (!value) return "Password is required.";
    if (value.length < 6) return "Password must be at least 6 characters.";
    if (value.length > 128) return "Password must not exceed 128 characters.";
    return "";
  },

  /** Must match another field value */
  confirmPassword(value: string, original: string): string {
    if (!value) return "Please confirm your password.";
    if (value !== original) return "Passwords do not match.";
    return "";
  },

  /** Minimum length check */
  minLen(value: string, min: number, label = "This field"): string {
    if (!value.trim()) return `${label} is required.`;
    if (value.trim().length < min) return `${label} must be at least ${min} characters.`;
    return "";
  },

  /** Maximum length check (non-destructive — only warns) */
  maxLen(value: string, max: number, label = "This field"): string {
    if (value.trim().length > max) return `${label} must not exceed ${max} characters.`;
    return "";
  },

  /** Optional URL — empty string is allowed */
  url(value: string): string {
    if (!value.trim()) return "";
    try {
      const u = new URL(value.trim());
      if (!["http:", "https:"].includes(u.protocol))
        return "URL must start with http:// or https://.";
      return "";
    } catch {
      return "Enter a valid URL (e.g. https://example.com).";
    }
  },

  /** Required URL */
  urlRequired(value: string): string {
    if (!value.trim()) return "Website URL is required.";
    return v.url(value);
  },

  /** 4-digit captcha */
  captcha(value: string): string {
    if (!value.trim()) return "Please enter the captcha.";
    if (!/^\d{4}$/.test(value.trim())) return "Captcha must be 4 digits.";
    return "";
  },

  /** Positive integer in range */
  positiveInt(value: string | number, label = "Value", min = 1, max = 99999): string {
    const n = Number(value);
    if (!value && value !== 0) return `${label} is required.`;
    if (!Number.isInteger(n)) return `${label} must be a whole number.`;
    if (n < min) return `${label} must be at least ${min}.`;
    if (n > max) return `${label} must not exceed ${max}.`;
    return "";
  },

  /** Salary — optional but must be positive if filled */
  salary(value: string, label = "Salary"): string {
    if (!value.trim()) return "";
    const n = Number(value);
    if (isNaN(n) || n < 0) return `${label} must be a positive number.`;
    return "";
  },

  /** GST number: 15-char alphanumeric */
  gst(value: string): string {
    if (!value.trim()) return "";
    if (!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(value.trim()))
      return "Enter a valid 15-character GST number (e.g. 27AAPFU0939F1ZV).";
    return "";
  },

  /** PAN number: 10-char alphanumeric */
  pan(value: string): string {
    if (!value.trim()) return "";
    if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(value.trim()))
      return "Enter a valid 10-character PAN number (e.g. ABCDE1234F).";
    return "";
  },

  /** Year: 4 digits, between 1900 and current year */
  year(value: string, label = "Year", allowFuture = false): string {
    if (!value.trim()) return "";
    const n = Number(value);
    const currentYear = new Date().getFullYear();
    if (!/^\d{4}$/.test(value.trim()) || isNaN(n)) return `${label} must be a 4-digit year.`;
    if (n < 1900) return `${label} must be 1900 or later.`;
    if (!allowFuture && n > currentYear) return `${label} cannot be in the future.`;
    return "";
  },

  /** Company/job description: at least 30 chars */
  description(value: string, label = "Description", minChars = 30): string {
    if (!value.trim()) return `${label} is required.`;
    if (value.trim().length < minChars)
      return `${label} must be at least ${minChars} characters.`;
    if (value.trim().length > 10000) return `${label} is too long (max 10,000 characters).`;
    return "";
  },

  /** CGPA/percentage — optional */
  cgpa(value: string): string {
    if (!value.trim()) return "";
    const n = parseFloat(value);
    if (isNaN(n) || n < 0 || n > 100)
      return "Enter a valid percentage (0–100) or CGPA (0–10).";
    return "";
  },

  /** LinkedIn profile URL */
  linkedin(value: string): string {
    if (!value.trim()) return "";
    if (!value.includes("linkedin.com"))
      return "Enter a valid LinkedIn profile URL.";
    return v.url(value);
  },

  /** GitHub profile URL */
  github(value: string): string {
    if (!value.trim()) return "";
    if (!value.includes("github.com"))
      return "Enter a valid GitHub profile URL.";
    return v.url(value);
  },

  /** Run multiple validators in order — returns first non-empty error */
  chain(...errors: string[]): string {
    return errors.find((e) => e !== "") ?? "";
  },
};

/** Validate a whole form object and return a Record<fieldName, errorString> */
export function validateForm<T extends Record<string, string>>(
  rules: { [K in keyof T]?: () => string }
): T {
  const result = {} as T;
  for (const key of Object.keys(rules) as (keyof T)[]) {
    result[key] = (rules[key]?.() ?? "") as T[keyof T];
  }
  return result;
}

/** True if no errors in a validation result object */
export function isValid(errors: Record<string, string>): boolean {
  return Object.values(errors).every((e) => !e);
}
