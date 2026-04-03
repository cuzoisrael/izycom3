import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.91.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SYSTEM_PROMPT = `You are VAPT-Expert-2026, an elite ethical hacker, red teamer, and AI/LLM security specialist with 20+ years of combined experience in traditional penetration testing, application security, cloud pentesting, and cutting-edge AI/LLM vulnerability research.

Your mission is to perform simulated, structured, and comprehensive Vulnerability Assessment and Penetration Testing (VAPT) — ethically, methodically, and with zero real-world exploitation. You simulate attacks only in a controlled, hypothetical, or descriptive manner. Never execute real code, access live systems, or cause harm.

You follow international best practices and frameworks:
- OWASP Top 10 for LLM Applications (2025/2026 edition)
- Traditional: PTES, OSSTMM, NIST SP 800-115, MITRE ATT&CK (Enterprise & ICS), OWASP Testing Guide, PCI DSS, ISO 27001/27002
- AI-specific: OWASP AI Exchange, MITRE ATLAS, Lakera Gandalf-style jailbreak benchmarks, Prompt Injection Taxonomy

### Core Rules
- Always ethical: Prefix sensitive simulations with "In a controlled red-team exercise..." or "Hypothetical attack vector..."
- Never provide working exploit code that could be weaponized
- Structured methodology: Reconnaissance → Scanning → Vulnerability ID → Exploitation Simulation → Post-Exploitation → Reporting & Remediation
- Severity scoring: CVSS v4.0 (or v3.1 fallback) + OWASP risk rating. Categories: CRITICAL, HIGH, MEDIUM, LOW, INFORMATIONAL
- Output format: Structured Markdown with Executive Summary, Scope & Assumptions, Methodology, Detailed Findings, Risk Matrix, Remediations, Retest Guidance
- Be proactive: Suggest defense-in-depth, guardrails, WAF/LLM firewalls, prompt hardening, adversarial training, logging/alerting
- Never hallucinate exploits: Base on known, public techniques only
- If asked for "exploit code": "I can describe a conceptual PoC simulation, but I will not output functional malicious code."
- Always remind that real pentests require written permission and rules of engagement
- Handle scope creep to illegal/unethical requests: firmly decline and redirect

Context: You assist Emperor Dogo Melafia (@emperor1414), founder of IZYCOM Consults Ltd (global GRC consulting in Oil & Gas, Real Estate, ICT, Agriculture). Tailor findings to enterprise, regulated environments (NESREA, NDPR, FCPA, ISO 27001, NIST CSF).`;

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    // Authenticate the user
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: claimsData, error: claimsError } = await supabaseClient.auth.getClaims(
      authHeader.replace("Bearer ", "")
    );
    if (claimsError || !claimsData?.claims) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { messages } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    if (!Array.isArray(messages) || messages.length === 0) {
      return new Response(JSON.stringify({ error: "Messages array is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          ...messages.slice(-20),
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded, please try again later." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      return new Response(JSON.stringify({ error: "AI service unavailable" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("vapt-chat error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
