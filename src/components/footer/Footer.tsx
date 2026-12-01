import {
  Anchor,
  Container,
  Group,
  Stack,
  Text,
  createStyles,
} from "@mantine/core";
import { APP_NAME, REPO_URL } from "../../utils/constants";
import { asset } from "../../utils/assets";

const useStyles = createStyles((theme) => ({
  footer: {
    borderTop: `1px solid ${
      theme.colorScheme === "dark"
        ? "rgba(255,255,255,0.07)"
        : "rgba(17,17,26,0.07)"
    }`,
  },
  inner: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 24,
    paddingTop: 32,
    paddingBottom: 32,
    [theme.fn.smallerThan("sm")]: {
      flexDirection: "column",
    },
  },
  brand: {
    display: "flex",
    alignItems: "center",
    gap: 10,
  },
  logo: {
    width: 28,
    height: 28,
    borderRadius: 8,
  },
  links: {
    [theme.fn.smallerThan("sm")]: {
      marginTop: 8,
    },
  },
}));

export function Footer() {
  const { classes } = useStyles();

  return (
    <div className={classes.footer}>
      <Container size={1120} className={classes.inner}>
        <Stack spacing={6}>
          <Group className={classes.brand}>
            <img
              className={classes.logo}
              src={asset("logo.png")}
              alt={`${APP_NAME} logo`}
            />
            <Text weight={700}>{APP_NAME}</Text>
          </Group>
          <Text size="sm" color="dimmed">
            Generative dog NFTs on Stellar, minted by a Soroban contract.
          </Text>
          <Text size="xs" color="dimmed">
            MIT licensed · built on the SoroDogs project by Altuğ Bakan
          </Text>
        </Stack>

        <Group spacing="lg" className={classes.links}>
          <Anchor href={REPO_URL} target="_blank" rel="noreferrer" size="sm">
            GitHub
          </Anchor>
          <Anchor
            href={`${REPO_URL}/issues`}
            target="_blank"
            rel="noreferrer"
            size="sm"
          >
            Issues
          </Anchor>
          <Anchor
            href="https://developers.stellar.org/docs/smart-contracts"
            target="_blank"
            rel="noreferrer"
            size="sm"
          >
            Soroban docs
          </Anchor>
        </Group>
      </Container>
    </div>
  );
}
