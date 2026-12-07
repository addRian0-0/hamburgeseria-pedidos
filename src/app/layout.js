import "./globals.css";

export const metadata = {
  title: "Hamburguesería · Pedidos",
  description: "Sistema de pedidos para hamburguesería",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body className="min-h-screen text-tinta antialiased">{children}</body>
    </html>
  );
}
