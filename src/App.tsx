import {
  Box,
  ColorScheme,
  ColorSchemeProvider,
  Container,
  MantineProvider,
} from "@mantine/core";
import { useLocalStorage } from "@mantine/hooks";
import { useEffect } from "react";

import { NavBar } from "./components/navbar/NavBar";
import { MainPage } from "./components/MainPage";
import { WalletProvider } from "./providers/WalletProvider";
import { Footer } from "./components/footer/Footer";

function App() {
  // Read the OS preference on first render and store the resolved value: with
  // Mantine's effect-based default the stored value is captured as "light"
  // before the media query resolves, so a dark OS still booted light.
  const prefersDark =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;
  const [colorScheme, setColorScheme] = useLocalStorage<ColorScheme>({
    key: "mantine-color-scheme",
    defaultValue: prefersDark ? "dark" : "light",
    getInitialValueInEffect: false,
  });

  const toggleColorScheme = (value?: ColorScheme) =>
    setColorScheme(value || (colorScheme === "dark" ? "light" : "dark"));

  // Keep the document canvas, overscroll area and native controls in step.
  useEffect(() => {
    const root = document.documentElement;
    root.style.backgroundColor = colorScheme === "dark" ? "#0b0b12" : "#fbfaff";
    root.style.colorScheme = colorScheme;
  }, [colorScheme]);

  return (
    <ColorSchemeProvider
      colorScheme={colorScheme}
      toggleColorScheme={toggleColorScheme}
    >
      <MantineProvider
        withGlobalStyles
        withNormalizeCSS
        theme={{
          colorScheme,
          primaryColor: "grape",
          defaultRadius: "md",
          fontFamily:
            "Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif",
          headings: {
            fontFamily:
              "Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif",
            fontWeight: 800,
          },
        }}
      >
        <WalletProvider>
          {/* sx runs inside the provider, so the canvas follows the toggle. */}
          <Box
            sx={(theme) => ({
              minHeight: "100vh",
              display: "flex",
              flexDirection: "column",
              background:
                theme.colorScheme === "dark"
                  ? "radial-gradient(1200px 600px at 15% -10%, rgba(112,72,232,0.22), transparent 60%), radial-gradient(900px 500px at 90% 0%, rgba(32,201,151,0.14), transparent 55%), #0b0b12"
                  : "radial-gradient(1200px 600px at 15% -10%, rgba(112,72,232,0.16), transparent 60%), radial-gradient(900px 500px at 90% 0%, rgba(32,201,151,0.12), transparent 55%), #fbfaff",
            })}
          >
            <NavBar />
            <Container size={1120} pt={40} sx={{ flex: 1, paddingBottom: 40 }}>
              <MainPage />
            </Container>
            <Footer />
          </Box>
        </WalletProvider>
      </MantineProvider>
    </ColorSchemeProvider>
  );
}

export default App;
