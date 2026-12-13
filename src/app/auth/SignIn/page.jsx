"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { generatePublicId } from "@/lib/publicId";

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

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
          <div className="backdrop-blur-2xl rounded-2xl p-7 bg-white/80 dark:bg-[rgba(10,8,40,0.75)] relative overflow-hidden transition-all duration-300">
            <div className="absolute top-0 left-[15%] right-[15%] h-px bg-linear-to-r from-transparent via-brand-violet/30 dark:via-white/15 to-transparent" />

            <div className="flex justify-center mb-6">
              <div className="flex items-center gap-2 px-3 py-1 rounded-full border border-brand-blue/20 dark:border-brand-cyan/15 bg-brand-blue/5 dark:bg-brand-cyan/5">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-cyan shadow-[0_0_6px_#4CC9F0]" />
                <span className="text-[10px] font-semibold tracking-[0.15em] text-brand-blue dark:text-brand-cyan uppercase">Secure Access</span>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5 group">
                <label className="text-[11px] font-semibold ml-0.5 uppercase tracking-widest text-muted-foreground transition-colors group-focus-within:text-brand-blue dark:group-focus-within:text-brand-cyan">
                  Email
                </label>
                <input required type="email" placeholder="name@aletheia.com" className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>

              <div className="space-y-1.5 group">
                <div className="flex justify-between items-center">
                  <label className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground transition-colors group-focus-within:text-brand-blue dark:group-focus-within:text-brand-cyan">
                    Password
                  </label>
                  <Link href="#" className="text-[11px] font-semibold text-brand-blue hover:text-brand-violet dark:text-brand-cyan dark:hover:text-brand-blue transition-colors">
                    Forgot?
                  </Link>
                </div>
                <div className="relative">
                  <input required type={showPassword ? "text" : "password"} placeholder="••••••••••" className={inputClass} value={password} onChange={(e) => setPassword(e.target.value)} />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="hover:scale-110 transition-all duration-200 absolute cursor-pointer right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-brand-cyan transition-colors">
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <button disabled={isLoading} className={submitClass}>
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Sign In →"}
              </button>
            </form>

            <p className="text-center mt-6 text-sm text-muted-foreground">
              No account?{" "}
              <Link href="/auth/SignUp" className="font-semibold text-foreground underline underline-offset-4 decoration-brand-violet hover:text-brand-violet transition-all">
                Sign up
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
