'use client';

import React, { useState } from 'react';
import PageHero from '@/components/PageHero';

export default function AccountPage() {
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPass, setRegPass] = useState('');

  return (
    <>
      <PageHero title="My Client Account" />

      <section className="section-padding" data-theme="light">
        <div className="container">
          <div className="contact-layout" style={{ maxWidth: '1000px', margin: '0 auto', gridTemplateColumns: '1fr 1fr' }}>
            {/* Log In Form */}
            <div className="contact-form-panel">
              <h3 style={{ fontSize: '1.6rem', marginBottom: '24px' }} className="text-gold">
                <i className="fas fa-sign-in-alt" style={{ marginRight: '8px' }}></i> Login
              </h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  alert('Login successful (Mock)!');
                }}
              >
                <div className="form-field">
                  <label htmlFor="login-email">Email or Username</label>
                  <input type="email" id="login-email" className="form-input" required placeholder="john@example.com" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} />
                </div>
                <div className="form-field">
                  <label htmlFor="login-pass">Password</label>
                  <input type="password" id="login-pass" className="form-input" required placeholder="••••••••" value={loginPass} onChange={(e) => setLoginPass(e.target.value)} />
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%', borderRadius: 'var(--radius-full)' }}>
                  Sign In
                </button>
              </form>
            </div>

            {/* Registration Form */}
            <div className="contact-form-panel">
              <h3 style={{ fontSize: '1.6rem', marginBottom: '24px' }} className="text-gold">
                <i className="fas fa-user-plus" style={{ marginRight: '8px' }}></i> Register
              </h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  alert('Registration successful (Mock)!');
                }}
              >
                <div className="form-field">
                  <label htmlFor="reg-name">Full Name</label>
                  <input type="text" id="reg-name" className="form-input" required placeholder="John Doe" value={regName} onChange={(e) => setRegName(e.target.value)} />
                </div>
                <div className="form-field">
                  <label htmlFor="reg-email">Email Address</label>
                  <input type="email" id="reg-email" className="form-input" required placeholder="john@example.com" value={regEmail} onChange={(e) => setRegEmail(e.target.value)} />
                </div>
                <div className="form-field">
                  <label htmlFor="reg-pass">Password</label>
                  <input type="password" id="reg-pass" className="form-input" required placeholder="••••••••" value={regPass} onChange={(e) => setRegPass(e.target.value)} />
                </div>
                <button type="submit" className="btn btn-outline" style={{ width: '100%', borderRadius: 'var(--radius-full)' }}>
                  Create Account
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
