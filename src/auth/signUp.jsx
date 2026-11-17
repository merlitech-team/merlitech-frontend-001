import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { setCash } from '../student/cashe';
import styles from './signup.module.css';
import { apiReq } from '../student/toBackend/api';

export default function Signup({ yathekaAuth }) {
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [errorMessage, setErrorMessage] = useState('');

    // Controls whether we show the signup form or the 6-digit OTP box
    const [step, setStep] = useState('form');
    const [pendingEmail, setPendingEmail] = useState('');
    const [code, setCode] = useState('');
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const tapangaSubmit = async (e) => {
        e.preventDefault();
        setErrorMessage('');

        if (password !== confirmPassword) {
            setErrorMessage("Passwords do not match!");
            setPassword('');
            setConfirmPassword('');
            return;
        }

        setLoading(true);
        const submittedEmail = email.trim().toLowerCase();

        const response = await apiReq("/merlitech/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                name: fullName,
                email: submittedEmail,
                password: password,
            }),
        });
        setLoading(false);

        setFullName('');
        setEmail('');
        setPassword('');
        setConfirmPassword('');

        if (response.success) {
            // Switch to 6-digit verification code step
            setPendingEmail(response.data?.email || submittedEmail);
            setStep('verify');
        } else {
            const errorMsg =
                response.data?.error ||
                response.data?.err ||
                response.data?.message ||
                response.errorTxt ||
                response.err ||
                "Registration failed. Please try again.";

            setErrorMessage(errorMsg);
        }
    };

    const handleVerifyCode = async (e) => {
        e.preventDefault();
        setErrorMessage('');
        setLoading(true);

        const response = await apiReq("/merlitech/verifyEmail", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                email: pendingEmail,
                code: code.trim(),
            }),
        });
        setLoading(false);

        if (response.success) {
            setCash('token', response.data.token);
            setCash('user', {
                ...response.data.user,
                token: response.data.token,
            });
            if (yathekaAuth) yathekaAuth();
            navigate("/");
        } else {
            setErrorMessage(
                response.data?.error || "Invalid or expired verification code"
            );
        }
    };

    return (
        <div className={styles.pageContainer}>
            <div className={styles.wholeForm}>
                {step === 'form' ? (
                    <form className={styles.formContainer} onSubmit={tapangaSubmit}>
                        <h1 className={styles.heading1}>Create Account</h1>
                        <h2 className={styles.heading2}>Get started with your free account</h2>

                        {errorMessage && (
                            <div
                                style={{
                                    backgroundColor: '#fef3f2',
                                    color: '#d92d20',
                                    border: '1px solid #fecdca',
                                    borderRadius: '8px',
                                    padding: '0.65rem 0.85rem',
                                    fontSize: '0.88rem',
                                    fontWeight: '600',
                                    marginBottom: '0.75rem',
                                    textAlign: 'center',
                                }}
                            >
                                {errorMessage}
                            </div>
                        )}

                        <label className={styles.labels}>Full Name</label>
                        <input
                            className={styles.inputs}
                            type="text"
                            placeholder="Janet Banda"
                            value={fullName}
                            onChange={(e) => {
                                setFullName(e.target.value);
                                if (errorMessage) setErrorMessage('');
                            }}
                            required
                        />

                        <label className={styles.labels}>Email Address</label>
                        <input
                            className={styles.inputs}
                            type="email"
                            autoComplete="off"
                            placeholder="name@example.com"
                            value={email}
                            onChange={(e) => {
                                setEmail(e.target.value);
                                if (errorMessage) setErrorMessage('');
                            }}
                            required
                        />

                        <label className={styles.labels}>Password</label>
                        <input
                            className={styles.inputs}
                            type="password"
                            autoComplete="new-password"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => {
                                setPassword(e.target.value);
                                if (errorMessage) setErrorMessage('');
                            }}
                            required
                        />

                        <label className={styles.labels}>Confirm Password</label>
                        <input
                            className={styles.inputs}
                            type="password"
                            autoComplete="new-password"
                            placeholder="••••••••"
                            value={confirmPassword}
                            onChange={(e) => {
                                setConfirmPassword(e.target.value);
                                if (errorMessage) setErrorMessage('');
                            }}
                            required
                        />

                        <button className={styles.submitbtn} type="submit" disabled={loading}>
                            {loading ? 'Sending Code...' : 'Sign Up'}
                        </button>

                        <p className={styles.signUpText}>
                            Already have an account?{' '}
                            <Link className={styles.link} to="/login">Login</Link>
                        </p>
                    </form>
                ) : (
                    <form className={styles.formContainer} onSubmit={handleVerifyCode}>
                        <h1 className={styles.heading1}>Verify Your Email</h1>
                        <h2 className={styles.heading2}>
                            We sent a 6-digit code to <strong>{pendingEmail}</strong>
                        </h2>

                        {errorMessage && (
                            <div
                                style={{
                                    backgroundColor: '#fef3f2',
                                    color: '#d92d20',
                                    border: '1px solid #fecdca',
                                    borderRadius: '8px',
                                    padding: '0.65rem 0.85rem',
                                    fontSize: '0.88rem',
                                    fontWeight: '600',
                                    marginBottom: '0.75rem',
                                    textAlign: 'center',
                                }}
                            >
                                {errorMessage}
                            </div>
                        )}

                        <label className={styles.labels}>6-Digit Verification Code</label>
                        <input
                            className={styles.inputs}
                            type="text"
                            inputMode="numeric"
                            maxLength={6}
                            placeholder="123456"
                            value={code}
                            onChange={(e) => {
                                setCode(e.target.value);
                                if (errorMessage) setErrorMessage('');
                            }}
                            style={{ textAlign: 'center', letterSpacing: '6px', fontSize: '1.25rem', fontWeight: '700' }}
                            required
                        />

                        <button className={styles.submitbtn} type="submit" disabled={loading}>
                            {loading ? 'Verifying...' : 'Verify & Continue'}
                        </button>

                        <p className={styles.signUpText}>
                            Entered the wrong email?{' '}
                            <button
                                type="button"
                                className={styles.link}
                                onClick={() => {
                                    setStep('form');
                                    setCode('');
                                    setCode('');
                                    setErrorMessage('');
                                }}
                                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                            >
                                Go back
                            </button>
                        </p>
                    </form>
                )}
            </div>
        </div>
    );
}
