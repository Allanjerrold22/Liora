"use client";

import { useState, useCallback } from "react";
import { ReactReader } from "react-reader";
import { useViewerStore } from "@/stores/useViewerStore";

interface EPUBViewProps {
  fileUrl: string;
}

export default function EPUBView({ fileUrl }: EPUBViewProps) {
  const [location, setLocation] = useState<string | number>(0);
  const { setCurrentPage, setTotalPages } = useViewerStore();

  const onLocationChanged = useCallback(
    (newLocation: string) => {
      setLocation(newLocation);
    },
    []
  );

  return (
    <div className="h-[75vh] relative rounded-xl overflow-hidden border border-border-light">
      <ReactReader
        url={fileUrl}
        location={location}
        locationChanged={onLocationChanged}
        epubOptions={{
          flow: "paginated",
          manager: "default",
        }}
        getRendition={(rendition) => {
          rendition.themes.default({
            body: {
              "font-family": "var(--font-inter), system-ui, sans-serif !important",
              "line-height": "1.7 !important",
            },
            p: {
              "font-family": "var(--font-inter), system-ui, sans-serif !important",
            },
          });

          rendition.on("relocated", (loc: { start: { displayed: { page: number; total: number } } }) => {
            setCurrentPage(loc.start.displayed.page);
            setTotalPages(loc.start.displayed.total);
          });
        }}
      />
    </div>
  );
}
