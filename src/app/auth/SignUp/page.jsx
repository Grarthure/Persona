"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { generatePublicId } from "@/lib/publicId";

export default function SignUpPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [nickname, setNickname] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const PASSWORD_RULES = [
    { id: "len", label: "At least 8 characters", test: (p) => p.length >= 8 },
    { id: "upper", label: "One uppercase letter (A-Z)", test: (p) => /[A-Z]/.test(p) },
    { id: "lower", label: "One lowercase letter (a-z)", test: (p) => /[a-z]/.test(p) },
    { id: "num", label: "One number (0-9)", test: (p) => /\d/.test(p) },
  ];

  const handleSocialSignIn = async (provider) => {
    const resolvedProvider = provider === 'telegram' ? 'custom:telegram' : provider
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: resolvedProvider,
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) throw error;
    } catch (error) {
      console.error("OAuth error:", error);
      toast.error(error.message || `Failed to sign in with ${provider}`);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const failed = PASSWORD_RULES.filter((r) => !r.test(password));
    if (failed.length) {
      toast.error(`Password: ${failed.map((r) => r.label.toLowerCase()).join(", ")}`);
      return;
    }

    setIsLoading(true);

    try {
      // 1. Sign up with Supabase Auth and pass nickname in metadata
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            display_name: nickname,
          },
        },
      });

      if (authError) throw authError;

      const user = authData?.user;
      if (user) {
        // Check or create profile with public_id
        const { data: existingProfile } = await supabase
          .from("profiles")
          .select("public_id")
          .eq("id", user.id)
          .single();

        let publicId = existingProfile?.public_id;

        if (!publicId) {
          publicId = generatePublicId();
          await supabase.from("profiles").upsert({
            id: user.id,
            public_id: publicId,
            name: nickname || email.split("@")[0],
            username: nickname || email.split("@")[0],
            email: email,
          });
        }

        if (authData.session) {
          toast.success("Account successfully created!");
          router.push(`/users/${publicId}/profile`);
          return;
        }
      }

      toast.success("Account successfully created! Please check your email to confirm.", { position: "top-center", duration: 4000 });
      router.push("/auth/SignIn");
    } catch (error) {
      console.error("Sign Up Error:", error);
      toast.error(error.message || "Failed to create account. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const inputClass =
    "w-full px-5 py-3.5 rounded-xl outline-none transition-all border border-brand-violet/40 dark:border-white/15 bg-brand-violet/5 dark:bg-white/5 text-foreground placeholder:text-muted-foreground/40 focus:border-brand-blue/70 dark:focus:border-brand-violet/60 focus:ring-4 focus:ring-brand-blue/10 dark:focus:ring-brand-violet/10";

  const submitClass =
    "w-full py-3.5 rounded-xl cursor-pointer font-semibold text-sm text-white transition-all active:scale-[0.98] bg-linear-to-r from-brand-rose via-brand-violet to-brand-blue shadow-[0_8px_25px_rgba(114,9,183,0.4)] dark:shadow-[0_8px_30px_rgba(114,9,183,0.5),0_0_60px_rgba(67,97,238,0.2)] hover:opacity-90 hover:-translate-y-0.5 hover:shadow-[0_12px_35px_rgba(114,9,183,0.55)] disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center";
  const socialBtn =
    "group relative flex h-12 items-center justify-center rounded-xl border border-brand-violet/20 bg-brand-violet/5 transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-violet/10 hover:border-[#4285F4]";

  return (
    <div className="relative min-h-screen w-full bg-background text-foreground flex items-center justify-center overflow-hidden p-4 transition-colors duration-300">
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute -top-32 -left-32 w-125 h-125 rounded-full bg-brand-violet/20 dark:bg-brand-violet/30 blur-[100px]" />
        <div className="absolute -bottom-32 -right-32 w-112.5 h-112.5 rounded-full bg-brand-blue/15 dark:bg-brand-blue/25 blur-[100px]" />
        <div className="absolute top-1/3 right-1/4 w-62.5 h-62.5 rounded-full bg-brand-rose/10 dark:bg-brand-rose/15 blur-[80px]" />
      </div>

      <div className="relative z-10 w-full max-w-102.5">
        <div className="text-center mb-10">
          <Link href="/">
            <div className="inline-flex flex-col items-center gap-2 cursor-pointer group">
              <span className="font-saira-stencil text-4xl tracking-[0.25em] bg-linear-to-b from-foreground via-foreground to-foreground/40 bg-clip-text text-transparent group-hover:to-foreground/70 transition-all">
                Persona
              </span>
              <span className="w-12 h-px bg-linear-to-r from-transparent via-brand-violet to-transparent" />
            </div>
          </Link>

          <p className="text-sm text-muted-foreground/70 mt-4 tracking-[0.08em] font-light">
            Create your account and begin.
          </p>
        </div>

        <div className="p-px rounded-2xl bg-linear-to-br from-brand-violet/50 via-brand-blue/30 to-brand-cyan/20 dark:from-brand-violet/60 dark:via-brand-blue/30 dark:to-brand-cyan/30 shadow-[0_0_50px_rgba(114,9,183,0.15)] dark:shadow-[0_0_80px_rgba(114,9,183,0.25),0_30px_60px_rgba(0,0,0,0.5)]">
          <div className="backdrop-blur-2xl rounded-2xl p-7 bg-white/80 dark:bg-[rgba(10,8,40,0.75)] relative overflow-hidden transition-all duration-300">
            <div className="absolute top-0 left-[15%] right-[15%] h-px bg-linear-to-r from-transparent via-brand-violet/30 dark:via-white/15 to-transparent" />

            <div className="flex justify-center mb-6">
              <div className="flex items-center gap-2 px-3 py-1 rounded-full border border-brand-blue/20 dark:border-brand-cyan/15 bg-brand-blue/5 dark:bg-brand-cyan/5">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-cyan shadow-[0_0_6px_#4CC9F0]" />
                <span className="text-[10px] font-semibold tracking-[0.15em] text-brand-blue dark:text-brand-cyan uppercase">
                  Join Persona
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 mb-8">
              <button type="button" onClick={() => handleSocialSignIn("google")} className={`${socialBtn}`}>
                <div className="absolute inset-0 rounded-xl opacity-0 blur-md transition-opacity duration-300 group-hover:opacity-20 bg-[#4285F4] cursor-pointer" />
                <svg className="cursor-pointer relative z-10 w-5 h-5" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                </svg>
              </button>
              <button type="button" onClick={() => handleSocialSignIn("github")} className={`${socialBtn}`}>
                <div className="absolute inset-0 rounded-xl opacity-0 blur-md transition-opacity duration-300 group-hover:opacity-20 bg-[#24292e] cursor-pointer" />
                <svg className="cursor-pointer relative z-10 w-5 h-5 text-foreground" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M11.4 24H0V12.6h11.4V24zM24 24H12.6V12.6H24V24zM11.4 11.4H0V0h11.4v11.4zM24 11.4H12.6V0H24v11.4z" />
                </svg>
              </button>
              <button type="button" onClick={() => handleSocialSignIn("telegram")} className={`${socialBtn}`}>
                <div className="absolute inset-0 rounded-xl opacity-0 blur-md transition-opacity duration-300 group-hover:opacity-20 bg-[#2AABEE] cursor-pointer" />
                <svg className="cursor-pointer relative z-10 w-5 h-5 text-[#2AABEE]" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69.01-.03.01-.14-.07-.2-.08-.06-.19-.04-.27-.02-.12.03-1.99 1.27-5.63 3.72-.53.36-1.01.54-1.44.53-.47-.01-1.37-.26-2.03-.48-.82-.27-1.47-.42-1.42-.88.03-.24.35-.49.96-.75 3.78-1.65 6.31-2.74 7.58-3.27 3.61-1.51 4.36-1.77 4.85-1.78.11 0 .35.03.5.15.13.11.17.28.19.4-.02.13-.01.38-.03.53z" />
                </svg>
              </button>
            </div>

            <div className="relative my-6 flex items-center">
              <div className="flex-1 border-t border-brand-violet/15 dark:border-white/8" />
              <span className="px-4 text-[10px] rounded-full uppercase tracking-[0.25em] font-semibold text-muted-foreground/60 bg-white/80 dark:bg-[rgba(10,8,40,0.75)]">
                or create manually
              </span>
              <div className="flex-1 border-t border-brand-violet/15 dark:border-white/8" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5 group">
                <label className="text-[11px] font-semibold ml-0.5 uppercase tracking-widest text-muted-foreground transition-colors group-focus-within:text-brand-blue dark:group-focus-within:text-brand-cyan">
                  Nickname
                </label>
                <input required type="text" value={nickname} onChange={(e) => setNickname(e.target.value)} placeholder="nickname" className={inputClass} />
              </div>

              <div className="space-y-1.5 group">
                <label className="text-[11px] font-semibold ml-0.5 uppercase tracking-widest text-muted-foreground transition-colors group-focus-within:text-brand-blue dark:group-focus-within:text-brand-cyan">
                  Email
                </label>
                <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@gmail.com" className={inputClass} />
              </div>

              <div className="space-y-1.5 group">
                <label className="text-[11px] font-semibold ml-0.5 uppercase tracking-widest text-muted-foreground transition-colors group-focus-within:text-brand-blue dark:group-focus-within:text-brand-cyan">
                  Password
                </label>

                <div className="relative">
                  <input
                    required
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className={inputClass}
                  />

                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="hover:scale-110 transition-all duration-200 absolute cursor-pointer right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-brand-cyan">
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <button disabled={isLoading} className={submitClass}>
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Create Account →"}
              </button>
            </form>

            <p className="text-center mt-6 text-sm text-muted-foreground">
              Already with us?{" "}
              <Link
                href="/auth/SignIn"
                className="font-semibold text-foreground underline underline-offset-4 decoration-brand-violet hover:text-brand-violet transition-all"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
