import {
  Anchor,
  Badge,
  Button,
  Card,
  Group,
  Paper,
  SimpleGrid,
  Stack,
  Text,
  ThemeIcon,
  Title,
  createStyles,
} from "@mantine/core";
import { isConnected } from "@stellar/freighter-api";
import { useEffect, useState } from "react";
import {
  IconBrandGithub,
  IconPaw,
  IconShieldCheck,
  IconWallet,
} from "@tabler/icons";
import {
  APP_NAME,
  CONTRACT_ID,
  REPO_URL,
  SAMPLE_TOKENS,
} from "../../utils/constants";
import { asset } from "../../utils/assets";
import WalletButton from "../interface/WalletButton";
import { TokenCarousel } from "../interface/TokenCarousel";

const useStyles = createStyles((theme) => ({
  hero: {
    alignItems: "center",
    gap: 48,
    paddingTop: 24,
    paddingBottom: 64,
  },
  eyebrow: {
    textTransform: "uppercase",
    letterSpacing: "0.12em",
    fontSize: 11,
  },
  title: {
    maxWidth: 560,
    fontSize: 58,
    lineHeight: 1.02,
    letterSpacing: "-0.03em",
    [theme.fn.smallerThan("md")]: { fontSize: 40 },
  },
  gradient: {
    backgroundImage:
      theme.colorScheme === "dark"
        ? "linear-gradient(92deg, #b197fc 0%, #f783ac 55%, #ffd8a8 100%)"
        : "linear-gradient(92deg, #6741d9 0%, #c2255c 60%, #e8590c 100%)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  },
  lead: {
    maxWidth: 520,
    fontSize: 17,
    lineHeight: 1.6,
  },
  collage: {
    position: "relative",
    width: 420,
    height: 420,
    [theme.fn.smallerThan("md")]: { width: "100%", height: 300 },
  },
  tile: {
    position: "absolute",
    overflow: "hidden",
    borderRadius: 24,
    border: `1px solid ${
      theme.colorScheme === "dark" ? "rgba(255,255,255,0.1)" : "rgba(17,17,26,0.08)"
    }`,
    boxShadow: theme.shadows.xl,
  },
  stats: { gap: 28, marginTop: 8 },
  statValue: { fontSize: 20, fontWeight: 800, lineHeight: 1.1 },
  statLabel: { fontSize: 12, textTransform: "uppercase", letterSpacing: "0.08em" },
  section: { paddingTop: 40 },
  step: { height: "100%" },
}));

function HeroArt() {
  const { classes } = useStyles();

  return (
    <div className={classes.collage}>
      <Paper
        className={classes.tile}
        role="img"
        aria-label="Marley, a NovaPaws dog"
        sx={{
          width: "70%",
          height: "78%",
          left: 0,
          top: 0,
          zIndex: 1,
          backgroundImage: `url(${asset("marley.png")})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />
      <Paper
        className={classes.tile}
        role="img"
        aria-label="Coco, a NovaPaws dog"
        sx={{
          width: "46%",
          height: "46%",
          right: 0,
          top: "8%",
          zIndex: 2,
          backgroundImage: `url(${asset("coco.png")})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />
      <Paper
        className={classes.tile}
        role="img"
        aria-label="Noir, a NovaPaws dog"
        sx={{
          width: "52%",
          height: "42%",
          right: 0,
          bottom: 0,
          zIndex: 3,
          backgroundImage: `url(${asset("noir.png")})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />
      <Badge
        size="lg"
        radius="xl"
        variant="filled"
        color="grape"
        sx={{ position: "absolute", left: 12, bottom: 14, zIndex: 4 }}
      >
        1 of 9 designs
      </Badge>
    </div>
  );
}

const STEPS = [
  {
    icon: IconWallet,
    title: "Connect Freighter",
    body: "Your Stellar wallet stays in your hands. NovaPaws never asks for a secret key.",
  },
  {
    icon: IconPaw,
    title: "Mint once",
    body: "One mint per wallet. The contract assigns the next token id and picks the artwork on-chain.",
  },
  {
    icon: IconShieldCheck,
    title: "It's yours",
    body: "Ownership, balances and transfers live in the Soroban contract — not in a database.",
  },
];

export function InitialPage() {
  const { classes } = useStyles();
  const [hasFreighter, setHasFreighter] = useState(false);

  // isConnected() is async, so the button cannot be chosen during render.
  useEffect(() => {
    let active = true;

    isConnected().then((connected) => {
      if (active) {
        setHasFreighter(Boolean(connected));
      }
    });

    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <SimpleGrid
        cols={2}
        className={classes.hero}
        breakpoints={[{ maxWidth: "md", cols: 1 }]}
      >
        <Stack spacing="lg" align="flex-start">
          <Badge variant="light" color="teal" radius="xl" size="lg">
            Live on Stellar testnet
          </Badge>

          <Title className={classes.title}>
            Adopt your <br />
            <span className={classes.gradient}>NovaPaw</span>
          </Title>

          <Text color="dimmed" className={classes.lead}>
            Nine hand-drawn dogs, one Soroban contract. Mint a one-of-one NFT
            with your Freighter wallet — no marketplace, no bidding, just your
            wallet and a very good dog.
          </Text>

          <Group spacing="md">
            {hasFreighter ? (
              <WalletButton className="" />
            ) : (
              <Button
                size="md"
                onClick={() => window.open("https://www.freighter.app/", "_blank")}
              >
                Get Freighter
              </Button>
            )}
            <Button
              size="md"
              variant="subtle"
              component="a"
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
              leftIcon={<IconBrandGithub size={18} />}
            >
              Source code
            </Button>
          </Group>

          <Group className={classes.stats}>
            <div>
              <Text className={classes.statValue}>9</Text>
              <Text className={classes.statLabel} color="dimmed">
                designs
              </Text>
            </div>
            <div>
              <Text className={classes.statValue}>1</Text>
              <Text className={classes.statLabel} color="dimmed">
                per wallet
              </Text>
            </div>
            <div>
              <Text className={classes.statValue}>100%</Text>
              <Text className={classes.statLabel} color="dimmed">
                on-chain
              </Text>
            </div>
          </Group>
        </Stack>

        <HeroArt />
      </SimpleGrid>

      <Stack spacing="xl" className={classes.section}>
        <div>
          <Title order={2}>How it works</Title>
          <Text color="dimmed" mt={6}>
            Three steps, one signature each for the wallet and the mint.
          </Text>
        </div>

        <SimpleGrid
          cols={3}
          spacing="lg"
          breakpoints={[{ maxWidth: "md", cols: 1 }]}
        >
          {STEPS.map(({ icon: Icon, title, body }) => (
            <Card key={title} withBorder radius="lg" p="lg" className={classes.step}>
              <ThemeIcon size={40} radius="md" variant="light" color="grape">
                <Icon size={20} stroke={1.5} />
              </ThemeIcon>
              <Text weight={700} mt="md">
                {title}
              </Text>
              <Text size="sm" color="dimmed" mt={6}>
                {body}
              </Text>
            </Card>
          ))}
        </SimpleGrid>
      </Stack>

      <Stack spacing="xl" className={classes.section}>
        <Group position="apart" align="flex-end">
          <div>
            <Title order={2}>Meet the pack</Title>
            <Text color="dimmed" mt={6}>
              The contract assigns one of these nine dogs to every new token.
            </Text>
          </div>
          <Anchor href="#gallery" size="sm" color="dimmed">
            {SAMPLE_TOKENS.length} dogs
          </Anchor>
        </Group>

        <div id="gallery">
          <TokenCarousel tokens={SAMPLE_TOKENS} cols={3} />
        </div>
      </Stack>

      {CONTRACT_ID ? (
        <Text size="xs" color="dimmed" mt={40}>
          Contract{" "}
          <Anchor
            href={`https://stellar.expert/explorer/testnet/contract/${CONTRACT_ID}`}
            target="_blank"
            rel="noreferrer"
            size="xs"
          >
            {CONTRACT_ID.slice(0, 8)}…{CONTRACT_ID.slice(-6)}
          </Anchor>{" "}
          · {APP_NAME}
        </Text>
      ) : null}
    </>
  );
}
