const REFRESH_COOKIE_NAME = "refreshToken";
const REFRESH_COOKIE_PATH = "/api/auth";
const REFRESH_COOKIE_MAX_AGE = 30 * 24 * 60 * 60 * 1000;

const refreshCookieOptions = () => {
  const sameSite = process.env.COOKIE_SAME_SITE || "lax";
  if (!["lax", "strict", "none"].includes(sameSite.toLowerCase())) {
    throw new Error("COOKIE_SAME_SITE must be lax, strict, or none.");
  }
  const normalizedSameSite = sameSite.toLowerCase();

  return {
    httpOnly: true,
    secure:
      process.env.NODE_ENV === "production" || normalizedSameSite === "none",
    sameSite: normalizedSameSite,
    path: REFRESH_COOKIE_PATH,
  };
};

const setRefreshCookie = (res, token) => {
  res.cookie(REFRESH_COOKIE_NAME, token, {
    ...refreshCookieOptions(),
    maxAge: REFRESH_COOKIE_MAX_AGE,
  });
};

const clearRefreshCookie = (res) => {
  res.clearCookie(REFRESH_COOKIE_NAME, refreshCookieOptions());
};

module.exports = { setRefreshCookie, clearRefreshCookie };
