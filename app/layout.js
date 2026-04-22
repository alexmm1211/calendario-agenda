import "./globals.css";

export const metadata = {
  title: "Calendario Agenda",
  description: "Calendario mensual con agenda local usando Next.js y localStorage"
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
