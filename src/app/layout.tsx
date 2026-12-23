import { Piazzolla, Instrument_Sans, Martian_Mono } from "next/font/google";
import "./globals.css";
const p = Piazzolla({ subsets: ["latin"], weight: ["400", "500"], style: ["normal", "italic"], variable: "--font-piazzolla" });
const i = Instrument_Sans({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-instrument" });
const m = Martian_Mono({ subsets: ["latin"], weight: ["400"], variable: "--font-martian" });
export const metadata = { title: "NIIMA.SOUL — Mixteca de Oaxaca" };
import { WhatsAppFlotante } from "./pagos";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="es" className={`${p.variable} ${i.variable} ${m.variable}`}><body>{children}        <WhatsAppFlotante />
      </body></html>;
}
