import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function diagnoseFault(
  clientName: string,
  url: string,
  logs: string
): Promise<string> {
  const message = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 200,
    messages: [
      {
        role: "user",
        content: `A website called "${clientName}" (${url}) is down. Here are the recent server logs:\n\n${logs}\n\nIn 1-2 sentences, explain the most likely cause of the outage in plain English. Be specific and actionable.`,
      },
    ],
  });

  const block = message.content[0];
  return block.type === "text" ? block.text : "Unable to diagnose — check logs manually.";
}
