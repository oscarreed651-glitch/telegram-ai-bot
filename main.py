import os
import requests
from telegram import Update
from telegram.ext import Application, MessageHandler, filters, ContextTypes

BOT_TOKEN = os.environ["BOT_TOKEN"]
GROQ_KEY = os.environ["GROQ_KEY"]

async def reply(update: Update, context: ContextTypes.DEFAULT_TYPE):
    message = update.message.text

    response = requests.post(
        "https://api.groq.com/openai/v1/chat/completions",
        headers={"Authorization": f"Bearer {GROQ_KEY}"},
        json={
            "model": "llama-3.3-70b-versatile",
            "messages": [{"role": "user", "content": message}]
        }
    )

    answer = response.json()["choices"][0]["message"]["content"]
    await update.message.reply_text(answer)

app = Application.builder().token(BOT_TOKEN).build()
app.add_handler(MessageHandler(filters.TEXT & ~filters.COMMAND, reply))
app.run_polling()
