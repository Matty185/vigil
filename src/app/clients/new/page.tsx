import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/server";

export const metadata = { title: "Add Client" };

async function addClient(formData: FormData) {
  "use server";
  const db = createAdminClient();
  await db.from("clients").insert({
    name: formData.get("name") as string,
    url: (formData.get("url") as string).replace(/\/$/, ""),
    vercel_project_id: (formData.get("vercel_project_id") as string) || null,
    vercel_token: (formData.get("vercel_token") as string) || null,
    github_repo: (formData.get("github_repo") as string) || null,
  });
  redirect("/");
}

const inputClass =
  "w-full bg-[#1E1E1E] border border-[#2A2A2A] text-white text-sm px-3 py-2.5 focus:outline-none focus:border-[#555] transition-colors placeholder:text-[#444]";
const labelClass = "block text-xs font-medium text-[#888] mb-1.5 uppercase tracking-wider";

export default function NewClientPage() {
  return (
    <div className="max-w-lg mx-auto px-4 py-10">
      <div className="mb-8">
        <a href="/" className="text-[#666] text-xs hover:text-white transition-colors">← Dashboard</a>
        <h1 className="text-xl font-bold mt-3">Add Client</h1>
      </div>

      <form action={addClient} className="flex flex-col gap-5">
        <div>
          <label className={labelClass}>Client Name *</label>
          <input name="name" required placeholder="Northside BJJ" className={inputClass} />
        </div>

        <div>
          <label className={labelClass}>Website URL *</label>
          <input name="url" type="url" required placeholder="https://example.com" className={inputClass} />
        </div>

        <div className="border-t border-[#1E1E1E] pt-5">
          <p className="text-xs text-[#555] mb-4 uppercase tracking-wider">Vercel integration (optional — enables auto-redeploy & log diagnosis)</p>

          <div className="flex flex-col gap-4">
            <div>
              <label className={labelClass}>Vercel Project ID</label>
              <input name="vercel_project_id" placeholder="prj_xxxxxxxxxxxx" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Vercel API Token</label>
              <input name="vercel_token" type="password" placeholder="xxxxxxxxxx" className={inputClass} />
            </div>
          </div>
        </div>

        <div>
          <label className={labelClass}>GitHub Repo (optional)</label>
          <input name="github_repo" placeholder="https://github.com/user/repo" className={inputClass} />
        </div>

        <button
          type="submit"
          className="bg-white text-black text-sm font-semibold px-6 py-3 hover:bg-[#e0e0e0] transition-colors mt-2"
        >
          Add Client
        </button>
      </form>
    </div>
  );
}
