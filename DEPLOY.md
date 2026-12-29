# Vercel'ga joylash

1. GitHub'dagi repo'ni vercel.com/new orqali import qiling.
2. turso.tech'da baza yarating (Vercel funksiyasiga yaqin mintaqada). URL va token oling.
3. Vercel loyihasida Storage → Blob → **Private** store yarating va loyihaga ulang.
4. Settings → Environment Variables:

| Nomi | Qiymati |
|---|---|
| TURSO_DATABASE_URL | Turso bazasi manzili (libsql://...) |
| TURSO_AUTH_TOKEN | Turso tokeni |
| MF_SESSION_SECRET | ixtiyoriy, kamida 32 ta tasodifiy belgi |
| MF_PASSCODE_BAXODIRXON | kamida 6 belgi |
| MF_PASSCODE_KAMOLAXON | kamida 6 belgi |
| MF_PASSCODE_SAIDAXON | kamida 6 belgi |
| MF_PASSCODE_ABDURAXMON | kamida 6 belgi |
| MF_PASSCODE_USMONXON | kamida 6 belgi |
| MF_PASSCODE_XADICHAXON | kamida 6 belgi |

5. Redeploy qiling.

Internetdagi baza yangi: Secret Santa u yerda qaytadan taqsimlanadi.
