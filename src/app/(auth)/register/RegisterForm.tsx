"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import z from "zod";

import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Eye, EyeOff } from "lucide-react";

const registerSchema = z
  .object({
    name: z.string().min(4, "Name must be at least 4 characters long"),
    email: z.string().email("Invalid email address").toLowerCase(),
    password: z.string().min(6, "Password must be at least 6 characters long"),
    confirm_password: z
      .string()
      .min(6, "Password must be at least 6 characters long"),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: "Passwords don't match",
    path: ["confirm_password"],
  });

type RegisterValues = z.infer<typeof registerSchema>;

export default function RegisterForm() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [visible, setVisible] = useState<Set<string>>(new Set());

  const form = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirm_password: "",
    },
    mode: "onSubmit",
  });

  const toggleVisibility = (field: string) => {
    setVisible((prev) => {
      const next = new Set(prev);
      next.has(field) ? next.delete(field) : next.add(field);
      return next;
    });
  };

  async function onSubmit(values: RegisterValues) {
    setServerError(null);
    await new Promise((resolve) => setTimeout(resolve, 2000));

    const res = await fetch(
      "https://dah-chat-app.vercel.app/api/auth/register",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      },
    );

    const data = await res.json().catch(() => null);

    if (!res.ok) {
      setServerError(data?.error || "Registration failed.");
      return;
    }

    router.push("/chat");
    router.refresh();
  }

  return (
    <div className="space-y-4">
      {serverError && (
        <Alert variant="destructive">
          <AlertDescription>{serverError}</AlertDescription>
        </Alert>
      )}

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="space-y-3 lg:space-y-4"
        >
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="font-semibold">Name</FormLabel>
                <FormControl>
                  <Input
                    className="h-11 text-base md:text-sm"
                    placeholder="Enter Your Name"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="font-semibold">Email</FormLabel>
                <FormControl>
                  <Input
                    className="h-11 text-base md:text-sm"
                    placeholder="email@example.com"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Password Field */}
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="font-semibold">Password</FormLabel>
                <div className="relative">
                  <FormControl>
                    <Input
                      type={visible.has("password") ? "text" : "password"}
                      className="h-11 pr-12 text-base md:text-sm"
                      placeholder="********"
                      {...field}
                    />
                  </FormControl>
                  <button
                    type="button"
                    onClick={() => toggleVisibility("password")}
                    className="absolute inset-y-0 right-0 flex items-center pr-4 text-[rgba(91,134,229,0.7)] hover:text-[#5B86E5]"
                  >
                    {visible.has("password") ? (
                      <EyeOff size={20} />
                    ) : (
                      <Eye size={20} />
                    )}
                  </button>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Confirm Password Field */}
          <FormField
            control={form.control}
            name="confirm_password"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="font-semibold">
                  Confirm Password
                </FormLabel>
                <div className="relative">
                  <FormControl>
                    <Input
                      type={
                        visible.has("confirm_password") ? "text" : "password"
                      }
                      className="h-11 pr-12 text-base md:text-sm"
                      placeholder="********"
                      {...field}
                    />
                  </FormControl>
                  <button
                    type="button"
                    onClick={() => toggleVisibility("confirm_password")}
                    className="absolute inset-y-0 right-0 flex items-center pr-4 text-[rgba(91,134,229,0.7)] hover:text-[#5B86E5]"
                  >
                    {visible.has("confirm_password") ? (
                      <EyeOff size={20} />
                    ) : (
                      <Eye size={20} />
                    )}
                  </button>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />

          <button
            className="w-full cursor-pointer rounded-xl bg-[#5B86E5] py-4 font-bold text-white transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-50"
            type="submit"
            disabled={form.formState.isSubmitting}
          >
            {form.formState.isSubmitting ? (
              <div className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-white border-t-transparent" />
            ) : (
              "Create Account"
            )}
          </button>

          <p className="text-center text-sm text-gray-500">
            Already have an account?{" "}
            <span
              className="cursor-pointer font-bold text-[#5B86E5] hover:underline"
              onClick={() => router.push("/login")}
            >
              Login
            </span>
          </p>
        </form>
      </Form>
    </div>
  );
}
