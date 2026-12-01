import { SimpleGrid } from "@mantine/core";
import { TokenCard, TokenDataType } from "./TokenCard";

export interface TokenCarouselProps {
  tokens: TokenDataType[] | undefined;
  cols?: number;
}

// Name kept for the existing call sites; the layout is a responsive grid.
export function TokenCarousel({ tokens, cols = 3 }: TokenCarouselProps) {
  if (!Array.isArray(tokens) || tokens.length === 0) return null;

  return (
    <SimpleGrid
      cols={cols}
      spacing="lg"
      breakpoints={[
        { maxWidth: "md", cols: Math.min(cols, 2) },
        { maxWidth: "xs", cols: 1 },
      ]}
    >
      {tokens.map((token) => (
        <TokenCard key={`${token.id}-${token.uri}`} {...token} />
      ))}
    </SimpleGrid>
  );
}
