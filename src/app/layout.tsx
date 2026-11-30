import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppStoreProvider } from "@/lib/state/app-store";
import { AppShell } from "@/components/app-shell";

export const metadata: Metadata = {
  title: {
    default: "ExcelQuest — Learn Excel step by step",
    template: "%s · ExcelQuest",
  },
  description:
    "A guided, gamified path from spreadsheet basics to confident Excel use. Practise in an in-browser simulator — not Microsoft Excel.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0f766e",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans">
        <AppStoreProvider>
          <AppShell>{children}</AppShell>
        </AppStoreProvider>
      </body>
    </html>
  );
}
