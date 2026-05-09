import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cosmo Horizon",
  description: "L'observatoire IA du futur."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
