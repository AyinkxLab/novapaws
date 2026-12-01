import {
  ActionIcon,
  Anchor,
  Badge,
  Container,
  Group,
  Header,
  Text,
  createStyles,
} from "@mantine/core";
import { IconBrandGithub } from "@tabler/icons";
import { APP_NAME, HEADER_HEIGHT, REPO_URL } from "../../utils/constants";
import { asset } from "../../utils/assets";
import { ConnectionMenu } from "./ConnectionMenu";

const useStyles = createStyles((theme) => ({
  header: {
    borderBottom: `1px solid ${
      theme.colorScheme === "dark"
        ? "rgba(255,255,255,0.07)"
        : "rgba(17,17,26,0.07)"
    }`,
    backgroundColor:
      theme.colorScheme === "dark"
        ? "rgba(11,11,18,0.72)"
        : "rgba(251,250,255,0.78)",
    backdropFilter: "blur(12px)",
    position: "sticky",
    top: 0,
    zIndex: 100,
  },
  inner: {
    height: HEADER_HEIGHT,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  brand: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    textDecoration: "none",
    color: "inherit",
  },
  logo: {
    width: 34,
    height: 34,
    borderRadius: 10,
  },
  name: {
    fontWeight: 800,
    fontSize: 19,
    letterSpacing: "-0.02em",
  },
}));

export function NavBar() {
  const { classes } = useStyles();

  return (
    <Header height={HEADER_HEIGHT} className={classes.header}>
      <Container size={1120} className={classes.inner}>
        <Anchor href="#" className={classes.brand} underline={false}>
          <img
            className={classes.logo}
            src={asset("logo.png")}
            alt={`${APP_NAME} logo`}
          />
          <Text className={classes.name}>{APP_NAME}</Text>
          <Badge size="xs" variant="light" color="teal">
            testnet
          </Badge>
        </Anchor>

        <Group spacing="sm">
          <ActionIcon
            component="a"
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            size="lg"
            variant="subtle"
            aria-label="Source code on GitHub"
          >
            <IconBrandGithub size={18} stroke={1.5} />
          </ActionIcon>
          <ConnectionMenu />
        </Group>
      </Container>
    </Header>
  );
}
