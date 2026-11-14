import React, { useState, useRef, useEffect } from 'react';
import {
  Bot,
  Send,
  X,
  RotateCcw,
  Sparkles,
  Server,
  ShieldCheck,
  HeartPulse,
  Zap,
  AlertCircle,
  Loader2,
  Minimize2
} from 'lucide-react';

type RoleId = 'infrastructure' | 'cybersecurity' | 'healthcare';
type SpeedMode = 'standard' | 'fast';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  modelUsed?: string;
}

const CHAT_ROLES: Array<{
  id: RoleId;
  label: string;
  title: string;
  greeting: string;
  prompts: string[];
}> = [
  {
    id: 'infrastructure',
    label: 'Infrastructure',
    title: 'IT Infrastructure Architect',
    greeting:
      'Hello! I am the Techno Path IT Infrastructure Architect. Ask me about structured fiber cabling, Cisco/MikroTik routing, campus Wi-Fi 6, Dell servers, or UPS power backup in Chitwan & Nepal.',
    prompts: [
      'How do you protect server rooms from voltage surges?',
      'What cabling standards do you use for offices?',
      'How fast is your on-site support in Bharatpur?',
    ],
  },
  {
    id: 'cybersecurity',
    label: 'Security',
    title: 'Cybersecurity Specialist',
    greeting:
      'Hello! I am the Techno Path Cybersecurity Specialist. Ask me about Fortinet firewalls, inter-branch IPsec VPNs, VLAN segmentation, or ransomware defense for cooperatives and enterprises.',
    prompts: [
      'How do you secure multi-branch cooperative networks?',
      'How does VLAN isolation protect against ransomware?',
      'What is included in a security assessment?',
    ],
  },
  {
    id: 'healthcare',
    label: 'Healthcare IT',
    title: 'Healthcare & HMIS Consultant',
    greeting:
      'Hello! I am the Techno Path Healthcare IT Consultant. Ask me about HMIS deployment, EMR/EHR records, LIS pathology analyzer interfacing, or 24/7 hospital network SLAs.',
    prompts: [
      'Can HMIS connect directly to our pathology lab analyzers?',
      'What is your emergency SLA for hospitals in Chitwan?',
      'Do you support Nepali health insurance & VAT billing?',
    ],
  },
];

export const GeminiChatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [roleId, setRoleId] = useState<RoleId>('infrastructure');
  const [speedMode, setSpeedMode] = useState<SpeedMode>('standard');
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const activeRole = CHAT_ROLES.find((r) => r.id === roleId) || CHAT_ROLES[0];

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-0',
      role: 'model',
      text: activeRole.greeting,
    },
  ]);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  }, [messages, isLoading, isOpen]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  const handleRoleSwitch = (newRoleId: RoleId) => {
    if (newRoleId === roleId) return;
    const nextRole = CHAT_ROLES.find((r) => r.id === newRoleId) || CHAT_ROLES[0];
    setRoleId(newRoleId);
    setErrorMessage(null);
    setMessages([
      {
        id: `welcome-${newRoleId}-${Date.now()}`,
        role: 'model',
        text: nextRole.greeting,
      },
    ]);
  };

  const handleResetChat = () => {
    setErrorMessage(null);
    setMessages([
      {
        id: `welcome-reset-${Date.now()}`,
        role: 'model',
        text: activeRole.greeting,
      },
    ]);
  };

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isLoading) return;

    setErrorMessage(null);

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    // Exclude static initial greeting from history or keep valid alternating turns
    const conversationHistory = messages
      .filter((m) => !m.id.startsWith('welcome-'))
      .map((m) => ({
        role: m.role,
        text: m.text,
      }));

    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: trimmed,
          history: conversationHistory,
          roleId,
          speedMode,
        }),
      });

      const data = (await res.json()) as {
        reply?: string;
        model?: string;
        error?: string;
      };

      if (!res.ok || !data.reply) {
        throw new Error(data.error || `Request failed with status ${res.status}`);
      }

      const botMsg: ChatMessage = {
        id: `model-${Date.now()}`,
        role: 'model',
        text: data.reply,
        modelUsed: data.model,
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Unable to reach Techno Path assistant right now.';
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(inputValue);
  };

  const getRoleIcon = (id: RoleId) => {
    switch (id) {
      case 'infrastructure':
        return <Server className="w-3.5 h-3.5" />;
      case 'cybersecurity':
        return <ShieldCheck className="w-3.5 h-3.5" />;
      case 'healthcare':
        return <HeartPulse className="w-3.5 h-3.5" />;
    }
  };

  return (
    <>
      {/* Floating Chat Trigger Button (stacked cleanly above WhatsApp button) */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="fixed bottom-20 right-6 z-40 flex items-center gap-2 px-4 py-3 bg-[#202329] hover:bg-[#F4510B] text-white rounded-full shadow-xl border border-neutral-700/60 transition-all duration-200 hover:scale-105 active:scale-95 text-xs font-semibold group"
          aria-label="Open Techno Path Technical AI Assistant"
        >
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#F4510B] opacity-75 group-hover:bg-white"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#F4510B] group-hover:bg-white"></span>
          </span>
          <Bot className="w-4 h-4" />
          <span className="hidden sm:inline">Ask Technical AI</span>
        </button>
      )}

      {/* Multi-Turn Gemini Chat Drawer */}
      {isOpen && (
        <div
          className="fixed bottom-6 right-6 z-50 w-[calc(100vw-2rem)] sm:w-[400px] h-[560px] max-h-[calc(100vh-3rem)] bg-white rounded-3xl shadow-2xl border border-neutral-200 flex flex-col overflow-hidden"
          role="dialog"
          aria-label="Techno Path Technical AI Assistant"
        >
          {/* Header */}
          <div className="bg-[#202329] text-white p-4 space-y-3 shrink-0">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#F4510B] flex items-center justify-center shrink-0 shadow-sm">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <div>
                  <div className="text-xs font-extrabold tracking-wide text-white flex items-center gap-1.5">
                    <span>Techno Path Advisor</span>
                  </div>
                  <div className="text-[11px] text-neutral-400">
                    {activeRole.title}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    setSpeedMode((prev) => (prev === 'standard' ? 'fast' : 'standard'))
                  }
                  title={
                    speedMode === 'fast'
                      ? 'Fast mode active (gemini-3.1-flash-lite)'
                      : 'Standard mode active (gemini-4-hydrogen)'
                  }
                  className={`px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-colors border ${
                    speedMode === 'fast'
                      ? 'bg-[#F4510B]/20 text-[#F4510B] border-[#F4510B]/40'
                      : 'bg-neutral-800 text-neutral-300 border-neutral-700 hover:text-white'
                  }`}
                >
                  <Zap className="w-3 h-3" />
                  <span>{speedMode === 'fast' ? 'Fast' : 'Standard'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleResetChat}
                  title="Reset conversation"
                  className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
                  aria-label="Clear chat history"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  title="Minimize chat"
                  className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
                  aria-label="Close chat"
                >
                  <Minimize2 className="w-4 h-4 sm:hidden" />
                  <X className="w-4 h-4 hidden sm:block" />
                </button>
              </div>
            </div>

            {/* Role / Specialist Persona Switcher */}
            <div className="grid grid-cols-3 gap-1.5 bg-neutral-900/70 p-1 rounded-xl border border-neutral-800">
              {CHAT_ROLES.map((role) => (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => handleRoleSwitch(role.id)}
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-all ${
                    roleId === role.id
                      ? 'bg-[#F4510B] text-white shadow-xs'
                      : 'text-neutral-400 hover:text-white hover:bg-neutral-800/70'
                  }`}
                >
                  {getRoleIcon(role.id)}
                  <span>{role.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Scrollable Message Thread */}
          <div
            ref={scrollContainerRef}
            className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#F4F5F7]"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs sm:text-[13px] leading-relaxed shadow-2xs ${
                    msg.role === 'user'
                      ? 'bg-[#F4510B] text-white rounded-br-sm'
                      : 'bg-white text-neutral-800 border border-neutral-200 rounded-bl-sm'
                  }`}
                >
                  <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                </div>
              </div>
            ))}

            {/* Suggested Starter Questions when thread is fresh */}
            {messages.length === 1 && !isLoading && (
              <div className="space-y-1.5 pt-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 px-1">
                  Quick Questions
                </div>
                <div className="flex flex-col gap-1.5">
                  {activeRole.prompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendMessage(prompt)}
                      className="text-left text-xs px-3.5 py-2 rounded-xl bg-white hover:bg-orange-50 border border-neutral-200 hover:border-[#F4510B]/40 text-neutral-700 hover:text-[#F4510B] transition-colors font-medium"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Loading Indicator */}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white border border-neutral-200 rounded-2xl rounded-bl-sm px-4 py-3 flex items-center gap-2 text-xs text-neutral-500 shadow-2xs">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#F4510B]" />
                  <span>Thinking...</span>
                </div>
              </div>
            )}

            {/* Error Banner */}
            {errorMessage && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <div className="flex-1">{errorMessage}</div>
              </div>
            )}
          </div>

          {/* Input Composer */}
          <form
            onSubmit={handleSubmit}
            className="p-3 bg-white border-t border-neutral-200 flex items-center gap-2 shrink-0"
          >
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={`Ask ${activeRole.label} advisor...`}
              disabled={isLoading}
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-neutral-200 text-xs focus:outline-none focus:border-[#F4510B] focus:ring-1 focus:ring-[#F4510B] disabled:bg-neutral-50"
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || isLoading}
              className="p-2.5 rounded-xl bg-[#F4510B] hover:bg-[#DC4607] disabled:bg-neutral-300 text-white transition-colors shrink-0"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};
