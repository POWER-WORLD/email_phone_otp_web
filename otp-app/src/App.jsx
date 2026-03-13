import EmailOTP from "./components/EmailOTP";
import PhoneOTP from "./components/PhoneOTP";

function App() {
  return (
    <div className="page">
      <header className="hero">
        <p className="eyebrow">OTP Playground</p>
        <h1>Verification Hub</h1>
        <p className="lede">
          Test email and SMS verification flows with a clean, guided interface.
          Use your own credentials to send codes safely.
        </p>
      </header>

      <section className="grid">
        <article className="card">
          <div className="card__head">
            <div>
              <p className="eyebrow">Email</p>
              <h2>Email Verification</h2>
              <p className="muted">Send and confirm one-time codes via email.</p>
            </div>
          </div>
          <EmailOTP />
        </article>

        <article className="card">
          <div className="card__head">
            <div>
              <p className="eyebrow">SMS</p>
              <h2>Phone Verification</h2>
              <p className="muted">Trigger Firebase phone auth with reCAPTCHA.</p>
            </div>
          </div>
          <PhoneOTP />
        </article>
      </section>
    </div>
  );
}

export default App;