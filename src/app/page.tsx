import Image from "next/image";
import Link from "next/link";

export default function Home() {
  const developerName = "Wessam Dahrouj";

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans transition-colors duration-500 dark:bg-black">
      <main className="flex min-h-[80vh] w-full max-w-3xl flex-col items-center justify-between rounded-3xl border border-zinc-200 bg-white px-8 py-16 shadow-xl transition-all sm:px-16 sm:py-24 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex flex-col items-center gap-4">
          <Image
            className="transition-transform hover:scale-105 dark:invert"
            src="/next.svg"
            alt="Next.js logo"
            width={120}
            height={24}
            priority
          />
          <span className="font-mono text-xs tracking-widest text-zinc-400 uppercase">
            Version 15.0
          </span>
        </div>

        <div className="flex w-full flex-col items-center gap-6 text-center sm:items-start sm:text-left">
          <h1 className="text-4xl font-extrabold tracking-tight text-black dark:text-zinc-50">
            Dah-Chat Applicataion
            <span className="mt-2 block text-2xl text-blue-400">
              By-{developerName}
            </span>
          </h1>

          <p className="max-w-md text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">
            welcome to my Next.js 15 portfolio project! This is a simple chat
            application built using the latest features of Next.js, including
            the App Router and React 19. The app is designed to demonstrate my
            skills in building modern web applications with a focus on
            performance, scalability, and user experience. Feel free to explore
            the code and check out the live demo!
          </p>

          <div className="mt-4 grid w-full grid-cols-2 gap-4">
            <div className="rounded-xl border border-zinc-100 bg-zinc-50 p-4 dark:border-zinc-700 dark:bg-zinc-800">
              <h3 className="mb-2 text-sm font-bold text-zinc-900 dark:text-zinc-100">
                technologies used:
              </h3>
              <ul className="space-y-1 text-sm text-zinc-500">
                <li>• Next.js 15 (App Router)</li>
                <li>• React 19</li>
                <li>• TypeScript</li>
              </ul>
            </div>
            <div className="rounded-xl border border-zinc-100 bg-zinc-50 p-4 dark:border-zinc-700 dark:bg-zinc-800">
              <h3 className="mb-2 text-sm font-bold text-zinc-900 dark:text-zinc-100">
                tools & libraries:
              </h3>
              <ul className="space-y-1 text-sm text-zinc-500">
                <li>• Tailwind CSS (Styling)</li>
                <li>• Lucide Icons</li>
                <li>• Vercel Deployment</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-8 flex w-full flex-col gap-4 sm:flex-row sm:justify-center">
          <Link
            href="/chat"
            className="flex h-14 w-full items-center justify-center gap-3 rounded-2xl bg-black text-lg font-bold text-white shadow-lg transition-all hover:scale-[1.02] hover:bg-zinc-800 active:scale-95 md:w-[220px] dark:bg-zinc-50 dark:text-black dark:hover:bg-zinc-200"
          >
            Start Chatting Now
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m5 12 7-7 7 7" />
              <path d="M12 19V5" />
            </svg>
          </Link>

          <a
            className="flex h-14 w-full items-center justify-center rounded-2xl border-2 border-zinc-200 px-5 text-zinc-600 transition-all hover:border-zinc-300 hover:bg-zinc-50 md:w-[180px] dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800"
            href="https://github.com/Wesamdah/Dah-Chat-App"
            target="_blank"
            rel="noopener noreferrer"
          >
            Github Project
          </a>
        </div>
      </main>
    </div>
  );
}
