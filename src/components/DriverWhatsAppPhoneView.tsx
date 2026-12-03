import React, { useState, useEffect, useRef } from 'react';
import {
  Send, Camera, Paperclip, MoreVertical, Phone, Video,
  ArrowLeft, CheckCheck, ShieldCheck, Key, RefreshCw,
  Truck, Navigation, CheckCircle2, Lock
} from 'lucide-react';

export interface ChatActionBtn {
  id: string;
  label: string;
  actionType: 'GENERATE_OTP' | 'REGENERATE_OTP' | 'START_JOURNEY' | 'UPLOAD_POD' | 'REUPLOAD_POD' | 'FINISH_TRIP';
}

interface ChatMessage {
  id: string;
  sender: 'BOT' | 'DRIVER' | 'SYSTEM';
  text: string;
  time: string;
  status?: 'SENT' | 'DELIVERED' | 'READ';
  mediaUrl?: string;
  mediaType?: 'IMAGE' | 'DOCUMENT';
  actions?: ChatActionBtn[];
}

interface DriverWhatsAppPhoneViewProps {
  driverPhone?: string;
  driverName?: string;
  salesOrderNo?: string;
  onGateOtpVerified?: () => void;
  onPodUploaded?: () => void;
  onOpenQrDrawer?: () => void;
}

export const DriverWhatsAppPhoneView: React.FC<DriverWhatsAppPhoneViewProps> = ({
  driverPhone = '+91 7387387776',
  driverName = 'Rajesh Kumar',
  salesOrderNo = '2473',
  onGateOtpVerified,
  onPodUploaded,
  onOpenQrDrawer
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeOtp, setActiveOtp] = useState<string | null>(null);
  const [otpVerified, setOtpVerified] = useState(false);
  const [currentTime, setCurrentTime] = useState('12:15');
  const chatScrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Mobile status bar clock
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }));
    };
    updateTime();
    const timer = setInterval(updateTime, 30000);
    return () => clearInterval(timer);
  }, []);

  const seedDefaultConversation = () => {
    const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const dtStr = new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
    const seed: ChatMessage[] = [
      {
        id: 'msg_init',
        sender: 'BOT',
        text: 
          `*PODZO FLEET DISPATCH - TRIP ASSIGNMENT*\n` +
          `----------------------------------------\n` +
          `*Date & Time:* ${dtStr}\n` +
          `*Sales Order:* #${salesOrderNo}\n` +
          `*Material:* Industrial Steel Billets (Mat 33)\n` +
          `*Weight:* 30.00 MT\n` +
          `*Route:* RBP1 Dispatch Plant, Pune -> Company KK Limited, Wakad, Pune\n` +
          `*Vehicle:* MH-12-Q-4491\n` +
          `*Driver:* ${driverName} (${driverPhone})\n` +
          `----------------------------------------\n` +
          `Action: Tap [Generate OTP] or reply *OTP* upon arrival at plant gate.`,
        time: nowStr,
        status: 'READ',
        actions: [
          { id: 'btn_gen_otp', label: 'Generate OTP', actionType: 'GENERATE_OTP' }
        ]
      }
    ];
    setMessages(seed);
  };

  // Poll/fetch real chat messages
  const fetchChat = async () => {
    try {
      const clean = driverPhone.replace(/[^0-9]/g, '');
      const res = await fetch(`/api/v3/whatsapp/chat/${clean}`);
      if (res.ok) {
        const data = await res.json();
        if (data.messages && data.messages.length > 0) {
          setMessages(data.messages);
        } else if (messages.length === 0) {
          seedDefaultConversation();
        }

        if (data.session) {
          setActiveOtp(data.session.otp_code);
          setOtpVerified(Boolean(data.session.is_verified));
        }
      }
    } catch {
      if (messages.length === 0) seedDefaultConversation();
    }
  };

  useEffect(() => {
    fetchChat();
    const interval = setInterval(fetchChat, 4000);
    return () => clearInterval(interval);
  }, [driverPhone, salesOrderNo]);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const pendingActionRef = useRef<'UPLOAD_POD' | 'REUPLOAD_POD'>('UPLOAD_POD');

  // Handle Action Button click from Chat Bubble
  const handleActionClick = async (actionType: ChatActionBtn['actionType']) => {
    // When clicking Upload POD or Re-Upload POD, open file dialog to attach physical document
    if (actionType === 'UPLOAD_POD' || actionType === 'REUPLOAD_POD') {
      pendingActionRef.current = actionType;
      fileInputRef.current?.click();
      return;
    }

    setIsTyping(true);
    setLoading(true);

    try {
      const clean = driverPhone.replace(/[^0-9]/g, '');
      const res = await fetch(`/api/v3/whatsapp/chat/${clean}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actionType, salesOrderNo })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.otpCode) {
          setActiveOtp(data.otpCode);
        }
      }
      setTimeout(fetchChat, 600);
    } catch (err) {
      console.error('Failed to trigger action:', err);
    } finally {
      setIsTyping(false);
      setLoading(false);
    }
  };

  // Send plain text message
  const handleSendMessage = async (customText?: string) => {
    const textToSend = customText || inputText;
    if (!textToSend.trim()) return;

    const trimmedUpper = textToSend.trim().toUpperCase();

    // If driver types OTP or LOGIN, route to OTP generation
    if (trimmedUpper === 'OTP' || trimmedUpper === 'LOGIN') {
      setInputText('');
      handleActionClick('GENERATE_OTP');
      return;
    }

    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: ChatMessage = {
      id: `local_${Date.now()}`,
      sender: 'DRIVER',
      text: textToSend,
      time: timeStr,
      status: 'SENT'
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);

    try {
      const clean = driverPhone.replace(/[^0-9]/g, '');
      const res = await fetch(`/api/v3/whatsapp/chat/${clean}/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: textToSend })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.otpCode) {
          setActiveOtp(data.otpCode);
        }
      }
      setTimeout(fetchChat, 600);
    } catch (err) {
      console.error('Failed to send message:', err);
    } finally {
      setIsTyping(false);
    }
  };

  // Upload POD file from native file attachment dialog
  const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsTyping(true);
    setLoading(true);

    try {
      const clean = driverPhone.replace(/[^0-9]/g, '');
      const formData = new FormData();
      formData.append('pod_file', file);
      formData.append('actionType', pendingActionRef.current);
      formData.append('salesOrderNo', salesOrderNo);

      const res = await fetch(`/api/v3/whatsapp/chat/${clean}/upload-file`, {
        method: 'POST',
        body: formData
      });

      if (res.ok) {
        if (onPodUploaded) onPodUploaded();
      }
      setTimeout(fetchChat, 600);
    } catch (err) {
      console.error('Failed to upload POD file:', err);
    } finally {
      setIsTyping(false);
      setLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Helper to determine dynamic buttons for a message if not explicitly in actions array
  const getMessageActions = (msg: ChatMessage): ChatActionBtn[] => {
    if (msg.actions && msg.actions.length > 0) return msg.actions;
    if (msg.sender !== 'BOT') return [];

    if (msg.text.includes('TRIP ASSIGNMENT') || msg.text.includes('NEW TASK ASSIGNED')) {
      return [{ id: 'act_gen_otp', label: 'Generate OTP', actionType: 'GENERATE_OTP' }];
    }
    if (msg.text.includes('GATE VERIFICATION PASS')) {
      return [
        { id: 'act_regen', label: 'Generate OTP Again', actionType: 'REGENERATE_OTP' },
        { id: 'act_start', label: 'Start Journey', actionType: 'START_JOURNEY' }
      ];
    }
    if (msg.text.includes('JOURNEY IN PROGRESS')) {
      return [{ id: 'act_upload', label: 'Upload POD', actionType: 'UPLOAD_POD' }];
    }
    if (msg.text.includes('PROOF OF DELIVERY RECEIVED') || msg.text.includes('POD Received')) {
      return [
        { id: 'act_reupload', label: 'Re-Upload POD', actionType: 'REUPLOAD_POD' },
        { id: 'act_finish', label: 'Finish', actionType: 'FINISH_TRIP' }
      ];
    }
    return [];
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: '100%', padding: '10px 0' }}>
      
      {/* ── TOP TELEMETRY BAR (ZERO EMOJIS) ── */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        width: '100%', maxWidth: '380px', marginBottom: '14px', padding: '0 4px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: '6px',
            backgroundColor: '#DCFCE7', color: '#166534',
            padding: '4px 12px', borderRadius: '20px', fontSize: '11.5px', fontWeight: 700
          }}>
            <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: '#16A34A' }} />
            WhatsApp Driver Gateway Live
          </span>
        </div>

        {onOpenQrDrawer && (
          <button
            onClick={onOpenQrDrawer}
            style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              backgroundColor: '#0F172A', color: '#FFFFFF',
              border: 'none', padding: '6px 12px', borderRadius: '8px',
              fontSize: '11.5px', fontWeight: 700, cursor: 'pointer'
            }}
          >
            Link Phone: {driverPhone}
          </button>
        )}
      </div>

      {/* ── SMARTPHONE FRAME CONTAINER (Matches Uploaded Design) ── */}
      <div
        style={{
          width: '100%',
          maxWidth: '380px',
          height: '760px',
          backgroundColor: '#0A0F1D',
          borderRadius: '48px',
          padding: '12px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.45), 0 0 0 1px rgba(255, 255, 255, 0.1)',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          boxSizing: 'border-box'
        }}
      >
        {/* Dynamic Island / Notch */}
        <div style={{
          position: 'absolute', top: '18px', left: '50%', transform: 'translateX(-50%)',
          width: '110px', height: '24px', backgroundColor: '#000000',
          borderRadius: '20px', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#1E293B', marginRight: '8px' }} />
          <div style={{ width: '4px', height: '4px', borderRadius: '50%', backgroundColor: '#0EA5E9' }} />
        </div>

        {/* ── SCREEN SURFACE ── */}
        <div style={{
          flex: 1,
          backgroundColor: '#EFEAE2',
          borderRadius: '38px',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          position: 'relative'
        }}>

          {/* 1. Mobile Status Bar (Zero Emojis) */}
          <div style={{
            height: '38px',
            backgroundColor: '#075E54',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 20px',
            color: '#FFFFFF',
            fontSize: '11px',
            fontWeight: 700,
            letterSpacing: '0.02em',
            zIndex: 40
          }}>
            <span>{currentTime}</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontSize: '10px', fontWeight: 800 }}>5G</span>
              <div style={{
                width: '18px', height: '10px', border: '1.5px solid #FFFFFF',
                borderRadius: '3px', position: 'relative', display: 'flex', alignItems: 'center', padding: '1px'
              }}>
                <div style={{ width: '80%', height: '100%', backgroundColor: '#22C55E', borderRadius: '1px' }} />
              </div>
            </div>
          </div>

          {/* 2. WhatsApp Top Navigation Bar */}
          <div style={{
            height: '56px',
            backgroundColor: '#075E54',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 12px',
            color: '#FFFFFF',
            borderBottom: '1px solid rgba(0, 0, 0, 0.1)',
            zIndex: 40
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
              <ArrowLeft size={18} style={{ cursor: 'pointer', opacity: 0.9 }} />
              
              {/* Avatar */}
              <div style={{ position: 'relative' }}>
                <div style={{
                  width: '36px', height: '36px', borderRadius: '50%',
                  backgroundColor: '#128C7E', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: '#FFFFFF', fontWeight: 800, fontSize: '13px',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                }}>
                  <Truck size={18} />
                </div>
                <div style={{
                  position: 'absolute', bottom: '-1px', right: '-1px',
                  width: '10px', height: '10px', borderRadius: '50%',
                  backgroundColor: '#25D366', border: '2px solid #075E54'
                }} />
              </div>

              {/* Contact info */}
              <div style={{ minWidth: 0 }}>
                <div style={{
                  fontSize: '13.5px', fontWeight: 800, color: '#FFFFFF',
                  whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'
                }}>
                  PODZO Dispatch (SAP S21)
                </div>
                <div style={{ fontSize: '11px', color: '#A7F3D0', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span>online</span>
                  <span>•</span>
                  <span>{driverPhone}</span>
                </div>
              </div>
            </div>

            {/* Action icons */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', color: '#FFFFFF', opacity: 0.9 }}>
              <Video size={17} style={{ cursor: 'pointer' }} />
              <Phone size={16} style={{ cursor: 'pointer' }} />
              <MoreVertical size={17} style={{ cursor: 'pointer' }} />
            </div>
          </div>

          {/* 3. WhatsApp Chat Body */}
          <div
            ref={chatScrollRef}
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: '14px 12px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
              backgroundImage: 'radial-gradient(#CBD5E1 0.75px, transparent 0.75px)',
              backgroundSize: '16px 16px',
              backgroundColor: '#ECE5DD'
            }}
          >
            {/* Encryption notice (Zero Emojis) */}
            <div style={{
              alignSelf: 'center',
              backgroundColor: '#FFEECD',
              color: '#54656F',
              fontSize: '10px',
              padding: '5px 12px',
              borderRadius: '8px',
              boxShadow: '0 1px 2px rgba(0,0,0,0.06)',
              textAlign: 'center',
              maxWidth: '90%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px'
            }}>
              <Lock size={11} />
              <span>Messages are end-to-end encrypted. No one outside of this chat can read them.</span>
            </div>

            {/* Date divider */}
            <div style={{
              alignSelf: 'center',
              backgroundColor: '#FFFFFF',
              color: '#54656F',
              fontSize: '10.5px',
              fontWeight: 700,
              padding: '2px 10px',
              borderRadius: '6px',
              boxShadow: '0 1px 1px rgba(0,0,0,0.08)',
              marginBottom: '4px'
            }}>
              TODAY
            </div>

            {/* Chat message bubbles */}
            {messages.map((msg) => {
              const isBot = msg.sender === 'BOT';
              const actions = getMessageActions(msg);

              return (
                <div
                  key={msg.id}
                  style={{
                    alignSelf: isBot ? 'flex-start' : 'flex-end',
                    maxWidth: '86%',
                    backgroundColor: isBot ? '#FFFFFF' : '#D9FDD3',
                    padding: '8px 10px 4px 10px',
                    borderRadius: isBot ? '0 10px 10px 10px' : '10px 0 10px 10px',
                    boxShadow: '0 1px 2px rgba(0,0,0,0.12)',
                    position: 'relative',
                    wordBreak: 'break-word',
                    fontSize: '12px',
                    color: '#111827',
                    lineHeight: '1.45'
                  }}
                >
                  {/* Image attachment if present */}
                  {msg.mediaUrl && (
                    <div style={{ marginBottom: '6px', borderRadius: '8px', overflow: 'hidden', border: '1px solid #E2E8F0' }}>
                      <img
                        src={msg.mediaUrl}
                        alt="POD Attachment"
                        style={{ width: '100%', height: '140px', objectFit: 'cover', display: 'block' }}
                      />
                    </div>
                  )}

                  {/* Formatted Text */}
                  <div style={{ whiteSpace: 'pre-wrap', fontFamily: 'inherit' }}>
                    {msg.text.split('\n').map((line, idx) => {
                      if (line.startsWith('*') && line.endsWith('*')) {
                        return <div key={idx} style={{ fontWeight: 800, color: '#0F172A' }}>{line.replace(/\*/g, '')}</div>;
                      }
                      if (line.startsWith('----------------------------------------')) {
                        return <div key={idx} style={{ height: '1px', backgroundColor: '#E2E8F0', margin: '4px 0' }} />;
                      }
                      return <div key={idx}>{line}</div>;
                    })}
                  </div>

                  {/* ── CONTEXTUAL INTERACTIVE CHAT BUTTONS (ZERO EMOJIS) ── */}
                  {isBot && actions.length > 0 && (
                    <div style={{
                      marginTop: '8px',
                      borderTop: '1px solid #F1F5F9',
                      paddingTop: '6px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '5px'
                    }}>
                      {actions.map((btn) => (
                        <button
                          key={btn.id}
                          onClick={() => handleActionClick(btn.actionType)}
                          disabled={loading}
                          style={{
                            width: '100%',
                            backgroundColor: btn.actionType === 'FINISH_TRIP' ? '#0F766E' : '#F8FAFC',
                            color: btn.actionType === 'FINISH_TRIP' ? '#FFFFFF' : '#0284C7',
                            border: btn.actionType === 'FINISH_TRIP' ? 'none' : '1px solid #CBD5E1',
                            borderRadius: '6px',
                            padding: '8px 12px',
                            fontSize: '12px',
                            fontWeight: 800,
                            cursor: loading ? 'not-allowed' : 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '6px',
                            transition: 'all 0.15s ease',
                            boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                          }}
                        >
                          {btn.label}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Timestamp & double ticks */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'flex-end',
                    gap: '3px',
                    fontSize: '9.5px',
                    color: '#64748B',
                    marginTop: '2px'
                  }}>
                    <span>{msg.time}</span>
                    {!isBot && (
                      <CheckCheck size={13} style={{ color: '#38BDF8' }} />
                    )}
                  </div>
                </div>
              );
            })}

            {/* Typing indicator */}
            {isTyping && (
              <div style={{
                alignSelf: 'flex-start',
                backgroundColor: '#FFFFFF',
                padding: '6px 12px',
                borderRadius: '0 10px 10px 10px',
                fontSize: '11px',
                color: '#64748B',
                fontStyle: 'italic',
                boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
              }}>
                PODZO Bot is typing...
              </div>
            )}
          </div>

          {/* 4. Quick Action Pills (Zero Emojis) */}
          <div style={{
            backgroundColor: '#ECE5DD',
            padding: '4px 8px',
            display: 'flex',
            gap: '6px',
            overflowX: 'auto',
            borderTop: '1px solid rgba(0,0,0,0.05)'
          }}>
            <button
              onClick={() => handleActionClick('GENERATE_OTP')}
              disabled={loading}
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #CBD5E1',
                borderRadius: '14px',
                padding: '4px 10px',
                fontSize: '11px',
                fontWeight: 700,
                color: '#075E54',
                cursor: 'pointer',
                whiteSpace: 'nowrap'
              }}
            >
              Generate OTP
            </button>

            <button
              onClick={() => handleActionClick('START_JOURNEY')}
              disabled={loading}
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #CBD5E1',
                borderRadius: '14px',
                padding: '4px 10px',
                fontSize: '11px',
                fontWeight: 700,
                color: '#0284C7',
                cursor: 'pointer',
                whiteSpace: 'nowrap'
              }}
            >
              Start Journey
            </button>

            <button
              onClick={() => handleActionClick('UPLOAD_POD')}
              disabled={loading}
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #CBD5E1',
                borderRadius: '14px',
                padding: '4px 10px',
                fontSize: '11px',
                fontWeight: 700,
                color: '#0F766E',
                cursor: 'pointer',
                whiteSpace: 'nowrap'
              }}
            >
              Upload POD
            </button>

            <button
              onClick={() => handleActionClick('FINISH_TRIP')}
              disabled={loading}
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #CBD5E1',
                borderRadius: '14px',
                padding: '4px 10px',
                fontSize: '11px',
                fontWeight: 700,
                color: '#334155',
                cursor: 'pointer',
                whiteSpace: 'nowrap'
              }}
            >
              Finish
            </button>

            <button
              onClick={fetchChat}
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #CBD5E1',
                borderRadius: '14px',
                padding: '4px 8px',
                fontSize: '11px',
                color: '#64748B',
                cursor: 'pointer'
              }}
            >
              <RefreshCw size={11} />
            </button>
          </div>

          {/* 5. WhatsApp Bottom Input Bar */}
          <div style={{
            padding: '8px 10px',
            backgroundColor: '#F0F2F5',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            zIndex: 40
          }}>
            <div style={{
              flex: 1,
              backgroundColor: '#FFFFFF',
              borderRadius: '24px',
              display: 'flex',
              alignItems: 'center',
              padding: '0 12px',
              height: '40px',
              boxShadow: '0 1px 2px rgba(0,0,0,0.06)'
            }}>
              <input
                type="text"
                value={inputText}
                onChange={e => setInputText(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') handleSendMessage(); }}
                placeholder="Message (type 'OTP' or tap button above)"
                style={{
                  border: 'none',
                  outline: 'none',
                  width: '100%',
                  fontSize: '12.5px',
                  backgroundColor: 'transparent'
                }}
              />
              <input
                type="file"
                ref={fileInputRef}
                style={{ display: 'none' }}
                accept="image/*,application/pdf"
                onChange={handleUploadFile}
              />
              <Paperclip
                size={17}
                style={{ color: '#8696A0', cursor: 'pointer', marginRight: '8px' }}
                onClick={() => fileInputRef.current?.click()}
              />
              <Camera
                size={18}
                style={{ color: '#8696A0', cursor: 'pointer' }}
                onClick={() => handleActionClick('UPLOAD_POD')}
              />
            </div>

            {/* Send button */}
            <button
              onClick={() => handleSendMessage()}
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                backgroundColor: '#00A884',
                color: '#FFFFFF',
                border: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: '0 2px 4px rgba(0,0,0,0.15)'
              }}
            >
              <Send size={16} />
            </button>
          </div>

          {/* 6. Mobile Home Indicator Bar */}
          <div style={{
            height: '16px',
            backgroundColor: '#F0F2F5',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <div style={{ width: '120px', height: '4px', backgroundColor: '#000000', borderRadius: '2px', opacity: 0.3 }} />
          </div>

        </div>
      </div>

      {/* ── DRIVER STATUS CARD BELOW PHONE ── */}
      <div style={{
        marginTop: '14px',
        width: '100%',
        maxWidth: '380px',
        backgroundColor: '#FFFFFF',
        borderRadius: '12px',
        padding: '12px 16px',
        border: '1px solid #E2E8F0',
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div>
          <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>Current Gate OTP</div>
          <div style={{ fontSize: '18px', fontWeight: 900, color: activeOtp ? '#0F172A' : '#94A3B8', letterSpacing: '0.1em' }}>
            {activeOtp || '------'}
          </div>
        </div>

        <div>
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: '5px',
            backgroundColor: otpVerified ? '#DCFCE7' : '#FEF3C7',
            color: otpVerified ? '#166534' : '#92400E',
            padding: '4px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: 800
          }}>
            <ShieldCheck size={13} />
            {otpVerified ? 'Gate Verified' : 'Awaiting Entry'}
          </span>
        </div>
      </div>

    </div>
  );
};
