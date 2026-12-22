import { Image } from 'expo-image';
import { type ReactNode } from 'react';

const artwork: Record<string, number> = {
  'rbc-avion-visa-infinite': require('@/assets/cards/r.png'),
  'triangle-mastercard': require('@/assets/cards/t.png'),
  'cibc-adapta-world-mastercard': require('@/assets/cards/c.png'),
  'cibc-adapta-mastercard': require('@/assets/cards/c.png'),
};

export function CardArt({
  slug,
  width = 76,
  children,
}: {
  slug: string;
  width?: number;
  children?: ReactNode;
}) {
  const source = artwork[slug];
  if (!source) return <>{children}</>;
  return (
    <Image
      accessible={false}
      source={source}
      contentFit="cover"
      style={{ width, height: (width * 188) / 300, borderRadius: width * 0.055 }}
    />
  );
}
