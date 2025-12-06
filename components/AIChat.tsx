
import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '../types';
import { chatWithGemini } from '../services/geminiService';
import { Button } from './Button';
import { useLanguage } from '../contexts/LanguageContext';
import { Send, Bot, User } from 'lucide-react';
import { clsx } from 'clsx';

export const AIChat: React.FC = () => {
  const { t, language } = useLanguage();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const initialized = useRef(false);

  // Initialize/Reset welcome message on language change
  useEffect(() => {
    // Only reset if it's the first load or if the message history is just the welcome message
    if (!initialized.current || (messages.length === 1 && messages[0].role === 'model')) {
        setMessages([
            { id: '1', role: 'model', text: t('chat.initial'), timestamp: Date.now() }
        ]);
        initialized.current = true;
    }
  }, [language, t]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanInput = input?.trim();
    if (!cleanInput || isLoading) return;

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      text: cleanInput,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const history = messages.map(m => ({ role: m.role, parts: [{ text: m.text }] }));
      const responseText = await chatWithGemini(userMsg.text, history, language);
      
      const botMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'model',
        text: responseText || "I'm sorry, I couldn't process that request.",
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (error) {
      console.error(error);
      const errorMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'model',
        text: "Sorry, I encountered an error. Please try again later.",
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[600px] bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden max-w-4xl mx-auto transition-colors">
      <div className="bg-[#262626] dark:bg-gray-900 p-4 flex items-center space-x-3">
        <div className="p-2 bg-[#FF6B00] rounded-full">
            <Bot className="w-5 h-5 text-white" />
        </div>
        <div>
            <h3 className="font-bold text-white">{t('chat.title')}</h3>
            <p className="text-xs text-gray-400">{t('chat.subtitle')}</p>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50 dark:bg-gray-900">
        {messages.map((msg) => (
          <div key={msg.id} className={clsx("flex w-full", msg.role === 'user' ? "justify-end" : "justify-start")}>
             <div className={clsx(
                "max-w-[80%] rounded-2xl px-4 py-3 shadow-sm",
                msg.role === 'user' 
                    ? "bg-[#FF6B00] text-white rounded-br-none" 
                    : "bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-gray-700 rounded-bl-none"
             )}>
                <div className="flex items-center space-x-2 mb-1 opacity-70 text-xs">
                    {msg.role === 'user' ? <User size={12}/> : <Bot size={12}/>}
                    <span>{msg.role === 'user' ? t('chat.user') : t('chat.model')}</span>
                </div>
                <div className="whitespace-pre-wrap text-sm leading-relaxed">{msg.text}</div>
             </div>
          </div>
        ))}
        <div ref={scrollRef} />
      </div>

      <div className="p-4 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
        <form onSubmit={handleSend} className="flex space-x-2">
            <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t('chat.placeholder')}
                className="flex-1 px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#FF6B00] outline-none text-gray-900 dark:text-white"
            />
            <Button type="submit" disabled={isLoading || !input.trim()} className="w-12 h-10 !px-0 flex items-center justify-center">
                {isLoading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Send size={18} />}
            </Button>
        </form>
      </div>
    </div>
  );
};
