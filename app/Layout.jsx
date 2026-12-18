import "./globals.css";

export const metadata = {
  title: "MRU ICEMS — CV Millati Rekayasa Utama",
  description: "Lean Enterprise Integrated Construction Management System",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
