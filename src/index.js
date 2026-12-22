export default {
  async fetch(request, env) {
    if (request.method !== "POST") {
      return new Response("Telegram AI Bot is running!");
    }

    try {
      const update = await request.json();
      const message = update.message;

      if (!message || !message.text) {
        return new Response("OK");
      }

      const chatId = message.chat.id;
      const userMessage = message.text;

      const aiResponse = await fetch(
        "https://api.groq.com/openai/v1/chat/completions",
        {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${env.GROQ_API_KEY}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            model: "llama-3.3-70b-versatile",
            messages: [
              { role: "user", content: userMessage }
            ]
          })
        }
      );

      const result = await aiResponse.json();
      const reply = result.choices?.[0]?.message?.content
        || "Sorry, I couldn't generate a reply.";

      await fetch(
        `https://api.telegram.org/bot${env.TELEGRAM_TOKEN}/sendMessage`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: chatId,
            text: reply
          })
        }
      );

      return new Response("OK");
    } catch (error) {
      return new Response("Error: " + error.message, { status: 500 });
    }
  }
};
