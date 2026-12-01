import { AspectRatio, Badge, Group, Text, createStyles } from "@mantine/core";

export type TokenDataType = {
  uri: string;
  owner?: string;
  id: number | string;
  name?: string;
};

const useStyles = createStyles((theme) => ({
  card: {
    position: "relative",
    overflow: "hidden",
    borderRadius: theme.radius.lg,
    border: `1px solid ${
      theme.colorScheme === "dark"
        ? "rgba(255,255,255,0.08)"
        : "rgba(17,17,26,0.08)"
    }`,
    backgroundColor:
      theme.colorScheme === "dark" ? "rgba(255,255,255,0.02)" : theme.white,
    transition: "transform 160ms ease, box-shadow 160ms ease",
    "&:hover": {
      transform: "translateY(-3px)",
      boxShadow: theme.shadows.lg,
    },
  },
  image: {
    display: "block",
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },
  body: {
    padding: "10px 12px",
  },
  owner: {
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
    fontSize: 11,
  },
}));

export function TokenCard({ uri, owner, id, name }: TokenDataType) {
  const { classes } = useStyles();

  return (
    <div className={classes.card}>
      <AspectRatio ratio={1}>
        <img src={uri} alt={name ? `${name}, a NovaPaws dog` : "NovaPaws dog"} className={classes.image} />
      </AspectRatio>
      <Group position="apart" className={classes.body} noWrap>
        <Text weight={700} size="sm">
          {name ?? (typeof id === "number" ? `Token #${id}` : id)}
        </Text>
        {typeof id === "number" ? (
          <Badge size="xs" variant="light">
            #{id}
          </Badge>
        ) : null}
        {owner ? (
          <Text className={classes.owner} color="dimmed">
            {owner.slice(0, 4)}…{owner.slice(-4)}
          </Text>
        ) : null}
      </Group>
    </div>
  );
}
