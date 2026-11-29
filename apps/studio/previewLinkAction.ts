import { useState } from "react";
import type { DocumentActionComponent } from "sanity";
import { useClient } from "sanity";
import { useToast } from "@sanity/ui/toast";
import { createPreviewSecret } from "@sanity/preview-url-secret/create-secret";
import { previewSites } from "./preview-sites";

const API_VERSION = "2026-10-01";

/** Public path of a document on its site, mirroring presentation.ts's LOCATIONS resolvers. */
function pathOf(doc: Record<string, unknown> | null, type: string): string | null {
  if (!doc) return null;
  if (type === "article") {
    const slug = (doc.slug as { current?: string } | undefined)?.current;
    return slug ? `/actualidad/${slug}` : null;
  }
  return null;
}

export const copyPreviewLinkAction: DocumentActionComponent = (props) => {
  const { type, draft, published } = props;
  const client = useClient({ apiVersion: API_VERSION });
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
        const { secret } = await createPreviewSecret(client, "studio-action", window.location.origin);
        const url = `${site.url}/api/preview/enable?sanity-preview-secret=${secret}&sanity-preview-pathname=${encodeURIComponent(path)}`;
        await navigator.clipboard.writeText(url);
        toast.push({
          status: "success",
          title: "Enlace copiado",
          description: "Ábrelo en una pestaña normal para ver esta nota en borrador.",
        });
      } catch (err) {
        toast.push({ status: "error", title: "No se pudo generar el enlace", description: String(err) });
      } finally {
        setLoading(false);
      }
    },
  };
};
