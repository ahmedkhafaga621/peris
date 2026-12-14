import { useEffect, useState, type ImgHTMLAttributes } from "react";

type MediaImgProps = ImgHTMLAttributes<HTMLImageElement> & {
  /** Durable /media (or other) path used when `src` 404s. */
  fallback?: string;
};

/** Image that swaps to a durable fallback when an upload URL is missing. */
export function MediaImg({ src, fallback, onError, ...rest }: MediaImgProps) {
  const initial = typeof src === "string" ? src : "";
  const [current, setCurrent] = useState(initial);

  useEffect(() => {
    setCurrent(typeof src === "string" ? src : "");
  }, [src]);

  return (
    <img
      {...rest}
      src={current || fallback || undefined}
      onError={(event) => {
        if (fallback && current !== fallback) {
          setCurrent(fallback);
        }
        onError?.(event);
      }}
    />
  );
}
