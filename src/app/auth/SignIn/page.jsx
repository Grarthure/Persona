"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { generatePublicId } from "@/lib/publicId";

export default function SignInPage() {
  const supabase = createClient();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSocialSignIn = async (provider) => {
    const resolvedProvider = provider === 'telegram' ? 'custom:telegram' : provider;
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
    setIsLoading(true);

    try {
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) {
        toast.error(authError.message);
        return;
      }

      const user = authData.user;
      if (!user) throw new Error("No user returned");

      // Fetch user's public_id from profiles table
      let { data: profileData, error: profileError } = await supabase
        .from("profiles")
        .select("public_id")
        .eq("id", user.id)
        .single();

      if (profileError || !profileData) {
        // Auto-create profile if missing
        const publicId = generatePublicId();
        const { data: newProfile, error: createError } = await supabase
          .from("profiles")
          .upsert({
            id: user.id,
            public_id: publicId,
            email: user.email,
            name: user.user_metadata?.display_name || user.email.split("@")[0],
            username: user.user_metadata?.display_name || user.email.split("@")[0],
          })
          .select("public_id")
          .single();

        if (createError || !newProfile) {
          toast.error("Failed to initialize profile for this user");
          return;
        }
        profileData = newProfile;
      }

      toast.success("Successfully signed in");
      router.push(`/users/${profileData.public_id}/profile`);
    } catch (error) {
      console.error("Sign In Error:", error);
      toast.error("Something went wrong. Please try again");
    } finally {
      setIsLoading(false);
    }
  };

  const inputClass = "w-full px-5 py-3.5 rounded-xl outline-none transition-all border border-brand-violet/40 dark:border-white/15 bg-brand-violet/5 dark:bg-white/5 text-foreground placeholder:text-muted-foreground/40 focus:border-brand-blue/70 dark:focus:border-brand-violet/60 focus:ring-4 focus:ring-brand-blue/10 dark:focus:ring-brand-violet/10";
  const submitClass = "w-full py-3.5 rounded-xl cursor-pointer font-semibold text-sm text-white transition-all active:scale-[0.98] bg-linear-to-r from-brand-rose via-brand-violet to-brand-blue shadow-[0_8px_25px_rgba(114,9,183,0.4)] dark:shadow-[0_8px_30px_rgba(114,9,183,0.5),0_0_60px_rgba(67,97,238,0.2)] hover:opacity-90 hover:-translate-y-0.5 hover:shadow-[0_12px_35px_rgba(114,9,183,0.55)] disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center";
  const socialBtn = "group relative flex h-12 items-center justify-center rounded-xl border border-brand-violet/20 bg-brand-violet/5 transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-violet/10 hover:border-[#4285F4]";

  return (
    <div className="relative min-h-screen w-full bg-background text-foreground flex items-center justify-center overflow-hidden p-4 transition-colors duration-300">
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute -top-32 -left-32 w-[500px] h-[500px] rounded-full bg-brand-violet/20 dark:bg-brand-violet/30 blur-[100px]" />
        <div className="absolute -bottom-32 -right-32 w-[450px] h-[450px] rounded-full bg-brand-blue/15 dark:bg-brand-blue/25 blur-[100px]" />
        <div className="absolute top-1/3 right-1/4 w-[250px] h-[250px] rounded-full bg-brand-rose/10 dark:bg-brand-rose/15 blur-[80px]" />
      </div>

      <div className="relative z-10 w-full max-w-[400px]">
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
            Welcome back. Sign in to continue.
          </p>
        </div>

        <div className="p-px rounded-2xl bg-linear-to-br from-brand-violet/50 via-brand-blue/30 to-brand-cyan/20 dark:from-brand-violet/60 dark:via-brand-blue/30 dark:to-brand-cyan/30 shadow-[0_0_50px_rgba(114,9,183,0.15)] dark:shadow-[0_0_80px_rgba(114,9,183,0.25),0_30px_60px_rgba(0,0,0,0.5)]">
          <div className="bg-card/90 dark:bg-[rgba(10,8,40,0.85)] backdrop-blur-2xl rounded-2xl p-8 shadow-2xl">
            <div className="text-center mb-6">
              <h1 className="text-xl font-bold tracking-tight mb-1">Sign In</h1>
              <p className="text-xs text-muted-foreground">Choose your preferred sign-in method</p>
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
                or sign in manually
              </span>
              <div className="flex-1 border-t border-brand-violet/15 dark:border-white/8" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5 group">
                <label className="text-[11px] font-semibold ml-0.5 uppercase tracking-widest text-muted-foreground transition-colors group-focus-within:text-brand-blue dark:group-focus-within:text-brand-cyan">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5 group">
                <label className="text-[11px] font-semibold ml-0.5 uppercase tracking-widest text-muted-foreground transition-colors group-focus-within:text-brand-blue dark:group-focus-within:text-brand-cyan">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className={`${inputClass} pr-12`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className={submitClass}
                >
                  {isLoading ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Signing In...
                    </span>
                  ) : (
                    "Sign In"
                  )}
                </button>
              </div>
            </form>

            <div className="mt-6 text-center text-xs text-muted-foreground">
              Don't have an account?{" "}
              <Link href="/auth/SignUp" className="font-semibold text-brand-blue hover:underline">
                Sign Up
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
