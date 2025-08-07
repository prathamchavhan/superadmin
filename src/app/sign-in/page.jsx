'use client';
import { supabase } from '../../../lib/supabaseClient';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useRef } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const cooldownTimerRef = useRef(null);

  // Start cooldown timer
  const startCooldown = (seconds) => {
    if (cooldownTimerRef.current) clearInterval(cooldownTimerRef.current);
    setCooldown(seconds);
    cooldownTimerRef.current = setInterval(() => {
      setCooldown((prev) => {
        if (prev <= 1) {
          clearInterval(cooldownTimerRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleGoogleLogin = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
    });
    if (error) setError(error.message);
  };

  const handleEmailLogin = async () => {
    if (cooldown > 0) return; // prevent clicks during cooldown
    const { error } = await supabase.auth.signInWithOtp({ email });
    if (error) {
      if (error.message.toLowerCase().includes('security purposes')) {
        startCooldown(60); // 60 seconds cooldown
        setError('Too many login requests. Try again in 60 seconds.');
      } else {
        setError(error.message);
      }
    } else {
      alert("Check your email for the magic link!");
      startCooldown(60);
    }
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) router.push('/');
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) router.push('/');
    });

    return () => {
      subscription.unsubscribe();
      if (cooldownTimerRef.current) clearInterval(cooldownTimerRef.current);
    };
  }, []);

  return (
    <div className="d-flex min-vh-100">
      {/* Left section */}
      <div
        className="col-md-6 d-flex flex-column justify-content-center align-items-center text-white position-relative"
        style={{
          background: 'linear-gradient(135deg, #6bdfd6, #4effed, #0afff3)',
          padding: '2rem',
        }}
      >
        <h2 className="fw-bold text-center mb-4">
          Connect with top talent,<br />build your dream team.
        </h2>
        <img
          src="/images/aavi.png"
          className="img-fluid rounded"
          style={{ maxHeight: '450px' }}
          alt="App preview"
        />
      </div>

      {/* Right section */}
      <div className="col-md-6 d-flex align-items-center justify-content-center">
        <div className="w-75">
          <h2 className="mb-3 fw-bold">Welcome again</h2>
          <p className="text-muted">For Superadmin</p>

          <button
            onClick={handleGoogleLogin}
            className="btn btn-outline-dark w-100 mb-3"
            disabled={cooldown > 0}
          >
            <img src="https://img.icons8.com/color/16/000000/google-logo.png" alt="Google" className="me-2" />
            Continue with Google
          </button>

          <div className="text-center my-2 text-muted">OR</div>

          <input
            type="email"
            className="form-control mb-2"
            placeholder="Enter email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={cooldown > 0}
          />
          <button
            onClick={handleEmailLogin}
            className="btn btn-dark w-100"
            disabled={cooldown > 0}
          >
            {cooldown > 0 ? `Try again in ${cooldown}s` : 'Continue'}
          </button>

          {error && <p className="text-danger mt-3">{error}</p>}

          <p className="mt-3 text-muted text-center">
            By continuing, you agree to Jobsliner’s <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a>.
          </p>
        </div>
      </div>
    </div>
  );
}
