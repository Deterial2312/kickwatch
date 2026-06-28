import type { Metadata } from "next";
import { Toaster } from "react-hot-toast";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Sidebar from "@/components/layout/Sidebar";
import MobileNav from "@/components/layout/MobileNav";
import ReactQueryProvider from "@/components/layout/ReactQueryProvider";

export const metadata: Metadata = {
  title: { default: "KickWatch", template: "%s | KickWatch" },
  description: "The #1 platform for gambling streamers. Watch slots, sports betting, poker, crash games, and more — powered by Kick.",
  keywords: ["gambling", "streams", "slots", "casino", "poker", "kick", "betting", "clips"],
  openGraph: {
    title: "KickWatch",
    description: "The #1 platform for gambling streamers.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider
      appearance={{
        variables: {
          colorPrimary: "#53FC18",
          colorBackground: "#0f0f0f",
          colorText: "#ffffff",
          colorInputBackground: "#1a1a1a",
          colorInputText: "#ffffff",
        },
        elements: {
          formButtonPrimary: {
            background: "#53FC18",
            color: "#0f0f0f",
            fontWeight: "700",
          },
          card: {
            background: "#212121",
            border: "1px solid #3d3d3d",
          },
        },
      }}
    >
      <html lang="en">
        <body>
          <ReactQueryProvider>
            <a href="#main-content" className="skip-link">Skip to main content</a>
            <Navbar />
            <div className="flex pt-14">
              <Sidebar />
              <main id="main-content" className="flex-1 min-w-0 min-h-[calc(100vh-56px)] pb-16 md:pb-0">
                {children}
              </main>
            </div>
            <MobileNav />
            <Toaster
              position="bottom-right"
              toastOptions={{
                style: {
                  background: "#212121",
                  color: "#f1f1f1",
                  border: "1px solid #3d3d3d",
                  borderRadius: "8px",
                  fontSize: "13px",
                },
                success: { iconTheme: { primary: "#53FC18", secondary: "#0f0f0f" } },
              }}
            />
          </ReactQueryProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
