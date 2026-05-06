import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./theme.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "本地项目看板",
  description: "用于管理多项目开发状态的本地优先项目看板",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
