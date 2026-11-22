import type { ReactNode } from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Team | Gartenpflege MTK",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 pb-16 pt-4">{children}</div>;
}
