import { useState } from "react";
import axios from "axios";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const emailRegex = /.+@.+\..+/;

function EmailOTP() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [status, setStatus] = useState({ type: "idle", message: "" });
  const [isSending, setIsSending] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);

  const sendOtp = async () => {
    if (!emailRegex.test(email)) {
      setStatus({ type: "error", message: "Enter a valid email address." });
      return;
    }

    setIsSending(true);
    setStatus({ type: "info", message: "Sending code..." });

    try {
      await axios.post(`${API_BASE}/send-email-otp`, { email });
      setStatus({ type: "success", message: "OTP sent to your inbox." });
    } catch (err) {
      setStatus({
        type: "error",
        message: err.response?.data?.message || "Failed to send email OTP."
      });
    } finally {
      setIsSending(false);
    }
  };

  const verifyOtp = async () => {
    if (!otp) {
      setStatus({ type: "error", message: "Enter the OTP you received." });
      return;
    }

    setIsVerifying(true);
    setStatus({ type: "info", message: "Verifying..." });

    try {
      const res = await axios.post(`${API_BASE}/verify-email-otp`, { email, otp });
      if (res.data.success) {
        setStatus({ type: "success", message: "Email verified." });
        setOtp("");
      } else {
        setStatus({ type: "error", message: res.data.message || "Invalid OTP." });
      }
    } catch (err) {
      setStatus({
        type: "error",
        message: err.response?.data?.message || "Verification failed."
      });
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="stack gap-m">
      <label className="field">
        <span>Email address</span>
        <input
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </label>

      <div className="cluster">
        <button className="btn" onClick={sendOtp} disabled={isSending}>
          {isSending ? "Sending..." : "Send OTP"}
        </button>
      </div>

      <label className="field">
        <span>Enter OTP</span>
        <input
          inputMode="numeric"
          pattern="[0-9]*"
          placeholder="6-digit code"
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
        />
      </label>

      <div className="cluster">
        <button className="btn secondary" onClick={verifyOtp} disabled={isVerifying}>
          {isVerifying ? "Checking..." : "Verify"}
        </button>
      </div>

      {status.message && (
        <div className={`status status--${status.type}`}>
          {status.message}
        </div>
      )}
    </div>
  );
}

export default EmailOTP;