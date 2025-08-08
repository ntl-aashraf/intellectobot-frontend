"use client";
import React, { useState, useEffect } from "react";
import { Sun, Moon } from "lucide-react";
import { useTheme } from "next-themes";
import { toggleTheme } from "@/lib/toggleTheme";
import { toast } from "sonner";
import {
  validateEmail,
  validateUserName,
  validatePassword,
} from "@/lib/validationFunctions";
import axios from "axios";
import { useAuth } from "@/hooks/AuthContext";
import { useRouter } from "next/navigation";
import Link from "next/link";

const Page = () => {
  const { signup, user } = useAuth();
  const router = useRouter();
  const [username, setUserName] = useState("");
  const [isValidUserName, setIsValidUserName] = useState(false);
  const [email, setEmail] = useState("");
  const [isValidEmail, setIsValidEmail] = useState(false);
  const [password, setPassword] = useState("");
  const [isValidPassword, setIsValidPassword] = useState(false);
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

  useEffect(() => {
    if (isValidEmail && isValidUserName && isValidPassword) {
      setSaveBtnDisabled(false);
    } else {
      setSaveBtnDisabled(true);
    }
  }, [isValidUserName, isValidEmail, isValidPassword]);

  async function validateUserNameAvailability(value: string) {
    if (!isValidUserName) {
      toast.error(
        "Username can only be alphanumeric characters and underscores, and must be at least 3 characters long."
      );
    }
    return;
  }

  async function validateEmailAvailability(value: string) {
    if (!isValidEmail) {
      toast.error("Invalid email address.");
    } else {
      toast.success("Good");
    }
    return;
  }

  function validatePasswordField() {
    if (!isValidPassword) {
      toast.error(
        "Password must be at least 8 characters long, contain one uppercase letter, one lowercase letter, one number, and one special character."
      );
    } else {
      toast.success("Good");
    }
    return;
  }

  async function handleSignupFormSubmit(event: React.FormEvent) {
    event.preventDefault();
    console.log("I'm clicked");
    setLoading(true);

    try {
      await signup(username, email, password);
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
      if (axios.isAxiosError(error)) {
        const errorMessage =
          error.response?.data?.message || "Signup failed. Please try again.";

        if (error.response?.status === 409) {
          toast.error(`Account already exists: ${errorMessage}`);
        } else if (error.response?.status === 400) {
          toast.error(`Invalid data: ${errorMessage}`);
        } else {
          toast.error(errorMessage);
        }
      } else {
        toast.error("Network error. Please try again.");
      }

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
      <h1>Sign Up</h1>
      <form className="flex flex-col gap-4 w-full max-w-md px-5">
        <div className="input-group">
          <label htmlFor="username">Username:</label>
          <input
            value={username}
            onChange={(e) => {
              setUserName(e.target.value);
              setIsValidUserName(validateUserName(e.target.value));
            }}
            onBlur={() => validateUserNameAvailability(username)}
            type="text"
            id="username"
            name="username"
            required
          />
        </div>
        <div className="input-group">
          <label htmlFor="email">Email:</label>
          <input
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setIsValidEmail(validateEmail(event.target.value));
            }}
            onBlur={() => validateEmailAvailability(email)}
            type="email"
            id="email"
            name="email"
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
              setIsValidPassword(validatePassword(e.target.value));
            }}
            onBlur={() => {
              validatePasswordField();
            }}
            id="password"
            name="password"
            required
          />
        </div>
        <div className="input-group">
          <Link href={"/login"} className="italic no-underline hover:underline">
            Already have an account? Login here
          </Link>
        </div>
        <button
          className="btn-lg"
          type="submit"
          onClick={handleSignupFormSubmit}
          disabled={saveBtnDisabled}
        >
          Sign Up
        </button>
      </form>
    </main>
  );
};

export default Page;
