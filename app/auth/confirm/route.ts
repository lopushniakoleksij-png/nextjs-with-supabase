import { createClient } from "@/lib/supabase/server";
import { safeInternalReturnPath } from "@/lib/auth/safe-return-url";
import { type EmailOtpType } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { type NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const token_hash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const next = safeInternalReturnPath(searchParams.get("next"));

  if (token_hash && type) {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash,
    });

    if (!error) {
      redirect(next);
    }

    redirect("/auth/error?error=" + encodeURIComponent(error.message || "Verification failed"));
  }

  redirect("/auth/error?error=Missing%20verification%20link%20details");
}
