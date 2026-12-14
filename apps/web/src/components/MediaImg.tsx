import { useEffect, useState, type ImgHTMLAttributes } from "react";

type MediaImgProps = ImgHTMLAttributes<HTMLImageElement> & {
  /** Durable /media (or other) path used when `src` 404s. */
  fallback?: string;
};

/** Image that swaps to a durable fallback when an upload URL 404s. */
export function MediaImg({ src, fallback, onError, ...rest }: MediaImgProps) {
  const initial = typeof src === "string" ? src.trim() : "";
  const [current, setCurrent] = useState(initial);

  useEffect(() => {
    setCurrent(typeof src === "string" ? src.trim() : "");
  }, [src]);

  // Empty src = still loading (or intentionally blank). Do not paint the
  // house fallback first — that flashed old /media shots before the API.
  if (!current) return null;

  return (
    <img
      {...rest}
      src={current}
      onError={(event) => {
        if (fallback && current !== fallback) {
          setCurrent(fallback);
        }
        onError?.(event);
      }}
    />
  );
}
