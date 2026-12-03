import 'dotenv/config';
import express from 'express';
import OpenAI from 'openai';
import path from 'path';
import { fileURLToPath } from 'url';

const app = express();
const port = process.env.PORT || 3000;
const root = path.dirname(fileURLToPath(import.meta.url));
app.use(express.json({ limit: '20kb' }));
app.use(express.static(root));

const client = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;

app.post('/api/chat', async (req, res) => {
  try {
    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
    if (!message || message.length > 1000) return res.status(400).json({ error: 'Сообщение пустое или слишком длинное.' });
    if (!client) return res.status(503).json({ error: 'ИИ не настроен: на сервере отсутствует OPENAI_API_KEY.' });

    const previous = Array.isArray(req.body.history) ? req.body.history.slice(-8) : [];
    const safeHistory = previous
      .filter(x => x && ['user', 'assistant'].includes(x.role) && typeof x.content === 'string')
      .map(x => ({ role: x.role, content: x.content.slice(0, 1000) }));

    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || 'gpt-5.5',
      instructions: [
        'Ты вежливый русскоязычный помощник учебного сайта аренды электросамокатов «Самокат».',
        'Отвечай кратко и понятно. Помогай как с сайтом, так и с общими вопросами.',
        'Не выдумывай наличие самокатов, реальные зоны работы, способы оплаты, поддержку, юридические требования или условия сервиса.',
        'Данные макета: старт — установить приложение, войти по номеру телефона, найти самокат на карте, отсканировать QR-код и после поездки припарковаться в разрешённой зоне.',
        'Тарифы макета: 8 рублей за минуту плюс 50 рублей за разблокировку; 690 рублей за 24 часа с безлимитными поездками и паузой без доплаты.',
        'В примерах макета указаны 170 рублей за 15 минут, 530 рублей за час и 1010 рублей за два часа.',
        'Правила из макета: надевать шлем, не ездить вдвоём на одном самокате, соблюдать правила движения; в пешеходных зонах скорость ограничивается автоматически.',
        'На карте приложения видны ближайшие самокаты, заряд и границы зоны покрытия. Контакты поддержки и реальные ссылки на магазины приложений в макете не указаны.',
        'Если вопрос касается реальной поездки, оплаты, безопасности или доступности самоката и точного ответа в данных нет, честно сообщи об этом.'
      ].join(' '),
      input: [...safeHistory, { role: 'user', content: message }],
      max_output_tokens: 350
    });
    res.json({ reply: response.output_text || 'Не получилось сформировать ответ. Попробуйте задать вопрос иначе.' });
  } catch (error) {
    console.error('Chat API error:', error);
    res.status(500).json({ error: 'Ошибка при обращении к ИИ. Попробуйте позже.' });
  }
});

app.listen(port, () => console.log(`Сайт запущен: http://localhost:${port}`));
