"use client";
import React, { useState, useEffect } from "react";
import { Sun, Moon } from "lucide-react";
import { useTheme } from "next-themes";
import { toggleTheme } from "@/lib/toggleTheme";
import { toast } from "sonner";
import { useAuth } from "@/hooks/AuthContext";
import Link from "next/link";
import { useRouter } from "next/navigation";

const Page = () => {
  const { login, user } = useAuth();
  const router = useRouter();
  const [usernameOrEmail, setUsernameOrEmail] = useState("");
  const [password, setPassword] = useState("");
  const [saveBtnDisabled, setSaveBtnDisabled] = useState(true);
  const [loading, setLoading] = useState(false);
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    if (user) {
      router.push("/");
      toast.error("You are already logged in.");
      return;
    }
  }, [user, router]);

  async function handleLoginFormSubmit(event: React.FormEvent) {
    event.preventDefault();
    console.log("I'm clicked");
    setLoading(true);

    try {
      await login(usernameOrEmail, password);
      router.push("/");
      // const response = await axios.post(
      //   `http://localhost:3001/api/auth/signup`,
      //   {
      //     username: username.trim(),
      //     email: email.trim().toLowerCase(),
      //     password,
      //   },
      //   {
      //     headers: {
      //       "Content-Type": "application/json",
      //     },
      //   }
      // );
      // if (response.status === 201) {
      //   toast.success("Signup successful!");
      //   console.log(response.data);
      //   // Redirect or perform further actions
      // } else {
      //   toast.error("Signup failed. Please try again.");
      // }
    } catch (error) {
      console.error("Signup error:", error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="center-flex-col h-screen">
      <span className="absolute top-8 right-8">
        <button
          className="btn-sm"
          onClick={() =>
            toggleTheme(
              (theme || "system") as "light" | "dark" | "system",
              setTheme
            )
          }
        >
          {theme === "dark" ? <Sun /> : <Moon />}
        </button>
      </span>
      <h1>Login</h1>
      <form className="flex flex-col gap-4 w-full max-w-md px-5">
        <div className="input-group">
          <label htmlFor="username">Username or Email:</label>
          <input
            value={usernameOrEmail}
            onChange={(e) => {
              setUsernameOrEmail(e.target.value);
            }}
            type="text"
            id="username"
            name="username"
            required
          />
        </div>
        <div className="input-group">
          <label htmlFor="password">Password:</label>
          <input
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
            }}
            id="password"
            name="password"
            required
          />
        </div>
        <div className="input-group">
          <Link
            href={"/signup"}
            className="italic no-underline hover:underline"
          >
            Create a new account
          </Link>
        </div>
        <button
          className="btn-lg"
          type="submit"
          onClick={handleLoginFormSubmit}
          // disabled={saveBtnDisabled}
        >
          Login Up
        </button>
      </form>
    </main>
  );
};

export default Page;
