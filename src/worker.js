const JSON_HEADERS = { "content-type": "application/json; charset=utf-8" };

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });
}

async function telegram(env, method, payload) {
  const response = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload)
  });
  const result = await response.json();
  if (!result.ok) throw new Error(result.description || "Telegram API error");
  return result;
}

async function handleUpdate(update, env) {
  const message = update.business_message || update.edited_business_message || update.message;
  if (!message) return;

  // This starter only archives messages Telegram actually delivers to the bot.
  // Standard Bot API access does not expose a user's entire account history.
  const chatId = message.chat?.id;
  if (!chatId) return;

  const record = {
    update_id: update.update_id,
    chat_id: String(chatId),
    message_id: message.message_id ?? null,
    date: message.date ?? Math.floor(Date.now() / 1000),
    edited: Boolean(update.edited_business_message),
    business_connection_id: message.business_connection_id ?? null,
    sender_id: message.from?.id ? String(message.from.id) : null,
    text: message.text ?? message.caption ?? "",
    message_json: JSON.stringify(message)
  };

  if (env.DB) {
    await env.DB.prepare(
      "INSERT OR REPLACE INTO messages (update_id, chat_id, message_id, date, edited, business_connection_id, sender_id, text, message_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
    ).bind(record.update_id, record.chat_id, record.message_id, record.date, record.edited ? 1 : 0, record.business_connection_id, record.sender_id, record.text, record.message_json).run();
  }

  if (message.text === "/start" || message.text === "/help") {
    await telegram(env, "sendMessage", {
      chat_id: chatId,
      text: "Telegram Archive подключён. Я сохраняю только сообщения, которые Telegram разрешает доставлять этому боту. Полная история личного аккаунта и сообщения до подключения через Bot API недоступны."
    });
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/health") return json({ ok: true, service: "telegram-archive" });

    if (url.pathname === "/webhook" && request.method === "POST") {
      const secret = request.headers.get("X-Telegram-Bot-Api-Secret-Token");
      if (env.TELEGRAM_WEBHOOK_SECRET && secret !== env.TELEGRAM_WEBHOOK_SECRET) {
        return new Response("Forbidden", { status: 403 });
      }
      try {
        const update = await request.json();
        await handleUpdate(update, env);
        return json({ ok: true });
      } catch (error) {
        return json({ ok: false, error: error.message }, 500);
      }
    }

    return json({ ok: false, error: "Not found" }, 404);
  }
};
