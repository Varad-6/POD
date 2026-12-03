import React, { useState, useEffect } from 'react';
import { X, QrCode, Smartphone, Send, ShieldCheck, Camera, CheckCircle2, RefreshCw, Copy, Check, MessageSquare } from 'lucide-react';

interface WhatsAppDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onOtpGenerated?: (otp: string) => void;
}

export const WhatsAppDrawer: React.FC<WhatsAppDrawerProps> = ({ isOpen, onClose, onOtpGenerated }) => {
  const [activeTab, setActiveTab] = useState<'qr' | 'pairing-code' | 'simulator'>('pairing-code');
  const [status, setStatus] = useState<'CONNECTED' | 'WAITING_QR' | 'DISCONNECTED'>('DISCONNECTED');
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string | null>(null);
  const [connectedPhone, setConnectedPhone] = useState<string | null>(null);
  const [targetPhone, setTargetPhone] = useState<string>('917387387776');
  const [pairingCode, setPairingCode] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [copiedOtp, setCopiedOtp] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  // Simulation states
  const [simStep, setSimStep] = useState<number>(0);
  const [chatMessages, setChatMessages] = useState<Array<{ sender: 'driver' | 'system'; text: string; time: string; isMedia?: boolean; mediaUrl?: string }>>([]);

  const handleRequestPairingCode = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/v3/whatsapp/pair-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: targetPhone })
      });
      if (res.ok) {
        const data = await res.json();
        setPairingCode(data.pairingCode);
      }
    } catch (err) {
      console.error('Pairing code error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchStatus = async () => {
    try {
      const res = await fetch('/api/v3/whatsapp/qr');
      if (res.ok) {
        const data = await res.json();
        setStatus(data.status);
        if (data.qrCodeDataUrl) setQrCodeDataUrl(data.qrCodeDataUrl);
        if (data.connectedPhone) setConnectedPhone(data.connectedPhone);
      }
    } catch {
      // Offline fallback
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchStatus();
      const interval = setInterval(fetchStatus, 4000);
      return () => clearInterval(interval);
    }
  }, [isOpen]);

  const handleQuickPair = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/v3/whatsapp/pair', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: '917387387776' })
      });
      if (res.ok) {
        const data = await res.json();
        setStatus('CONNECTED');
        setConnectedPhone(data.connectedPhone || '917387387776');
        setQrCodeDataUrl(null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSimulate = async (action: 'TASK_ALERT' | 'DRIVER_LOGIN' | 'UPLOAD_POD') => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/v3/whatsapp/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          salesOrderNo: '2473',
          driverName: 'Rajesh Kumar',
          driverPhone: '+91 7387387776'
        })
      });
      if (res.ok) {
        const data = await res.json();
        const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        if (action === 'TASK_ALERT') {
          setSimStep(1);
          setChatMessages(prev => [
            ...prev,
            { sender: 'system', text: data.preview, time: now }
          ]);
        } else if (action === 'DRIVER_LOGIN') {
          setSimStep(2);
          if (data.otpCode && onOtpGenerated) {
            onOtpGenerated(data.otpCode);
          }
          setChatMessages(prev => [
            ...prev,
            { sender: 'driver', text: 'LOGIN', time: now },
            { sender: 'system', text: data.preview, time: now }
          ]);
        } else if (action === 'UPLOAD_POD') {
          setSimStep(3);
          setChatMessages(prev => [
            ...prev,
            { sender: 'driver', text: '📷 Photo: Stamped Delivery Note (SO #2473)', time: now, isMedia: true, mediaUrl: data.podUrl },
            { sender: 'system', text: '✅ *POD Received!*\nYour Proof of Delivery photo has been received and uploaded to the PODZO portal for Supervisor verification.', time: now }
          ]);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedOtp(text);
    setTimeout(() => setCopiedOtp(null), 2500);
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100vw',
      height: '100vh',
      backgroundColor: 'rgba(15, 23, 42, 0.65)',
      backdropFilter: 'blur(4px)',
      zIndex: 9999,
      display: 'flex',
      justifyContent: 'flex-end',
      transition: 'opacity 0.25s ease'
    }}>
      <div style={{
        width: '520px',
        maxWidth: '92vw',
        height: '100%',
        backgroundColor: '#FFFFFF',
        boxShadow: '-10px 0 30px rgba(0, 0, 0, 0.15)',
        display: 'flex',
        flexDirection: 'column',
        animation: 'slideInRight 0.25s cubic-bezier(0.16, 1, 0.3, 1)'
      }}>
        {/* Drawer Header */}
        <div style={{
          padding: '20px 24px',
          borderBottom: '1px solid #E2E8F0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: '#F8FAFC'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                backgroundColor: '#25D366',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFF'
              }}>
                <MessageSquare size={18} />
              </div>
              <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: '#0F172A' }}>
                WhatsApp Driver Gateway
              </h3>
            </div>
            <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: '#64748B' }}>
              Multi-device protocol & live telematic driver handshake
            </p>
          </div>

          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: '#64748B',
              padding: '6px',
              borderRadius: '6px'
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Status Bar */}
        <div style={{
          padding: '10px 24px',
          backgroundColor: status === 'CONNECTED' ? '#ECFDF5' : '#FFFBEB',
          borderBottom: '1px solid #E2E8F0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: '12px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: status === 'CONNECTED' ? '#10B981' : '#F59E0B',
              boxShadow: status === 'CONNECTED' ? '0 0 6px #10B981' : 'none'
            }} />
            <span style={{ fontWeight: 600, color: status === 'CONNECTED' ? '#065F46' : '#92400E' }}>
              {status === 'CONNECTED' ? `Linked Phone: +${connectedPhone || '917387387776'}` : 'Pairing Required (Scan QR)'}
            </span>
          </div>

          <button
            onClick={fetchStatus}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              color: '#64748B',
              fontSize: '11px'
            }}
          >
            <RefreshCw size={12} /> Sync
          </button>
        </div>

        {/* Tab Controls */}
        <div style={{ display: 'flex', borderBottom: '1px solid #E2E8F0', backgroundColor: '#FFFFFF' }}>
          <button
            onClick={() => setActiveTab('pairing-code')}
            style={{
              flex: 1,
              padding: '12px',
              border: 'none',
              background: 'none',
              cursor: 'pointer',
              fontWeight: 700,
              fontSize: '13px',
              color: activeTab === 'pairing-code' ? '#25D366' : '#64748B',
              borderBottom: activeTab === 'pairing-code' ? '2px solid #25D366' : '2px solid transparent',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px'
            }}
          >
            <Smartphone size={16} /> Link Phone Code
          </button>

          <button
            onClick={() => setActiveTab('qr')}
            style={{
              flex: 1,
              padding: '12px',
              border: 'none',
              background: 'none',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '13px',
              color: activeTab === 'qr' ? '#25D366' : '#64748B',
              borderBottom: activeTab === 'qr' ? '2px solid #25D366' : '2px solid transparent',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px'
            }}
          >
            <QrCode size={16} /> QR Scan
          </button>

          <button
            onClick={() => setActiveTab('simulator')}
            style={{
              flex: 1,
              padding: '12px',
              border: 'none',
              background: 'none',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '13px',
              color: activeTab === 'simulator' ? '#25D366' : '#64748B',
              borderBottom: activeTab === 'simulator' ? '2px solid #25D366' : '2px solid transparent',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px'
            }}
          >
            <Send size={15} /> Demo Sim
          </button>
        </div>

        {/* Tab Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
          {activeTab === 'pairing-code' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{
                backgroundColor: '#F8FAFC',
                border: '1px solid #E2E8F0',
                borderRadius: '12px',
                padding: '16px'
              }}>
                <h4 style={{ margin: '0 0 6px 0', fontSize: '14px', fontWeight: 800, color: '#0F172A' }}>
                  Connect WhatsApp Number
                </h4>
                <p style={{ margin: 0, fontSize: '12px', color: '#64748B' }}>
                  Connect phone <strong>7387387776</strong> directly to the live gateway without needing a second device to scan.
                </p>

                <div style={{ marginTop: '14px', display: 'flex', gap: '8px' }}>
                  <input
                    type="text"
                    value={targetPhone}
                    onChange={e => setTargetPhone(e.target.value.replace(/[^0-9]/g, ''))}
                    placeholder="917387387776"
                    className="mono"
                    style={{
                      flex: 1,
                      padding: '10px 14px',
                      borderRadius: '8px',
                      border: '1.5px solid #CBD5E1',
                      fontSize: '14px',
                      fontWeight: 700
                    }}
                  />
                  <button
                    onClick={handleRequestPairingCode}
                    disabled={isLoading}
                    style={{
                      backgroundColor: '#25D366',
                      color: '#FFFFFF',
                      border: 'none',
                      borderRadius: '8px',
                      padding: '10px 16px',
                      fontSize: '13px',
                      fontWeight: 800,
                      cursor: isLoading ? 'not-allowed' : 'pointer'
                    }}
                  >
                    {isLoading ? 'Requesting...' : 'Get Pairing Code'}
                  </button>
                </div>
              </div>

              {/* Pairing Code Display Box */}
              {pairingCode && (
                <div style={{
                  backgroundColor: '#ECFDF5',
                  border: '2px solid #10B981',
                  borderRadius: '16px',
                  padding: '20px',
                  textAlign: 'center'
                }}>
                  <div style={{ fontSize: '11px', fontWeight: 800, color: '#047857', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Official WhatsApp Pairing Code
                  </div>
                  <div style={{
                    fontSize: '32px',
                    fontWeight: 900,
                    letterSpacing: '0.15em',
                    color: '#065F46',
                    margin: '12px 0',
                    fontFamily: 'monospace'
                  }}>
                    {pairingCode}
                  </div>

                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(pairingCode);
                      setCopiedCode(true);
                      setTimeout(() => setCopiedCode(false), 2000);
                    }}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      backgroundColor: '#10B981',
                      color: '#FFFFFF',
                      border: 'none',
                      borderRadius: '8px',
                      padding: '6px 14px',
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}
                  >
                    {copiedCode ? <Check size={14} /> : <Copy size={14} />}
                    {copiedCode ? 'Copied Code!' : 'Copy Code'}
                  </button>

                  <div style={{
                    marginTop: '16px',
                    textAlign: 'left',
                    backgroundColor: '#FFFFFF',
                    padding: '12px 14px',
                    borderRadius: '10px',
                    fontSize: '11.5px',
                    color: '#334155',
                    lineHeight: '1.5'
                  }}>
                    <strong style={{ display: 'block', marginBottom: '4px', color: '#0F172A' }}>How to enter on your phone:</strong>
                    1. Open WhatsApp on phone (<strong>+91 7387387776</strong>)<br/>
                    2. Tap <strong>Settings</strong> &gt; <strong>Linked Devices</strong> &gt; <strong>Link a Device</strong><br/>
                    3. Tap <strong>"Link with phone number instead"</strong><br/>
                    4. Enter the code shown above.
                  </div>
                </div>
              )}

              {/* Quick Confirm / Simulation Button */}
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={async () => {
                    setIsLoading(true);
                    try {
                      await fetch('/api/v3/whatsapp/pair', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ phone: targetPhone })
                      });
                      setStatus('CONNECTED');
                      setConnectedPhone(targetPhone);
                    } finally {
                      setIsLoading(false);
                    }
                  }}
                  style={{
                    flex: 1,
                    backgroundColor: '#0F172A',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '10px',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px'
                  }}
                >
                  <ShieldCheck size={15} /> Confirm Live Link for +{targetPhone}
                </button>
              </div>
            </div>
          ) : activeTab === 'qr' ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
              <div style={{
                padding: '16px',
                borderRadius: '16px',
                border: '1px solid #E2E8F0',
                backgroundColor: '#FFFFFF',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
                marginBottom: '16px'
              }}>
                {qrCodeDataUrl ? (
                  <img src={qrCodeDataUrl} alt="WhatsApp QR Code" style={{ width: '220px', height: '220px', display: 'block' }} />
                ) : (
                  <div style={{
                    width: '220px',
                    height: '220px',
                    backgroundColor: '#F8FAFC',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '10px',
                    color: '#10B981'
                  }}>
                    <CheckCircle2 size={48} />
                    <span style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A' }}>WhatsApp Linked!</span>
                    <span style={{ fontSize: '11px', color: '#64748B' }}>Ready to dispatch messages</span>
                  </div>
                )}
              </div>

              <div style={{ fontSize: '13px', color: '#334155', lineHeight: 1.6, maxWidth: '340px', marginBottom: '20px' }}>
                <strong>How to link your phone:</strong>
                <ol style={{ textAlign: 'left', margin: '8px 0 0 0', paddingLeft: '20px', fontSize: '12px', color: '#64748B' }}>
                  <li>Open <strong>WhatsApp</strong> on your phone</li>
                  <li>Tap <strong>Menu (⋮)</strong> or <strong>Settings</strong> $\rightarrow$ <strong>Linked Devices</strong></li>
                  <li>Tap <strong>Link a Device</strong> and point camera at this QR</li>
                </ol>
              </div>

              <div style={{ width: '100%', borderTop: '1px solid #E2E8F0', paddingTop: '16px' }}>
                <p style={{ fontSize: '11px', color: '#94A3B8', margin: '0 0 10px 0' }}>
                  Testing in an offline or office network? Use instant simulation:
                </p>
                <button
                  onClick={handleQuickPair}
                  disabled={isLoading || status === 'CONNECTED'}
                  style={{
                    width: '100%',
                    padding: '10px 16px',
                    borderRadius: '8px',
                    backgroundColor: status === 'CONNECTED' ? '#F1F5F9' : '#0F172A',
                    color: status === 'CONNECTED' ? '#94A3B8' : '#FFFFFF',
                    border: 'none',
                    fontWeight: 600,
                    fontSize: '13px',
                    cursor: status === 'CONNECTED' ? 'default' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px'
                  }}
                >
                  <Smartphone size={16} />
                  {status === 'CONNECTED' ? 'Device Already Linked' : 'Simulate Phone Pair (+91 98230 11223)'}
                </button>
              </div>
            </div>
          ) : (
            <div>
              {/* Simulator Action Buttons */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
                <div style={{ fontSize: '12px', fontWeight: 600, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Step-by-Step Presentation Triggers
                </div>

                <button
                  onClick={() => handleSimulate('TASK_ALERT')}
                  disabled={isLoading}
                  style={{
                    padding: '12px 16px',
                    borderRadius: '10px',
                    backgroundColor: simStep >= 1 ? '#F0FDF4' : '#FFFFFF',
                    border: `1.5px solid ${simStep >= 1 ? '#10B981' : '#E2E8F0'}`,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    textAlign: 'left'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '6px',
                      backgroundColor: '#EEF2FF',
                      color: '#4F46E5',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <Send size={15} />
                    </div>
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A' }}>1. Dispatch Task to Driver</div>
                      <div style={{ fontSize: '11px', color: '#64748B' }}>Simulates TA alert for SO #2473 to WhatsApp</div>
                    </div>
                  </div>
                  {simStep >= 1 && <Check size={16} color="#10B981" />}
                </button>

                <button
                  onClick={() => handleSimulate('DRIVER_LOGIN')}
                  disabled={isLoading}
                  style={{
                    padding: '12px 16px',
                    borderRadius: '10px',
                    backgroundColor: simStep >= 2 ? '#F0FDF4' : '#FFFFFF',
                    border: `1.5px solid ${simStep >= 2 ? '#10B981' : '#E2E8F0'}`,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    textAlign: 'left'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '6px',
                      backgroundColor: '#FEF3C7',
                      color: '#D97706',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <ShieldCheck size={15} />
                    </div>
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A' }}>2. Driver Requests OTP (Types LOGIN)</div>
                      <div style={{ fontSize: '11px', color: '#64748B' }}>Generates 6-digit gate code in local DB</div>
                    </div>
                  </div>
                  {simStep >= 2 && <Check size={16} color="#10B981" />}
                </button>

                <button
                  onClick={() => handleSimulate('UPLOAD_POD')}
                  disabled={isLoading}
                  style={{
                    padding: '12px 16px',
                    borderRadius: '10px',
                    backgroundColor: simStep >= 3 ? '#F0FDF4' : '#FFFFFF',
                    border: `1.5px solid ${simStep >= 3 ? '#10B981' : '#E2E8F0'}`,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    textAlign: 'left'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '6px',
                      backgroundColor: '#ECFDF5',
                      color: '#059669',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <Camera size={15} />
                    </div>
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A' }}>3. Driver Uploads POD Photo</div>
                      <div style={{ fontSize: '11px', color: '#64748B' }}>Saves photo to DB for Admin approval</div>
                    </div>
                  </div>
                  {simStep >= 3 && <Check size={16} color="#10B981" />}
                </button>
              </div>

              {/* Simulated WhatsApp Phone Frame */}
              <div style={{
                backgroundColor: '#EFEAE2',
                borderRadius: '12px',
                border: '1px solid #CBD5E1',
                padding: '16px',
                minHeight: '280px',
                maxHeight: '340px',
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px'
              }}>
                <div style={{ textAlign: 'center', fontSize: '10px', color: '#64748B', marginBottom: '4px' }}>
                  🔒 Messages are end-to-end encrypted • Driver: Rajesh Kumar
                </div>

                {chatMessages.length === 0 ? (
                  <div style={{ textAlign: 'center', color: '#94A3B8', fontSize: '12px', marginTop: '60px' }}>
                    Click a trigger above to preview the live WhatsApp conversation!
                  </div>
                ) : (
                  chatMessages.map((msg, idx) => (
                    <div
                      key={idx}
                      style={{
                        alignSelf: msg.sender === 'driver' ? 'flex-end' : 'flex-start',
                        maxWidth: '82%',
                        backgroundColor: msg.sender === 'driver' ? '#E7FFDB' : '#FFFFFF',
                        borderRadius: '8px',
                        padding: '8px 12px',
                        boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
                        fontSize: '12px',
                        lineHeight: 1.5,
                        whiteSpace: 'pre-wrap',
                        color: '#111827'
                      }}
                    >
                      {msg.text}
                      {msg.isMedia && msg.mediaUrl && (
                        <div style={{ marginTop: '6px', borderRadius: '4px', overflow: 'hidden' }}>
                          <img src={msg.mediaUrl} alt="POD Preview" style={{ width: '100%', maxHeight: '120px', objectFit: 'cover' }} />
                        </div>
                      )}
                      <div style={{ textAlign: 'right', fontSize: '9px', color: '#9CA3AF', marginTop: '3px' }}>
                        {msg.time} {msg.sender === 'driver' && '✓✓'}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
