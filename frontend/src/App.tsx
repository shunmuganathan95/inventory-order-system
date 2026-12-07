import { AppShell } from "./components/AppShell.tsx";
import { StatusPage } from "./pages/StatusPage.tsx";

export default function App() {
  return (
    <AppShell>
      <StatusPage />
    </AppShell>
  );
}
