/**
 * Security headers middleware
 */
export function getSecurityHeaders() {
  return {
    "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "X-XSS-Protection": "1; mode=block",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy":
      "geolocation=(), microphone=(), camera=(), payment=(self), usb=()",
    "Content-Security-Policy":
      "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' https:; frame-ancestors 'none';",
  };
}

/**
 * Input validation helpers
 */
export const validators = {
  email: (email: string) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  },

  phone: (phone: string) => {
    const regex = /^[0-9\-\+\(\)\s]{10,}$/;
    return regex.test(phone);
  },

  price: (price: number) => {
    return price > 0 && Number.isInteger(price);
  },

  rating: (rating: number) => {
    return rating >= 1 && rating <= 5 && Number.isInteger(rating);
  },

  url: (url: string) => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  },

  sanitizeText: (text: string, maxLength: number = 1000) => {
    return text
      .trim()
      .substring(0, maxLength)
      .replace(/<script[^>]*>.*?<\/script>/gi, "")
      .replace(/<[^>]+>/g, "");
  },
};
