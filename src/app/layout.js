import "./globals.css";

export const metadata = {
  title: "Hamburguesería · Pedidos",
  description: "Sistema de pedidos para hamburguesería",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body className="min-h-screen bg-stone-100 text-stone-900 antialiased">{children}</body>
    </html>
  );
}
