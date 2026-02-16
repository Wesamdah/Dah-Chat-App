import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import RegisterForm from "./RegisterForm";

export default function RegisterPage() {
  return (
    <main className="flex min-h-screen w-full flex-col bg-[rgba(91,134,229,0.51)] lg:flex-row">
      <Card className="flex w-full flex-1 flex-col items-center justify-center rounded-t-[40px] border-none p-6 shadow-2xl lg:h-screen lg:w-4/7 lg:rounded-l-none lg:rounded-r-[70px]">
        <div className="w-full">
          <CardHeader className="w-full text-center lg:text-left">
            <CardTitle className="text-3xl font-bold lg:text-2xl">
              Create Account
            </CardTitle>
          </CardHeader>
          <CardContent className="w-full">
            <RegisterForm />
          </CardContent>
        </div>
      </Card>

      <div className="flex w-full flex-col items-center py-12 lg:w-3/7 lg:py-25">
        <div className="flex flex-col items-center px-6 text-center text-xl text-white lg:items-start lg:text-left">
          <p className="text-lg md:text-xl">Join Dah-Chat today</p>
          <p className="hidden opacity-90 md:block md:text-xl">
            Create an account and start meaningful conversations
          </p>
          <p className="mt-4 text-4xl font-bold text-[#5B86E5] lg:text-3xl">
            Dah-Chat
          </p>
          <p className="mt-2 text-sm opacity-80 lg:text-base">
            Connect, chat, and stay in touch
          </p>
        </div>

        <div className="mt-10 flex h-32 w-32 items-center rounded-2xl bg-[#5B86E5] drop-shadow-2xl lg:mt-auto lg:h-46 lg:w-46 lg:rounded-l-none lg:rounded-r-[70px]">
          <span className="w-full text-center text-7xl font-bold text-[#ABC1F2] lg:text-[122px]">
            D
          </span>
        </div>
      </div>
    </main>
  );
}
