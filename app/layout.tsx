import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sangeeta Beauty Parlour | Timeless Beauty, Effortless Care",
  description:
    "Check live Open/Closed status, explore available beauty services, book appointments, track your visit history, and enjoy waiting-room games at Sangeeta Beauty Parlour.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
