import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "康复花园",
  description: "陪伴康复，记录每一个小小的进步。",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="zh-CN" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
