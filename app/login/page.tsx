import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { makeToken } from "@/lib/auth";

async function login(fd: FormData) {
  "use server";
  const pw = String(fd.get("password") ?? "");
  const expected = process.env.APP_PASSWORD;
  if (expected && pw === expected) {
    cookies().set("mc_auth", await makeToken(), {
      httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30,
    });
    redirect("/");
  }
  redirect("/login?e=1");
}

export default function Login({ searchParams }: { searchParams: { e?: string } }) {
  return (
    <div className="mx-auto max-w-sm p-2">
      <h1 className="mb-4">Mother Care</h1>
      <form action={login} className="card">
        <label htmlFor="pw" className="mb-2 block font-medium">Password</label>
        <input id="pw" name="password" type="password" required autoFocus className="field w-full" />
        {searchParams.e && <p className="mt-2 text-red-700">That password is not correct.</p>}
        <button className="btn btn-primary mt-4 w-full">Sign in</button>
      </form>
    </div>
  );
}
