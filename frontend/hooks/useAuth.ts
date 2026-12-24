import { useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore, type User } from "@/store";

function getApiBaseUrl() {
  if (typeof window !== "undefined") {
    return process.env.NEXT_PUBLIC_API_URL ?? window.location.origin;
  }

  return process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
}
const ENABLE_DEMO_AUTH =
  process.env.NEXT_PUBLIC_ENABLE_DEMO_AUTH === "true" ||
  process.env.NODE_ENV !== "production";

export function useAuth() {
  const router = useRouter();
  const {
    user,
    isAuthenticated,
    isLoading,
    setUser,
    setLoading,
    logout: storeLogout,
  } = useAuthStore();

  const login = useCallback(
    async (email: string, password: string) => {
      setLoading(true);
      try {
        const body = new URLSearchParams({
          username: email,
          password: password,
        });
        const response = await fetch(
          new URL("/api/v1/auth/login", getApiBaseUrl()).toString(),
          {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          credentials: "include",
          body,
        }
        );
        if (!response.ok) {
          const json = await response.json().catch(() => ({}));
          throw new Error(json.detail ?? "Login failed");
        }
        const data = await response.json();
        setUser(data.user as User);
        return data;
      } finally {
        setLoading(false);
      }
    },
    [setUser, setLoading],
  );

  const signup = useCallback(
    async (name: string, email: string, password: string) => {
      setLoading(true);
      try {
        const response = await fetch(
          new URL("/api/v1/auth/signup", getApiBaseUrl()).toString(),
          {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ name, email, password }),
        }
        );
        if (!response.ok) {
          const json = await response.json().catch(() => ({}));
          throw new Error(json.detail ?? "Signup failed");
        }
        return await response.json();
      } finally {
        setLoading(false);
      }
    },
    [setLoading],
  );

  const fetchUser = useCallback(async () => {
    try {
      const response = await fetch(
        new URL("/api/v1/users/me", getApiBaseUrl()).toString(),
        {
          credentials: "include",
        }
      );
      if (!response.ok) {
        throw new Error("Unable to fetch current user.");
      }
      const userData = await response.json();
      setUser(userData);
      return userData;
    } catch (error) {
      if (error instanceof TypeError && ENABLE_DEMO_AUTH) {
        const demoUser = {
          id: 1,
          email: "demo@growthikos.local",
          name: "Demo User",
          is_active: true,
        } as User;
        setUser(demoUser);
        return demoUser;
      }
      storeLogout();
      router.replace("/login");
      return null;
    }
  }, [setUser, storeLogout, router]);

  const logout = useCallback(() => {
    storeLogout();
    router.replace("/login");
  }, [storeLogout, router]);

  const requireAuth = useCallback(() => {
    if (!isAuthenticated) {
      router.replace("/login");
      return false;
    }
    return true;
  }, [isAuthenticated, router]);

  return {
    user,
    isAuthenticated,
    isLoading,
    login,
    signup,
    logout,
    fetchUser,
    requireAuth,
    getAccessToken: () => null,
  };
}

export function useRequireAuth() {
  const auth = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!auth.isAuthenticated) {
      router.replace("/login");
    }
  }, [auth.isAuthenticated, router]);

  return auth;
}
