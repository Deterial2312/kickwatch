import type { Metadata } from "next";
import { Toaster } from "react-hot-toast";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Sidebar from "@/components/layout/Sidebar";
import ReactQueryProvider from "@/components/layout/ReactQueryProvider";

export const metadata: Metadata = {
  title: "KickWatch",
  description: "The home for gambling streamers.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ReactQueryProvider>
          <Navbar />
          <div className="flex pt-14">
            <Sidebar />
            <main className="flex-1 min-w-0 min-h-[calc(100vh-56px)]">
              {children}
            </main>
          </div>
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
  );
}
