import "./globals.css";

export const metadata = {
  title: "SC Tracker • LT & OTIF",
  description: "Professional LT/OTIF monthly tracking across plants"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
