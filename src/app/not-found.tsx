import NotFoundClient from "@/components/not-found/NotFoundClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "404 — Page Not Found",
  description:
    "The requested page could not be found. Browse Teckon quality spares or contact our team.",
};

export default function NotFound(): React.JSX.Element {
  return <NotFoundClient />;
}
