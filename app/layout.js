import { Archivo } from "next/font/google";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo" });

export const metadata = {
  title: "Calendario Agenda",
  description: "Calendario mensual para organizar tus tareas de cada día"
};

export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#dfe6ee" },
    { media: "(prefers-color-scheme: dark)", color: "#0f1621" }
  ]
};

export default function RootLayout({ children }) {
  return (
    <html lang="es" className={archivo.variable}>
      <body>{children}</body>
    </html>
  );
}
