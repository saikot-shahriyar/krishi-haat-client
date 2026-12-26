import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { MotionProvider } from "@/components/motion";
import { ToastProvider } from "@/components/providers/toast-provider";

const geist = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "KrishiHaat | Fresh Harvest, Fair Prices",
    template: "%s | KrishiHaat",
  },
  description:
    "Connect directly with trusted agricultural operators and discover fresh harvests across Bangladesh.",
  applicationName: "KrishiHaat",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={geist.variable}>
      <body><MotionProvider><ToastProvider>{children}</ToastProvider></MotionProvider></body>
    </html>
  );
}
