import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <div className="min-h-screen bg-yt-bg flex items-center justify-center">
      <SignIn
        appearance={{
          variables: {
            colorPrimary: "#53FC18",
            colorBackground: "#212121",
            colorText: "#f1f1f1",
            colorTextSecondary: "#aaaaaa",
            colorInputBackground: "#0f0f0f",
            colorInputText: "#f1f1f1",
            borderRadius: "12px",
          },
          elements: {
            card: "shadow-2xl border border-white/10",
            headerTitle: "text-yt-text",
            formButtonPrimary: "bg-yt-green text-black font-bold hover:opacity-90",
            footerActionLink: "text-yt-green",
          },
        }}
      />
    </div>
  );
}
