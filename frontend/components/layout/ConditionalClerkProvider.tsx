"use client";
import { ClerkProvider } from "@clerk/nextjs";

interface Props {
  children: React.ReactNode;
  clerkKey: string;
  hasClerk: boolean;
}

export default function ConditionalClerkProvider({ children, clerkKey, hasClerk }: Props) {
  if (!hasClerk) return <>{children}</>;
  return (
    <ClerkProvider
      publishableKey={clerkKey}
      appearance={{
        variables: {
          colorBackground: "#0f0f0f",
          colorText: "#ffffff",
          colorPrimary: "#53FC18",
        },
      }}
    >
      {children}
    </ClerkProvider>
  );
}
