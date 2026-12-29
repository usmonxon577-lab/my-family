/** Internetda (Vercel) ishlayaptimi: kod so‘raladi va mehmonga hech narsa ko‘rsatilmaydi. */
export function isOnline(): boolean {
  return Boolean(process.env.VERCEL) || process.env.MF_REQUIRE_CODES === "1";
}
