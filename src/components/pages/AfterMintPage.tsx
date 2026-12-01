import { Anchor, Badge, Card, Group, Loader, SimpleGrid, Stack, Text, Title } from "@mantine/core";
import { useWalletContext } from "../../hooks/useWalletContext";
import { TokenValuesType, useTokenValues } from "../../hooks/useTokenValues";
import { TokenCarousel } from "../interface/TokenCarousel";
import { TokenCard } from "../interface/TokenCard";
import { CONTRACT_ID } from "../../utils/constants";
import { useLocalStorage } from "@mantine/hooks";
import { useEffect } from "react";

export function AfterMintPage() {
  const { address } = useWalletContext();

  const [savedToken, setSavedToken] = useLocalStorage<
    TokenValuesType | undefined
  >({
    key: address ?? "novapaws-last-token",
    defaultValue: undefined,
  });

  const { loading, error, data } = useTokenValues(address);

  const userToken =
    savedToken ?? data?.find((token) => token.owner === address);

  useEffect(() => {
    if (!savedToken && userToken) {
      setSavedToken(userToken);
    }
  }, [savedToken, userToken, setSavedToken]);

  if (!address) return null;

  if (!savedToken && loading)
    return (
      <Group position="center" py={80}>
        <Loader />
      </Group>
    );

  if (!savedToken && error) return <Title order={2}>Failed to load tokens.</Title>;

  if (!userToken) return <Title order={2}>Failed to load your token.</Title>;

  const others = (data ?? []).filter((token) => token.id !== userToken.id);

  return (
    <Stack spacing={48}>
      <SimpleGrid
        cols={2}
        spacing="xl"
        breakpoints={[{ maxWidth: "md", cols: 1 }]}
      >
        <div>
          <TokenCard
            uri={userToken.uri}
            owner={userToken.owner}
            id={userToken.id}
            name={userToken.name}
          />
        </div>

        <Stack spacing="md" justify="center" align="flex-start">
          <Badge variant="light" color="teal" radius="xl">
            Minted on Stellar testnet
          </Badge>
          <Title order={1} sx={{ fontSize: 42, letterSpacing: "-0.02em" }}>
            This NovaPaw is yours
          </Title>
          <Text color="dimmed">
            The token lives in the Soroban contract and belongs to your wallet.
            Keep it, or transfer it to another Stellar account.
          </Text>

          <Card withBorder radius="md" p="md" sx={{ width: "100%" }}>
            <Group position="apart">
              <Text size="sm" color="dimmed">
                Token
              </Text>
              <Text size="sm" weight={700}>
                #{userToken.id}
              </Text>
            </Group>
            <Group position="apart" mt={8}>
              <Text size="sm" color="dimmed">
                Owner
              </Text>
              <Text size="sm" weight={700} sx={{ fontFamily: "monospace" }}>
                {userToken.owner.slice(0, 6)}…{userToken.owner.slice(-6)}
              </Text>
            </Group>
            {CONTRACT_ID ? (
              <Group position="apart" mt={8}>
                <Text size="sm" color="dimmed">
                  Contract
                </Text>
                <Anchor
                  size="sm"
                  href={`https://stellar.expert/explorer/testnet/contract/${CONTRACT_ID}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  view on explorer
                </Anchor>
              </Group>
            ) : null}
          </Card>
        </Stack>
      </SimpleGrid>

      {others.length > 0 ? (
        <Stack spacing="lg">
          <div>
            <Title order={2}>Other paws in the collection</Title>
            <Text color="dimmed" mt={6}>
              Tokens minted by everyone else.
            </Text>
          </div>
          <TokenCarousel tokens={others} cols={3} />
        </Stack>
      ) : null}
    </Stack>
  );
}
