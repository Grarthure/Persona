import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'

export async function GET(request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')

  if (code) {
    const supabase = await createClient()
    const { data: { user }, error } = await supabase.auth.exchangeCodeForSession(code)

    if (!error && user) {
      // Extract user details from user metadata or provider attributes
      const meta = user.user_metadata || {}
      const fullName = meta.full_name || meta.name || meta.display_name || user.email?.split("@")[0] || "User"
      const userName = meta.preferred_username || meta.user_name || meta.user_metadata?.user_name || user.email?.split("@")[0] || "user"

      // Fetch or auto-create profile to get public_id
      let { data: profileData } = await supabase
        .from("profiles")
        .select("public_id")
        .eq("id", user.id)
        .single()

      if (!profileData) {
        // Generate a public_id if not found
        const { generatePublicId } = await import("@/lib/publicId")
        const publicId = generatePublicId()
        const { data: newProfile } = await supabase
          .from("profiles")
          .upsert({
            id: user.id,
            public_id: publicId,
            email: user.email,
            name: fullName,
            username: userName,
          })
          .select("public_id")
          .single()

        profileData = newProfile
      } else {
        // Update name/username if they were missing or generic
        await supabase
          .from("profiles")
          .update({
            name: fullName,
            username: userName,
          })
          .eq("id", user.id)
      }

      const publicId = profileData?.public_id
      if (publicId) {
        return NextResponse.redirect(`${origin}/users/${publicId}/profile`)
      }
    }
  }

  return NextResponse.redirect(`${origin}/auth/SignIn?error=auth_callback_failed`)
}
