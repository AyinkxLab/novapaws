import { Badge, Card, Group, Stack, Text, Title } from "@mantine/core";
import { FundButton } from "../interface/FundButton";

export interface FundPageProps {
  address: string;
  handleFunded(): void;
}

export function FundPage({ address, handleFunded }: FundPageProps) {
  return (
    <Group position="center" py={40}>
      <Card withBorder radius="lg" p="xl" sx={{ maxWidth: 560 }}>
        <Stack align="flex-start" spacing="md">
          <Badge variant="light" color="orange" radius="xl">
            Wallet needs testnet XLM
          </Badge>
          <Title order={2}>Fund your wallet first</Title>
          <Text color="dimmed">
            Minting needs a small amount of testnet XLM for the transaction fee.
            Fund this account from the Stellar testnet faucet, then try again.
          </Text>
          <Text size="sm" sx={{ fontFamily: "monospace" }}>
            {address.slice(0, 8)}…{address.slice(-8)}
          </Text>
          <Group>
            <FundButton address={address} handleFunded={handleFunded} />
          </Group>
        </Stack>
      </Card>
    </Group>
  );
}
