import { Group, Loader, Stack, Text } from "@mantine/core";
import { useState } from "react";
import { useContractValue } from "../hooks/useContractValue";
import { useWalletContext } from "../hooks/useWalletContext";
import { addressScVal } from "../utils/contract";
import { toNumber } from "../utils/convert";
import { InitialPage } from "./pages/InitialPage";
import { AfterMintPage } from "./pages/AfterMintPage";
import { BeforeMintPage } from "./pages/BeforeMintPage";
import { FundPage } from "./pages/FundPage";

export function MainPage() {
  const { address, networkDetails } = useWalletContext();
  const [minted, setMinted] = useState<boolean>(false);
  const [funded, setFunded] = useState<boolean>(false);

  const handleMinted = () => {
    setMinted(true);
  };

  const handleFunded = () => {
    setFunded(true);
  };

  const balance = useContractValue({
    address,
    func: "balance",
    params: address ? [addressScVal(address)] : undefined,
  });

  if (!address || !networkDetails) {
    return <InitialPage />;
  }

  if (balance.loading) {
    return (
      <Stack align="center" spacing="sm" py={80}>
        <Loader />
        <Group>
          <Text color="dimmed">Reading your balance from the contract…</Text>
        </Group>
      </Stack>
    );
  }

  if (!funded && !minted && balance.error) {
    return <FundPage address={address} handleFunded={handleFunded} />;
  }

  const held = toNumber(balance.data);

  if (minted || held > 0) return <AfterMintPage />;

  return <BeforeMintPage handleMinted={handleMinted} />;
}
