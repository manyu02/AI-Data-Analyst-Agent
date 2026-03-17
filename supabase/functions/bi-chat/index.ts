import { createClient } from "https://esm.sh/@supabase/supabase-js@2"
import { serve } from "https://deno.land/std/http/server.ts"

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
}

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
)

serve(async (req) => {

  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders })
  }

  try {

    const body = await req.json()
    const question = body?.question

    if (!question) {
      return new Response(
        JSON.stringify({ error: "Question is required" }),
        {
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      )
    }

    const GROQ_API_KEY = Deno.env.get("GROQ_API_KEY")

    if (!GROQ_API_KEY) {
      return new Response(
        JSON.stringify({ error: "Missing GROQ_API_KEY" }),
        {
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      )
    }

    const SYSTEM_PROMPT = `
You are a PostgreSQL expert.

Convert the user's question into SQL.

Database schema:

customers(customer_id, name, region)
products(product_id, name, category, price)
orders(order_id, customer_id, product_id, quantity, order_date)

Return ONLY SQL.
`

    const aiResponse = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: question }
        ],
        temperature: 0
      })
    })

    const data = await aiResponse.json()

    console.log("Groq response:", data)

    const raw = data?.choices?.[0]?.message?.content || ""
    const sql = raw.replace(/```sql|```/g, "").replace(/;/g, "").trim()

    const { data: queryResult, error } = await supabase.rpc("run_sql", {
      query: sql
    })

    if (error) {
      return new Response(
        JSON.stringify({ error: error.message }),
        {
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      )
    }

    const INSIGHT_PROMPT = `
You are a business research analyst.

Analyze the following database query result and generate clear business insights.

Data:
${JSON.stringify(queryResult)}

Return short insights that a business executive can understand.
`

    const insightResponse = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: INSIGHT_PROMPT }
        ],
        temperature: 0.2
      })
    })

    const insightData = await insightResponse.json()

    const insight =
      insightData?.choices?.[0]?.message?.content || "No insights generated"

    // ----- CHART GENERATION -----

    let chart = null

    if (queryResult && queryResult.length > 0) {
      const keys = Object.keys(queryResult[0])

      if (keys.length >= 2) {
        const labelKey = keys[0]
        const valueKey = keys[1]

        chart = {
          type: "bar",
          title: question,
          labels: queryResult.map((row) => String(row[labelKey])),
          datasets: [
            {
              label: valueKey,
              data: queryResult.map((row) => Number(row[valueKey]) || 0),
            },
          ],
        }
      }
    }

    return new Response(
      JSON.stringify({
        sql,
        data: queryResult,
        insight,
        chart
      }),
      {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    )

  } catch (err) {

    return new Response(
      JSON.stringify({ error: err.message }),
      {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    )

  }

})