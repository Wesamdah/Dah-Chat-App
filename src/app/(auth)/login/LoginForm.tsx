// "use client";

// import { z } from "zod";
// import { useRouter } from "next/navigation";
// import { useState } from "react";

// import { useForm } from "react-hook-form";
// import { zodResolver } from "@hookform/resolvers/zod";
// import { Alert, AlertDescription } from "@/components/ui/alert";
// import {
//   Form,
//   FormControl,
//   FormField,
//   FormItem,
//   FormLabel,
//   FormMessage,
// } from "@/components/ui/form";
// import { Input } from "@/components/ui/input";

// import { Eye, EyeOff } from "lucide-react";

// const loginSchema = z.object({
//   email: z.email("Invalid email address"),
//   password: z.string().min(6, "Password must be at least 6 characters long"),
// });

// type LoginValues = z.infer<typeof loginSchema>;

// export default function LoginForm() {
//   const router = useRouter();
//   const [serverError, setServerError] = useState<String | null>(null);

//   const [showPassword, setShowPassword] = useState<Boolean>(false);

//   const form = useForm<LoginValues>({
//     resolver: zodResolver(loginSchema),
//     defaultValues: {
//       email: "",
//       password: "",
//     },
//     mode: "onSubmit",
//   });

//   async function onSubmit(values: LoginValues) {
//     setServerError(null);

//     await new Promise((reslove) => setTimeout(reslove, 2000));

//     const res = await fetch("/api/auth/login", {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//       },
//       body: JSON.stringify(values),
//     });

//     const data = await res.json().catch(() => null);

//     if (!res.ok) {
//       setServerError(data?.error || "Login failed. Please try again.");
//       return;
//     }

//     // Server Components / Route Handlers: استخدم redirect("/login")

//     // Client Components (مثل LoginForm): استخدم router.push("/chat")

//     router.push("/chat");
//     router.refresh();
//   }

//   return (
//     <div className="space-y-4">
//       {serverError && (
//         <Alert>
//           <AlertDescription className="text-red-700">
//             {serverError}
//           </AlertDescription>
//         </Alert>
//       )}

//       <Form {...form}>
//         <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
//           <FormField
//             control={form.control}
//             name="email"
//             render={({ field }) => (
//               <FormItem>
//                 <FormLabel>Email</FormLabel>
//                 <FormControl>
//                   <Input
//                     autoComplete="email"
//                     placeholder="email@example.com"
//                     {...field}
//                   />
//                 </FormControl>
//                 <FormMessage />
//               </FormItem>
//             )}
//           />

//           <div className="relative w-full">
//             <FormField
//               control={form.control}
//               name="password"
//               render={({ field }) => (
//                 <FormItem>
//                   <FormLabel>Password</FormLabel>
//                   <FormControl>
//                     <Input
//                       type={showPassword ? "text" : "password"}
//                       autoComplete="off"
//                       placeholder="********"
//                       {...field}
//                     />
//                   </FormControl>
//                   <FormMessage />
//                 </FormItem>
//               )}
//             />
//             <span
//               onClick={() => setShowPassword(!showPassword)}
//               className="absolute top-1/2 right-5 cursor-pointer text-[rgba(91,134,229,0.51)] transition-colors hover:text-[#5B86E5]"
//             >
//               {showPassword ? (
//                 <EyeOff size={20} />
//               ) : (
//                 <Eye size={20} className="" />
//               )}
//             </span>
//           </div>

//           <button
//             className="w-full cursor-pointer rounded-xl bg-[#5B86E5] p-4 font-bold text-white hover:opacity-80 disabled:opacity-80"
//             type="submit"
//             disabled={form.formState.isSubmitting}
//           >
//             {form.formState.isSubmitting ? (
//               <div className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-white border-t-transparent" />
//             ) : (
//               "Login"
//             )}
//           </button>
//           <p className="text-center text-sm">
//             Dont't have an account?{"  "}
//             <span
//               className="cursor-pointer text-[#5B86E5] hover:underline hover:opacity-80"
//               onClick={() => router.push("/register")}
//             >
//               Signup here
//             </span>
//           </p>
//         </form>
//       </Form>
//     </div>
//   );
// }

"use client";

import { z } from "zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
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

// تصحيح: z.string().email()
const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters long"),
});

type LoginValues = z.infer<typeof loginSchema>;

export default function LoginForm() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState<boolean>(false);

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
    mode: "onSubmit",
  });

  async function onSubmit(values: LoginValues) {
    setServerError(null);
    await new Promise((res) => setTimeout(res, 2000));

    // ... بقية كود الـ fetch كما هو
  }

  return (
    <div className="space-y-6">
      {serverError && (
        <Alert variant="destructive">
          <AlertDescription>{serverError}</AlertDescription>
        </Alert>
      )}

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="font-semibold">Email</FormLabel>
                <FormControl>
                  <Input
                    className="h-12 text-base md:text-sm" // حجم خط 16px يمنع الـ Auto-zoom في آيفون
                    placeholder="email@example.com"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="font-semibold">Password</FormLabel>
                <div className="relative">
                  <FormControl>
                    <Input
                      type={showPassword ? "text" : "password"}
                      className="h-12 pr-12 text-base md:text-sm"
                      placeholder="********"
                      {...field}
                    />
                  </FormControl>
                  {/* وضعنا الأيقونة داخل زر لضمان عملها بشكل صحيح برمجياً */}
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 flex items-center pr-4 text-[rgba(91,134,229,0.7)] hover:text-[#5B86E5]"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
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
              "Login"
            )}
          </button>

          <p className="text-center text-sm text-gray-500">
            Don't have an account?{" "}
            <span
              className="cursor-pointer font-bold text-[#5B86E5] hover:underline"
              onClick={() => router.push("/register")}
            >
              Signup here
            </span>
          </p>
        </form>
      </Form>
    </div>
  );
}
