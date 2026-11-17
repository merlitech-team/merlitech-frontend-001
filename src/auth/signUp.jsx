import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { setCash } from '../student/cashe';
import styles from './signup.module.css';
import { apiReq } from '../student/toBackend/api';

// Helper to turn technical/server errors into user-friendly messages
function getFriendlyError(response, fallbackMsg) {
    if (response.status === 0) {
        return "Unable to reach the server. Please check your internet connection and try again.";
    }
    if (response.status >= 500) {
        return "Our server is having a temporary issue. Please try again in a moment.";
    }

    const rawMsg =
        response.data?.error ||
        response.data?.err ||
        response.data?.message ||
        "";

    // Catch technical database/Mongoose words even if returned with a 400 status
    const isTechnical = /buffering|timed out|mongoose|mongodb|econnrefused|syntaxerror|typeerror|cast to/i.test(rawMsg);

    if (!rawMsg || isTechnical) {
        return fallbackMsg;
    }

    return rawMsg;
}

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

        if (response.success) {
            setFullName('');
            setEmail('');
            setPassword('');
            setConfirmPassword('');
            setPendingEmail(response.data?.email || submittedEmail);
            setStep('verify');
        } else {
            // Keep name and email filled in so the user doesn't have to retype everything
            setPassword('');
            setConfirmPassword('');
            setErrorMessage(
                getFriendlyError(response, "Registration failed. Please try again.")
            );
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
                getFriendlyError(response, "Invalid or expired verification code.")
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

                        <label className={styles.labels}>Verification Code</label>
                        <input
                            className={styles.inputs}
                            type="text"
                            maxLength={6}
                            placeholder="123456"
                            value={code}
                            onChange={(e) => {
                                setCode(e.target.value);
                                if (errorMessage) setErrorMessage('');
                            }}
                            required
                        />

                        <button className={styles.submitbtn} type="submit" disabled={loading}>
                            {loading ? 'Verifying...' : 'Verify Email'}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}
