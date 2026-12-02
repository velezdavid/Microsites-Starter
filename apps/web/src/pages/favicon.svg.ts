import type { APIRoute } from "astro";
import { getSite } from "../lib/content/site";

// The brand's crown mark (ranking.ec), flattened to a small PNG and inlined so the favicon
// endpoint stays a single self-contained request.
const CROWN_PNG_BASE64 =
  "iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAMAAAD04JH5AAAANlBMVEX+AAD9JSX8Z2f5/Pv59PL59/X8enj5+Pb+AgL5///63tz7jo77qKf6w8L+FBT9Njb9SEj9WFdN1t65AAAACXBIWXMAAAsTAAALEwEAmpwYAAAClUlEQVR4nO2Y23KjMBAFD2gGzXAz/v+f3RJgO8naSUk5VanNTr8qBa0LtAkQBEEQBEEQBEEQBMH3MPts8JsX//pC9vUogWv36lKGdZrs9ehlI0gYJnluYMA2ui+X5/tguMhAEehdrk8uVKafkojnaX2iYLiKXykC15TT8HFHj+mr5Czq4/bXsGFISTlbsCVRn99ttRnW2ZNozjmrJJ/fL4LBJtcsF4rARbKKL28OggHXY/oHZRGubxbBsC4umqT79u0BQydJs/h4m85t+rfb7wrJ5+62CIZudMmaxpUgAKxj0nKL8yie099X/4GqS39sk2ETl1wEOG8C2wWyZC9H0dB9nP65CPl4Ig297uPqC+X+sMWPw6b7Wev/nv65COIyGDB53sfFZ44AlrKgxx2W7fn0H4uwzX48HESB+RQoByG9mP59ER5/ID5RcmCY7gJZH8/eCwW9C4oPJIHhIXDs7qcGjw3xniTQvxGoQCkpQIlBk4BqYqQAeww+O3gvBTgpwBmDBoGSAuPFoBpaCnDGoFrASSnALQbVAqQUoLyLGwTk5wVmmsDc8iJgpQDvY1AjwEkBPsSgQoCTArTGgPNV0B4DWgpQYtDwFGhWTgpQYqD1MaClAHsMWgRoKUBTDIgpANax/hAwUwD8uMBSL1BSQMsxGmLASwHaYsBLAdpiwEsB2mLASwHaYiDOSgH2GNQKaM6sFKDEINW+izXTUoCmTxNNI1Ogq46BOrFFaIgB900MqxYoXwW8Gtr930Q/kgIcMdAqmCnALpC8ikQVAC59NRf8Kqwe/DLsf1+BtauGmQIrPworIf4kxC5QHSO2gNS+iukCuTJGITCwt6ASukCqzTFTANiGaiLHCIIgCIIgCIIgCIJ/hD+MS1pKVaoeaQAAAABJRU5ErkJggg==";

/** Favicon drawn from the site's brand: a crown, concentric rings, or the first letter of its name. */
export const GET: APIRoute = async () => {
  const { name, theme, logo } = await getSite();
  const mark = logo.mark?.type;
  const content =
    mark === "crown"
      ? `<image href="data:image/png;base64,${CROWN_PNG_BASE64}" x="0" y="0" width="32" height="32"/>`
      : mark === "rings"
        ? `<circle cx="16" cy="16" r="13" fill="none" stroke="${theme.accent}" stroke-width="3" opacity=".4"/>` +
          `<circle cx="16" cy="16" r="7.5" fill="none" stroke="${theme.accent}" stroke-width="3" opacity=".7"/>` +
          `<circle cx="16" cy="16" r="3" fill="${theme.accent}"/>`
        : `<text x="16" y="22" text-anchor="middle" font-family="sans-serif" font-size="18" font-weight="700" fill="${theme.onAccent}">${name.charAt(0).toUpperCase()}</text>`;
  const background = mark === "crown" ? "none" : mark === "rings" ? theme.bg : theme.accent;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">${background !== "none" ? `<rect width="32" height="32" rx="7" fill="${background}"/>` : ""}${content}</svg>`;
  return new Response(svg, { headers: { "Content-Type": "image/svg+xml" } });
};
