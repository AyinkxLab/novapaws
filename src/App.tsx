import {
  ColorScheme,
  ColorSchemeProvider,
  Container,
  MantineProvider,
  createStyles,
} from "@mantine/core";
import { useColorScheme, useLocalStorage } from "@mantine/hooks";

import { NavBar } from "./components/navbar/NavBar";
import { MainPage } from "./components/MainPage";
import { WalletProvider } from "./providers/WalletProvider";
import { Footer } from "./components/footer/Footer";

const useStyles = createStyles((theme) => ({
  page: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    background:
      theme.colorScheme === "dark"
        ? "radial-gradient(1200px 600px at 15% -10%, rgba(112,72,232,0.28), transparent 60%), radial-gradient(900px 500px at 90% 0%, rgba(32,201,151,0.16), transparent 55%), #0b0b12"
        : "radial-gradient(1200px 600px at 15% -10%, rgba(112,72,232,0.16), transparent 60%), radial-gradient(900px 500px at 90% 0%, rgba(32,201,151,0.12), transparent 55%), #fbfaff",
  },
  main: {
    flex: 1,
    paddingBottom: 40,
  },
}));

function App() {
  const { classes } = useStyles();
  const preferredColorScheme = useColorScheme();
  const [colorScheme, setColorScheme] = useLocalStorage<ColorScheme>({
    key: "mantine-color-scheme",
    defaultValue: preferredColorScheme,
  });

  const toggleColorScheme = (value?: ColorScheme) =>
    setColorScheme(value || (colorScheme === "dark" ? "light" : "dark"));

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
          <div className={classes.page}>
            <NavBar />
            <Container size={1120} className={classes.main} pt={40}>
              <MainPage />
            </Container>
            <Footer />
          </div>
        </WalletProvider>
      </MantineProvider>
    </ColorSchemeProvider>
  );
}

export default App;
