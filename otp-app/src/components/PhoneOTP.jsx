import { useRef, useState } from "react";
import { auth } from "../config/firebase";
import { RecaptchaVerifier, signInWithPhoneNumber } from "firebase/auth";

const E164_REGEX = /^\+[1-9]\d{9,14}$/;
const COUNTRY_OPTIONS = ["+1", "+44", "+61", "+81", "+91", "+971"];

const normalizeDigits = (value) => {
  const trimmed = value?.trim() || "";
  if (!trimmed) {
    return "";
  }
  return trimmed.replace(/\D/g, "");
};

const buildPhone = (countryCode, localNumber) => {
  const countryDigits = normalizeDigits(countryCode);
  const localDigits = normalizeDigits(localNumber);

  if (!countryDigits || !localDigits) {
    return "";
  }

  return `+${countryDigits}${localDigits}`;
};

const mapPhoneError = (err) => {
  const code = err?.code || "";
  const message = err?.message || "";

  if (code.includes("invalid-phone-number") || message.includes("INVALID_PHONE_NUMBER")) {
    return "Invalid phone number. Use full format like +911234567890 (10-15 digits).";
  }
  if (code.includes("too-many-requests")) {
    return "Too many attempts. Wait a while and try again.";
  }
  if (code.includes("captcha-check-failed")) {
    return "reCAPTCHA failed. Refresh and try again.";
  }
  return message || "Failed to send SMS OTP.";
};

function PhoneOTP() {
  const [countryCode, setCountryCode] = useState("+91");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [confirmation, setConfirmation] = useState(null);
  const [status, setStatus] = useState({ type: "idle", message: "" });
  const [isSending, setIsSending] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const recaptchaRef = useRef(null);

  const getRecaptcha = () => {
    if (!recaptchaRef.current) {
      recaptchaRef.current = new RecaptchaVerifier(auth, "recaptcha-container", {
        size: "invisible"
      });
    }
    return recaptchaRef.current;
  };

  const sendOtp = async () => {
    const formattedPhone = buildPhone(countryCode, phone);

    if (!formattedPhone) {
      setStatus({ type: "error", message: "Select country code and enter your phone number." });
      return;
    }

    if (!E164_REGEX.test(formattedPhone)) {
      setStatus({
        type: "error",
        message: "Invalid number format. Check country code and number length."
      });
      return;
    }

    setIsSending(true);
    setStatus({ type: "info", message: "Requesting SMS..." });
    setConfirmation(null);

    try {
      const verifier = getRecaptcha();
      const result = await signInWithPhoneNumber(auth, formattedPhone, verifier);
      setConfirmation(result);
      setStatus({ type: "success", message: "OTP sent via SMS." });
    } catch (err) {
      setStatus({ type: "error", message: mapPhoneError(err) });
    } finally {
      setIsSending(false);
    }
  };

  const verifyOtp = async () => {
    if (!otp) {
      setStatus({ type: "error", message: "Enter the OTP you received." });
      return;
    }
    if (!confirmation) {
      setStatus({ type: "error", message: "Send an OTP first." });
      return;
    }

    setIsVerifying(true);
    setStatus({ type: "info", message: "Verifying..." });

    try {
      await confirmation.confirm(otp);
      setStatus({ type: "success", message: "Phone verified." });
      setOtp("");
    } catch (err) {
      setStatus({ type: "error", message: err.message || "Invalid OTP." });
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="stack gap-m">
      <label className="field">
        <span>Phone number</span>
        <div className="cluster">
          <select value={countryCode} onChange={(e) => setCountryCode(e.target.value)}>
            {COUNTRY_OPTIONS.map((code) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
          </select>
          <input
            inputMode="tel"
            placeholder="1234567890"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>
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

      <div id="recaptcha-container" className="recaptcha-placeholder" />
    </div>
  );
}

export default PhoneOTP;