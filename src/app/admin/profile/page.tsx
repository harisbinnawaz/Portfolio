"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  defaultProfile,
  profileLabels,
  type PortfolioProfile,
} from "@/lib/data/profile";
import {
  adminButtonPrimaryClass,
  adminInputClass,
  adminLabelClass,
} from "@/components/admin/admin-styles";

const fields = Object.keys(profileLabels) as (keyof PortfolioProfile)[];

export default function ProfileEditor() {
  const [form, setForm] = useState<PortfolioProfile>(defaultProfile);
  const [original, setOriginal] = useState<PortfolioProfile | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("Loading profile…");

  useEffect(() => {
    let active = true;
    async function load() {
      const { data, error } = await createClient()
        .from("portfolio_profile")
        .select("*")
        .eq("id", 1)
        .single();
      if (!active) return;
      if (error) throw new Error(error.message);
      setForm({ ...defaultProfile, ...data });
      setOriginal({ ...defaultProfile, ...data });
      setMessage("");
    }
    load().catch((error) => {
      if (active)
        setMessage(
          `Could not load profile. Check the database migration and connection. ${error.message}`,
        );
    });
    return () => {
      active = false;
    };
  }, []);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!original || saving) return;
    const changes = Object.fromEntries(
      fields
        .filter((key) => form[key].trim() !== original[key])
        .map((key) => [key, form[key].trim()]),
    );
    if (!Object.keys(changes).length) {
      setMessage("No changes to save.");
      return;
    }
    setSaving(true);
    try {
      const { data, error } = await createClient()
        .from("portfolio_profile")
        .update(changes)
        .eq("id", 1)
        .select("*")
        .single();
      if (error) throw new Error(error.message);
      setForm({ ...defaultProfile, ...data });
      setOriginal({ ...defaultProfile, ...data });
      setMessage("Profile saved.");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Could not save profile.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="max-w-2xl space-y-5">
      <h2 className="font-serif text-display-lg">Profile &amp; links</h2>
      <fieldset disabled={!original || saving} className="space-y-4">
        {fields.map((key) => (
          <label key={key} className={adminLabelClass}>
            {profileLabels[key]}
            {key === "intro" || key === "mechanics_intro" ? (
              <textarea
                className={adminInputClass}
                rows={4}
                value={form[key]}
                onChange={(event) =>
                  setForm({ ...form, [key]: event.target.value })
                }
              />
            ) : (
              <input
                className={adminInputClass}
                value={form[key]}
                type={
                  key.endsWith("_url")
                    ? "url"
                    : key === "contact_email"
                      ? "email"
                      : "text"
                }
                pattern={key.endsWith("_url") ? "https?://.+" : undefined}
                onChange={(event) =>
                  setForm({ ...form, [key]: event.target.value })
                }
              />
            )}
          </label>
        ))}
        <button className={adminButtonPrimaryClass} type="submit">
          {saving ? "Saving…" : "Save profile"}
        </button>
      </fieldset>
      <p role="status">{message}</p>
    </form>
  );
}
