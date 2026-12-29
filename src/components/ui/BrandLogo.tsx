import Image from "next/image";
import type { BrandLogoProps, BrandLogoVariant } from "@/types/ui";

const LOGO_ASSETS: Record<
  BrandLogoVariant,
  { src: string; width: number; height: number }
> = {
  "dark-badge": {
    src: "/brand/teckon-logo-dark-badge.png",
    width: 1050,
    height: 356,
  },
  yellow: {
    src: "/brand/teckon-logo-yellow.png",
    width: 1050,
    height: 319,
  },
};

export default function BrandLogo({
  variant = "dark-badge",
  className = "h-9 w-auto",
  preload = false,
  priority = false,
  sizes = "(max-width: 640px) 118px, 136px",
}: BrandLogoProps): React.JSX.Element {
  const asset = LOGO_ASSETS[variant];
  const loading: "eager" | "lazy" | undefined =
    preload || priority ? undefined : "lazy";

  return (
    <Image
      src={asset.src}
      alt="Teckon® Quality Spares"
      width={asset.width}
      height={asset.height}
      sizes={sizes}
      preload={preload || undefined}
      priority={priority || undefined}
      loading={loading}
      className={`object-contain select-none ${className}`}
    />
  );
}
