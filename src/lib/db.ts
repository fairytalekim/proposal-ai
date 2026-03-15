import { getSupabase } from "./supabase";
import type { Proposal, ProposalInsert } from "./types";

export async function saveProposal(
  data: ProposalInsert
): Promise<Proposal | null> {
  const supabase = getSupabase();
  if (!supabase) return null;

  const { data: result, error } = await supabase
    .from("proposals")
    .insert(data)
    .select()
    .single();

  if (error) throw new Error(`저장 실패: ${error.message}`);
  return result;
}

export async function getProposals(limit = 20): Promise<Proposal[]> {
  const supabase = getSupabase();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("proposals")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw new Error(`조회 실패: ${error.message}`);
  return data || [];
}

export async function getProposal(id: string): Promise<Proposal | null> {
  const supabase = getSupabase();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("proposals")
    .select("*")
    .eq("id", id)
    .single();

  if (error) return null;
  return data;
}

export async function deleteProposal(id: string): Promise<void> {
  const supabase = getSupabase();
  if (!supabase) return;

  const { error } = await supabase.from("proposals").delete().eq("id", id);
  if (error) throw new Error(`삭제 실패: ${error.message}`);
}

export async function getProposalCount(): Promise<number> {
  const supabase = getSupabase();
  if (!supabase) return 0;

  const { count, error } = await supabase
    .from("proposals")
    .select("*", { count: "exact", head: true });

  if (error) return 0;
  return count || 0;
}
