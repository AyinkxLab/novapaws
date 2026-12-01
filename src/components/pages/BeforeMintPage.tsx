import { Badge, Card, Group, Stack, Text, Title } from "@mantine/core";
import { CONTRACT_ID, SAMPLE_TOKENS } from "../../utils/constants";
import { MintButton } from "../interface/MintButton";
import { TokenCarousel } from "../interface/TokenCarousel";

export interface BeforeMintPageProps {
  handleMinted(): void;
}

export function BeforeMintPage({ handleMinted }: BeforeMintPageProps) {
  return (
    <Stack spacing={48}>
      <Card withBorder radius="lg" p="xl">
        <Stack spacing="md" align="flex-start">
          <Badge variant="light" color="teal" radius="xl">
            You hold no NovaPaw yet
          </Badge>
          <Title order={1} sx={{ fontSize: 40, letterSpacing: "-0.02em" }}>
            Mint your NovaPaw
          </Title>
          <Text color="dimmed" sx={{ maxWidth: 560 }}>
            One mint per wallet. The contract picks the token id and one of the
            nine designs at mint time, and the token lands straight in your
            Stellar account.
          </Text>
          <Group mt="sm">
            <MintButton
              contractId={CONTRACT_ID}
              className=""
              handleMinted={handleMinted}
            />
          </Group>
        </Stack>
      </Card>

      <Stack spacing="lg">
        <div>
          <Title order={2}>The pack</Title>
          <Text color="dimmed" mt={6}>
            Your token will look like one of these.
          </Text>
        </div>
        <TokenCarousel tokens={SAMPLE_TOKENS} cols={3} />
      </Stack>
    </Stack>
  );
}
