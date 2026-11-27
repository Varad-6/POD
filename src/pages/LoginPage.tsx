import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthV3 } from '../contexts/AuthContextV3';
import { AlertCircle, Eye, EyeOff, Loader2, ArrowLeft, CheckCircle2, ShieldCheck, Zap, Layers, Cpu } from 'lucide-react';
import { PodzoLogo } from '../components/branding/PodzoLogo';

const DEMO_USERS = [
  { username: 'ca_thandiwe', role: 'Company Admin', desc: 'Order Distribution & MIRO LIV Settlement', color: '#2F5FE0' },
  { username: 'ta_sipho', role: 'Transporter Admin', desc: 'Truck Allocations & Driver Dispatch', color: '#059669' },
  { username: 'sr_gate01', role: 'Supervisor Gate', desc: 'Weighbridge Gross & Gate Clearance', color: '#D97706' },
  { username: 'cr_mining', role: 'Customer Yard', desc: 'Destination Offload & Stamp Verification', color: '#7C3AED' },
];

const DRIVER_USERS = [
  { username: 'dr_rajesh', name: 'Rajesh Kumar (Truck KV44RCGP)', color: '#10B981' },
  { username: 'dr_amit', name: 'Amit Sharma (Truck MH12AB1234)', color: '#10B981' },
  { username: 'dr_sunil', name: 'Sunil Kumar (Truck DL01AB9999)', color: '#10B981' },
  { username: 'dr_vikram', name: 'Vikram Singh (Truck HR26BC8888)', color: '#10B981' },
];

export default function LoginPage() {
  const { login } = useAuthV3();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(username, password);
    } catch (err: any) {
      setError(err.message || 'Login failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = async (u: string) => {
    setError('');
    setLoading(true);
    try {
      await login(u, 'Demo@1234');
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="lp-full-wrapper">
      {/* Top Floating Back Bar */}
      <div className="lp-top-nav">
        <button onClick={() => navigate('/')} className="lp-back-btn">
          <ArrowLeft size={16} /> Back to Overview
        </button>
        <div className="lp-badge-online">
          <span className="lp-pulse-dot" />
          <span>SAP S/4HANA S21 Online • Automated Vision Active</span>
        </div>
      </div>

      <div className="lp-split-container">
        {/* Left Hero Pane (50%) */}
        <div className="lp-hero-pane">
          <div className="lp-hero-content">
            <div className="lp-hero-logo">
              <PodzoLogo variant="full" height={44} />
            </div>

            <div className="lp-hero-badge">
              <Cpu size={14} /> Enterprise Logistics Execution
            </div>

            <h1 className="lp-hero-title">
              Touchless Freight Settlement <br />
              <span className="lp-hero-highlight">& Automated POD Reconciliation</span>
            </h1>

            <p className="lp-hero-desc">
              Automate multi-carrier truck dispatch, real-time weighbridge scale reconciliation, and multimodal AI proof-of-delivery verification directly linked with SAP S/4HANA.
            </p>

            <div className="lp-metrics-grid">
              <div className="lp-metric-card">
                <span className="lp-metric-val">4 Hours</span>
                <span className="lp-metric-lbl">Settlement Turnaround (vs 14-day courier)</span>
              </div>
              <div className="lp-metric-card">
                <span className="lp-metric-val">100%</span>
                <span className="lp-metric-lbl">Weighbridge Tolerance Precision</span>
              </div>
              <div className="lp-metric-card">
                <span className="lp-metric-val">Zero</span>
                <span className="lp-metric-lbl">Transit Payload Leakage / Shrinkage</span>
              </div>
            </div>

            <div className="lp-feature-list">
              <div className="lp-feature-item">
                <CheckCircle2 size={16} className="lp-check-icon" />
                <span>Closed-loop SAP MIRO Logistics Invoice Verification (LIV)</span>
              </div>
              <div className="lp-feature-item">
                <ShieldCheck size={16} className="lp-check-icon" />
                <span>Multimodal computer vision receiver stamp & seal verification</span>
              </div>
              <div className="lp-feature-item">
                <Zap size={16} className="lp-check-icon" />
                <span>Autonomous freight task distribution via SAP Joule prompts</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Authentication Pane (50%) */}
        <div className="lp-auth-pane">
          <div className="lp-auth-card">
            <div className="lp-auth-header">
              <h2>Portal Sign In</h2>
              <p>Select your persona for 1-click access or sign in manually</p>
            </div>

            {error && (
              <div className="lp-error">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            {/* Quick Demo Personas 2x2 Grid */}
            <div className="lp-section-label">
              <span>ONE-CLICK ROLE DEMO ACCESS</span>
            </div>

            <div className="lp-demo-grid">
              {DEMO_USERS.map(u => (
                <button
                  key={u.username}
                  className="lp-role-btn"
                  onClick={() => quickLogin(u.username)}
                  disabled={loading}
                >
                  <div className="lp-role-dot" style={{ backgroundColor: u.color }} />
                  <div className="lp-role-text">
                    <span className="lp-role-name">{u.role}</span>
                    <span className="lp-role-desc">{u.desc}</span>
                  </div>
                </button>
              ))}
            </div>

            {/* Driver Personas Accordion / Grid */}
            <div className="lp-section-label" style={{ marginTop: '16px' }}>
              <span>FIELD DRIVER PERSONAS (GPS & OTP GATE)</span>
            </div>

            <div className="lp-drivers-grid">
              {DRIVER_USERS.map(u => (
                <button
                  key={u.username}
                  className="lp-driver-pill"
                  onClick={() => quickLogin(u.username)}
                  disabled={loading}
                >
                  <span className="lp-driver-dot" style={{ backgroundColor: u.color }} />
                  <span className="lp-driver-name">{u.name}</span>
                </button>
              ))}
            </div>

            <div className="lp-divider">
              <span>OR ENTER CREDENTIALS</span>
            </div>

            {/* Standard Sign In Form */}
            <form onSubmit={handleSubmit} className="lp-form">
              <div className="lp-field">
                <label>Username / SAP ID</label>
                <input
                  type="text"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="e.g. ca_thandiwe or ta_sipho"
                  autoComplete="username"
                />
              </div>

              <div className="lp-field">
                <label>Password</label>
                <div className="lp-pwd-wrap">
                  <input
                    type={showPwd ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Enter password"
                    autoComplete="current-password"
                  />
                  <button type="button" className="lp-pwd-toggle" onClick={() => setShowPwd(v => !v)}>
                    {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button type="submit" className="lp-submit-btn" disabled={loading}>
                {loading ? <Loader2 size={18} className="spin" /> : 'Authenticate & Enter Portal'}
              </button>
            </form>

            <div className="lp-footer-note">
              Default password across all demo accounts: <code>Demo@1234</code>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        .spin { animation: spin 0.9s linear infinite; }

        .lp-full-wrapper {
          min-height: 100vh;
          width: 100vw;
          margin: 0;
          padding: 0;
          display: flex;
          flex-direction: column;
          background: #0A192F;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
          overflow-x: hidden;
        }

        .lp-top-nav {
          height: 60px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 32px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          background: rgba(10, 25, 47, 0.95);
          backdrop-filter: blur(10px);
          position: sticky;
          top: 0;
          z-index: 50;
        }

        .lp-back-btn {
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(255, 255, 255, 0.12);
          color: #E2E8F0;
          font-size: 0.85rem;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 16px;
          border-radius: 8px;
          transition: all 0.2s;
        }

        .lp-back-btn:hover {
          background: rgba(47, 95, 224, 0.2);
          border-color: #2F5FE0;
          color: #FFFFFF;
        }

        .lp-badge-online {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.8rem;
          color: #94A3B8;
          font-weight: 500;
        }

        .lp-pulse-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #10B981;
          box-shadow: 0 0 8px #10B981;
        }

        .lp-split-container {
          flex: 1;
          display: flex;
          width: 100%;
          min-height: calc(100vh - 60px);
        }

        /* Left Hero Pane */
        .lp-hero-pane {
          flex: 1.1;
          background: linear-gradient(135deg, #0A192F 0%, #0F284E 50%, #163C70 100%);
          padding: 48px 64px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          border-right: 1px solid rgba(255, 255, 255, 0.08);
          color: #FFFFFF;
          position: relative;
        }

        .lp-hero-content {
          max-width: 640px;
        }

        .lp-hero-logo {
          margin-bottom: 28px;
        }

        .lp-hero-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: rgba(37, 99, 235, 0.2);
          border: 1px solid rgba(59, 130, 246, 0.4);
          color: #93C5FD;
          font-size: 0.75rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          padding: 4px 12px;
          border-radius: 20px;
          margin-bottom: 16px;
        }

        .lp-hero-title {
          font-size: 2.25rem;
          font-weight: 800;
          line-height: 1.25;
          letter-spacing: -0.03em;
          margin: 0 0 16px 0;
          color: #FFFFFF;
        }

        .lp-hero-highlight {
          background: linear-gradient(90deg, #60A5FA 0%, #34D399 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .lp-hero-desc {
          font-size: 1rem;
          line-height: 1.6;
          color: #94A3B8;
          margin-bottom: 32px;
        }

        .lp-metrics-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
          margin-bottom: 36px;
        }

        .lp-metric-card {
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 12px;
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .lp-metric-val {
          font-size: 1.4rem;
          font-weight: 800;
          color: #FFFFFF;
        }

        .lp-metric-lbl {
          font-size: 0.72rem;
          color: #94A3B8;
          line-height: 1.35;
        }

        .lp-feature-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .lp-feature-item {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 0.88rem;
          color: #CBD5E1;
        }

        .lp-check-icon {
          color: #34D399;
          flex-shrink: 0;
        }

        /* Right Auth Pane */
        .lp-auth-pane {
          flex: 1;
          background: #F8FAFC;
          padding: 40px 64px;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow-y: auto;
        }

        .lp-auth-card {
          width: 100%;
          max-width: 580px;
          display: flex;
          flex-direction: column;
        }

        .lp-auth-header {
          margin-bottom: 20px;
        }

        .lp-auth-header h2 {
          font-size: 1.75rem;
          font-weight: 800;
          color: #0F172A;
          margin: 0 0 6px 0;
          letter-spacing: -0.02em;
        }

        .lp-auth-header p {
          font-size: 0.88rem;
          color: #64748B;
          margin: 0;
        }

        .lp-section-label {
          font-size: 0.7rem;
          font-weight: 800;
          color: #64748B;
          letter-spacing: 0.06em;
          margin-bottom: 8px;
        }

        .lp-demo-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 10px;
        }

        .lp-role-btn {
          background: #FFFFFF;
          border: 1.5px solid #E2E8F0;
          border-radius: 12px;
          padding: 12px 14px;
          display: flex;
          align-items: flex-start;
          gap: 10px;
          text-align: left;
          cursor: pointer;
          transition: all 0.2s;
        }

        .lp-role-btn:hover {
          border-color: #2F5FE0;
          box-shadow: 0 4px 14px rgba(47, 95, 224, 0.08);
          transform: translateY(-1px);
        }

        .lp-role-dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          margin-top: 4px;
          flex-shrink: 0;
        }

        .lp-role-text {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .lp-role-name {
          font-size: 0.85rem;
          font-weight: 700;
          color: #0F172A;
        }

        .lp-role-desc {
          font-size: 0.72rem;
          color: #64748B;
          line-height: 1.25;
        }

        .lp-drivers-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 8px;
        }

        .lp-driver-pill {
          background: #FFFFFF;
          border: 1px solid #E2E8F0;
          border-radius: 8px;
          padding: 8px 12px;
          display: flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
          transition: all 0.15s;
          text-align: left;
        }

        .lp-driver-pill:hover {
          border-color: #10B981;
          background: #F0FDF4;
        }

        .lp-driver-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          flex-shrink: 0;
        }

        .lp-driver-name {
          font-size: 0.78rem;
          font-weight: 600;
          color: #1E293B;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .lp-divider {
          display: flex;
          align-items: center;
          gap: 12px;
          margin: 20px 0 16px 0;
          color: #94A3B8;
          font-size: 0.7rem;
          font-weight: 700;
          letter-spacing: 0.05em;
        }

        .lp-divider::before, .lp-divider::after {
          content: '';
          flex: 1;
          height: 1px;
          background: #E2E8F0;
        }

        .lp-form {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .lp-field {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .lp-field label {
          font-size: 0.75rem;
          font-weight: 700;
          color: #475569;
          text-transform: uppercase;
          letter-spacing: 0.04em;
        }

        .lp-field input {
          background: #FFFFFF;
          border: 1.5px solid #CBD5E1;
          border-radius: 10px;
          padding: 0 14px;
          height: 44px;
          color: #0F172A;
          font-size: 0.9rem;
          outline: none;
          transition: border-color 0.2s;
        }

        .lp-field input:focus {
          border-color: #2F5FE0;
          box-shadow: 0 0 0 3px rgba(47, 95, 224, 0.12);
        }

        .lp-pwd-wrap {
          position: relative;
        }

        .lp-pwd-wrap input {
          width: 100%;
          padding-right: 44px;
          box-sizing: border-box;
        }

        .lp-pwd-toggle {
          position: absolute;
          right: 12px;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          color: #64748B;
          cursor: pointer;
          padding: 4px;
          display: flex;
          align-items: center;
        }

        .lp-submit-btn {
          margin-top: 4px;
          height: 46px;
          background: #2F5FE0;
          color: #FFFFFF;
          border: none;
          border-radius: 10px;
          font-size: 0.92rem;
          font-weight: 700;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          transition: background 0.2s;
        }

        .lp-submit-btn:hover {
          background: #1D4ED8;
        }

        .lp-submit-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .lp-error {
          display: flex;
          align-items: center;
          gap: 8px;
          background: #FEF2F2;
          color: #B91C1C;
          border: 1px solid #FCA5A5;
          border-radius: 10px;
          padding: 10px 14px;
          font-size: 0.85rem;
          font-weight: 500;
          margin-bottom: 16px;
        }

        .lp-footer-note {
          margin-top: 14px;
          text-align: center;
          font-size: 0.78rem;
          color: #64748B;
        }

        .lp-footer-note code {
          background: #E2E8F0;
          padding: 2px 6px;
          border-radius: 4px;
          font-family: monospace;
          color: #0F172A;
          font-weight: 600;
        }

        @media (max-width: 1024px) {
          .lp-split-container {
            flex-direction: column;
          }
          .lp-hero-pane {
            padding: 36px 24px;
          }
          .lp-auth-pane {
            padding: 32px 20px;
          }
          .lp-demo-grid, .lp-drivers-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
