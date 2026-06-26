"use client";
import { useAuth } from "@clerk/nextjs";
import { useEffect } from "react";
import { setAuthToken } from "@/lib/api";

export function useAuthToken() {
  const { getToken } = useAuth();

  useEffect(() => {
    getToken().then(setAuthToken);
  }, [getToken]);
}
