import { useState } from "react";
import type { DocumentActionComponent } from "sanity";
import { useToast } from "@sanity/ui/toast";
import { previewSites } from "./preview-sites";

/** Public path of a document on its site, mirroring presentation.ts's LOCATIONS resolvers. */
function pathOf(doc: Record<string, unknown> | null, type: string): string | null {
  if (!doc) return null;
  const slug = (doc.slug as { current?: string } | undefined)?.current;
  if (!slug) return null;
  if (type === "article") return `/actualidad/${slug}`;
  if (type === "organization") return `/empresas/${slug}`;
  return null;
}

export const copyPreviewLinkAction: DocumentActionComponent = (props) => {
  const { type, draft, published } = props;
  const toast = useToast();
  const [loading, setLoading] = useState(false);

  const doc = (draft ?? published) as Record<string, unknown> | null;
  const path = pathOf(doc, type);
  const siteRef = (doc?.site as { _ref?: string } | undefined)?._ref;
  const site = siteRef ? previewSites.find((s) => siteRef === `site-${s.slug}`) : undefined;

  if (!path || !site) return null;

  return {
    label: loading ? "Generando enlace…" : "Copiar enlace de vista previa",
    icon: () => "🔗",
    onHandle: async () => {
      setLoading(true);
      try {
        // Valid for months (see shareLinkToken), not the one-hour secret Presentation itself uses:
        // this link is meant to be sent outside the Studio, e.g. to a client for review.
        const res = await fetch(`${site.url}/api/preview/mint?path=${encodeURIComponent(path)}`);
        if (!res.ok) throw new Error(await res.text());
        const { url: sharePath } = (await res.json()) as { url: string };
        await navigator.clipboard.writeText(`${site.url}${sharePath}`);
        toast.push({
          status: "success",
          title: "Enlace copiado",
          description: "Ábrelo en una pestaña normal para ver esta nota en borrador. Válido por varios meses.",
        });
      } catch (err) {
        toast.push({ status: "error", title: "No se pudo generar el enlace", description: String(err) });
      } finally {
        setLoading(false);
      }
    },
  };
};
