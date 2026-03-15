import type { Database } from "./database.types";

export type Proposal = Database["public"]["Tables"]["proposals"]["Row"];
export type ProposalInsert = Database["public"]["Tables"]["proposals"]["Insert"];
