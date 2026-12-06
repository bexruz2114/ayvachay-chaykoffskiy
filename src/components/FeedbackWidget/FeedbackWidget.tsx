import { useState } from 'react';
import { MessageCircle, X, Star, Send } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

const TG_BOT_TOKEN = '9136558004:AAFJ2CL3pCB_nav47v1p_pgSo3rWI7rxqcg';
const TG_CHAT_ID = '-1005855176097';

export default function FeedbackWidget() {
  const { language } = useLanguage();

  const [isOpen, setIsOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const uz = language === 'uz';

  const sendToTelegramGroup = async (payload: {
    name: string;
    rating: number;
    message: string;
    date: string;
  }) => {
    const stars = '⭐'.repeat(payload.rating) + '☆'.repeat(5 - payload.rating);
    const formattedDate = new Date(payload.date).toLocaleString(
      uz ? 'uz-UZ' : 'ru-RU'
    );

    const text = [
      `❄️ <b>YANGI FIKR — AYVACHAYKOFFSKIY</b>`,
      ``,
      `👤 <b>Ism:</b> ${escapeHtml(payload.name)}`,
      `🌟 <b>Baho:</b> ${stars} (${payload.rating}/5)`,
      `💬 <b>Fikr:</b>`,
      `${escapeHtml(payload.message)}`,
      ``,
      `🕒 <i>${escapeHtml(formattedDate)}</i>`,
    ].join('\n');

    const res = await fetch(
      `https://api.telegram.org/bot${TG_BOT_TOKEN}/sendMessage`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: TG_CHAT_ID,
          text,
          parse_mode: 'HTML',
        }),
      }
    );

    if (!res.ok) {
      const data = await res.json().catch(() => null);
      throw new Error(data?.description || 'Telegram request failed');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || sending) return;

    setSending(true);
    setErrorMsg('');

    const feedback = {
      id: Date.now(),
      name: name.trim() || (uz ? 'Mehmon' : 'Гость'),
      rating,
      message: message.trim(),
      date: new Date().toISOString(),
    };

    const previous = JSON.parse(
      localStorage.getItem('ayva_feedback') || '[]'
    );
    localStorage.setItem(
      'ayva_feedback',
      JSON.stringify([...previous, feedback])
    );

    try {
      await sendToTelegramGroup(feedback);
      setSent(true);
      setMessage('');
      setName('');
      setRating(5);
    } catch (err) {
      setErrorMsg(
        uz
          ? `Telegram guruhga yuborishda xatolik: ${
              err instanceof Error ? err.message : "Noma'lum xato"
            }`
          : `Ошибка отправки в группу Telegram: ${
              err instanceof Error ? err.message : 'Неизвестная ошибка'
            }`
      );
    } finally {
      setSending(false);
    }
  };

  const closeWidget = () => {
    setIsOpen(false);
    setSent(false);
    setErrorMsg('');
  };

  return (
    <>
      {/* FLOATING ICE BUTTON */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label={uz ? 'Fikr bildirish' : 'Оставить отзыв'}
        className="ice-feedback-btn fixed bottom-5 right-5 z-[45] w-14 h-14 rounded-2xl
        flex items-center justify-center hover:-translate-y-1 active:scale-95 transition-all cursor-pointer"
      >
        <MessageCircle size={24} className="text-sky-950 fill-white/60" />
        <span
          className="absolute -top-1 -right-1 w-4 h-4 bg-amber-400
          rounded-full border-2 border-white shadow-sm"
        />
      </button>

      {/* MODAL */}
      {isOpen && (
        <div
          className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm
          flex items-center justify-center p-4"
          onClick={closeWidget}
        >
          <div
            className="relative w-full max-w-md bg-white rounded-3xl
            shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="bg-gradient-to-r from-[#15412C] to-[#1F5F3F]
              p-6 text-white"
            >
              <button
                type="button"
                onClick={closeWidget}
                className="absolute top-4 right-4 w-9 h-9
                rounded-xl bg-white/15 flex items-center justify-center cursor-pointer"
              >
                <X size={19} />
              </button>

              <div className="text-3xl mb-3">❄️</div>

              <h3 className="text-xl font-extrabold">
                {uz
                  ? 'Fikringiz biz uchun muhim!'
                  : 'Ваше мнение важно для нас!'}
              </h3>

              <p className="text-sm text-white/75 mt-2">
                {uz
                  ? 'AYVACHAYKOFFSKIY xizmatini baholang'
                  : 'Оцените обслуживание AYVACHAYKOFFSKIY'}
              </p>
            </div>

            <div className="p-6">
              {sent ? (
                <div className="text-center py-8">
                  <div className="text-5xl mb-4">🎉</div>
                  <h4 className="text-xl font-bold text-[#1F5F3F]">
                    {uz ? 'Rahmat!' : 'Спасибо!'}
                  </h4>
                  <p className="text-gray-500 text-sm mt-2">
                    {uz
                      ? 'Fikringiz Telegram guruhga yuborildi.'
                      : 'Ваш отзыв отправлен в группу Telegram.'}
                  </p>

                  <button
                    type="button"
                    onClick={closeWidget}
                    className="ice-feedback-btn mt-6 px-7 py-3 rounded-xl font-bold cursor-pointer"
                  >
                    {uz ? 'Yopish' : 'Закрыть'}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit}>
                  <label className="block text-sm font-bold text-gray-800 mb-3">
                    {uz ? 'Bahoyingiz' : 'Ваша оценка'}
                  </label>

                  <div className="flex justify-center gap-3 mb-6">
                    {[1, 2, 3, 4, 5].map((value) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setRating(value)}
                        aria-label={`${value} stars`}
                        className="transition-transform hover:scale-110 cursor-pointer"
                      >
                        <Star
                          size={32}
                          fill={value <= rating ? '#F59E0B' : 'none'}
                          color={value <= rating ? '#F59E0B' : '#D1D5DB'}
                        />
                      </button>
                    ))}
                  </div>

                  <label className="block text-sm font-bold mb-2 text-gray-800">
                    {uz ? 'Ismingiz (ixtiyoriy)' : 'Ваше имя (необязательно)'}
                  </label>

                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={uz ? 'Ismingiz...' : 'Ваше имя...'}
                    className="w-full px-4 py-3 rounded-xl border
                    border-gray-200 outline-none focus:border-[#1F5F3F]
                    mb-4"
                  />

                  <label className="block text-sm font-bold mb-2 text-gray-800">
                    {uz ? 'Fikringiz' : 'Ваш отзыв'}
                  </label>

                  <textarea
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={
                      uz
                        ? 'Xizmatimiz haqida fikringizni yozing...'
                        : 'Напишите ваше мнение...'
                    }
                    rows={4}
                    maxLength={1000}
                    className="w-full px-4 py-3 rounded-xl border
                    border-gray-200 outline-none focus:border-[#1F5F3F]
                    resize-none"
                  />

                  {errorMsg && (
                    <p className="mt-3 text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                      {errorMsg}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={!message.trim() || sending}
                    className="ice-feedback-btn w-full mt-5 py-3.5 rounded-xl
                    disabled:opacity-50 font-bold flex items-center
                    justify-center gap-2 transition-all cursor-pointer"
                  >
                    <Send size={17} />
                    {sending
                      ? uz
                        ? 'Yuborilmoqda...'
                        : 'Отправка...'
                      : uz
                        ? 'Fikrni yuborish'
                        : 'Отправить отзыв'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}