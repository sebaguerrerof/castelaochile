import { getImageProps } from "next/image";
import { preload } from "react-dom";
import type { ImgHTMLAttributes } from "react";

type ResponsiveImgProps = Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "srcSet" | "width" | "height"> & {
  alt: string;
  src: string;
  /** What the browser should assume about the rendered width, e.g. "(max-width: 760px) 100vw, 40vw". */
  sizes: string;
  /** Natural size when known: written on the tag so the browser reserves the right box. Without it the stylesheet sizes the picture. */
  width?: number;
  height?: number;
  /** Above-the-fold image: loads right away with high priority instead of lazily. */
  eager?: boolean;
  /** Ask the browser to start downloading it from the document head (use for the largest picture above the fold). */
  preloadImage?: boolean;
};

/**
 * Plain <img> markup (the approved design styles it by class) fed by Next's image optimizer: the browser gets
 * resized AVIF/WebP candidates instead of the original file. Pictures that do not live in /images (CMS media
 * served by our own route) are passed through untouched.
 */
export function ResponsiveImg({ src, sizes, width, height, eager = false, preloadImage = false, alt, ...rest }: ResponsiveImgProps) {
  const optimized = src.startsWith("/images/");
  const { props } = getImageProps({ alt, src, sizes, width: width ?? 1600, height: height ?? 1067, quality: eager ? 60 : 75, unoptimized: !optimized });
  if (preloadImage) preload(props.src, { as: "image", imageSrcSet: props.srcSet, imageSizes: sizes, fetchPriority: "high" });
  // eslint-disable-next-line @next/next/no-img-element
  return <img {...rest} alt={alt} height={height} width={width} decoding="async" fetchPriority={eager ? "high" : undefined} loading={eager ? "eager" : "lazy"} sizes={props.sizes} src={props.src} srcSet={props.srcSet} />;
}
