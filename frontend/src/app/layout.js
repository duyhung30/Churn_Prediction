import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "./components/Navbar";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "Churn Prediction Analytics",
  description: "Advanced customer churn prediction and analytics platform",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full dark">
      <body className={`${inter.className} min-h-full bg-gray-900 text-gray-100`}>
        <Navbar />
        <main className="container mx-auto px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </body>
    </html>
  );
}
