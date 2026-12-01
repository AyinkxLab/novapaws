import { ActionIcon, Group, useMantineColorScheme } from "@mantine/core";
import { IconMoon, IconSun } from "@tabler/icons";
import WalletButton from "../interface/WalletButton";

export function ConnectionMenu() {
  const { colorScheme, toggleColorScheme } = useMantineColorScheme();
  const dark = colorScheme === "dark";

  return (
    <Group spacing="xs" noWrap>
      <WalletButton className="" />
      <ActionIcon
        variant="default"
        size="lg"
        radius="xl"
        onClick={() => toggleColorScheme()}
        aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      >
        {dark ? <IconSun size={18} stroke={1.5} /> : <IconMoon size={18} stroke={1.5} />}
      </ActionIcon>
    </Group>
  );
}
