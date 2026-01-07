import React, { useState } from 'react';
import { auth } from '../services/firebase';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signInWithPopup, 
  GoogleAuthProvider,
  updateProfile
} from 'firebase/auth';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Card } from './ui/Card';
import { ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError('');
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (err: any) {
      console.error("Google Sign In Error:", err);
      
      if (err.code === 'auth/unauthorized-domain') {
        setError(`Domain not allowed. Add "${window.location.hostname}" to Firebase Console > Authentication > Settings > Authorized Domains.`);
      } else if (err.code === 'auth/popup-closed-by-user') {
        setError('Sign in was cancelled.');
      } else {
        const msg = err.message || 'Failed to sign in with Google';
        setError(msg);
      }
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        if (name) {
          await updateProfile(userCredential.user, { displayName: name });
        }
      }
    } catch (err: any) {
      // Clean up firebase error messages
      console.error("Auth Error:", err);
      const msg = err.code ? err.code.replace('auth/', '').replace(/-/g, ' ') : 'Authentication failed';
      setError(msg.charAt(0).toUpperCase() + msg.slice(1));
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 md:p-8 bg-cream-200">
      <div className="w-full max-w-5xl grid md:grid-cols-2 gap-8 items-center">
        
        {/* Left Side: Branding & Info */}
        <div className="hidden md:flex flex-col gap-6 animate-slide-right">
          <div className="w-16 h-16 bg-nixtio-black rounded-2xl flex items-center justify-center text-white font-bold text-3xl shadow-xl mb-4">
            Nx
          </div>
          <h1 className="text-5xl font-bold leading-tight text-nixtio-black">
            Invoicing made <br />
            <span className="relative">
              beautiful.
              <span className="absolute bottom-1 left-0 w-full h-3 bg-nixtio-yellow/40 -z-10 rounded-full"></span>
            </span>
          </h1>
          <p className="text-lg text-gray-500 max-w-md leading-relaxed">
            Create professional, stunning invoices in seconds with our AI-powered generator. Join thousands of freelancers and agencies today.
          </p>
          
          <div className="flex flex-col gap-4 mt-4">
            {['AI-Powered Descriptions', 'Premium Templates', 'Instant PDF Generation'].map((feature, i) => (
              <div key={i} className="flex items-center gap-3 text-nixtio-black font-medium opacity-0 animate-fade-in" style={{ animationDelay: `${i * 150 + 300}ms`, animationFillMode: 'forwards' }}>
                <CheckCircle2 size={20} className="text-nixtio-yellowHover" />
                {feature}
              </div>
            ))}
          </div>
        </div>

        {/* Right Side: Auth Form */}
        <div className="w-full max-w-md mx-auto animate-slide-up">
          <Card className="!p-8 md:!p-10 shadow-2xl relative overflow-hidden">
            {/* Decorative background blob */}
            <div className="absolute -top-20 -right-20 w-64 h-64 bg-nixtio-yellow/20 rounded-full blur-3xl pointer-events-none"></div>

            <div className="relative z-10">
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-nixtio-black">
                  {isLogin ? 'Welcome Back' : 'Create Account'}
                </h2>
                <p className="text-gray-500 text-sm mt-2">
                  {isLogin ? 'Enter your credentials to access your dashboard' : 'Start your journey with Nixtio today'}
                </p>
              </div>

              {error && (
                <div className="mb-6 p-4 rounded-xl bg-red-50 text-red-600 text-sm flex flex-col gap-1 animate-fade-in">
                  <div className="flex items-center gap-2 font-bold">
                    <AlertCircle size={16} />
                    <span>Error</span>
                  </div>
                  <span className="break-words">{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                {!isLogin && (
                  <Input 
                    label="Full Name" 
                    placeholder="John Doe" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                )}
                
                <Input 
                  label="Email Address" 
                  type="email" 
                  placeholder="name@company.com" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                
                <Input 
                  label="Password" 
                  type="password" 
                  placeholder="••••••••" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />

                <Button type="submit" loading={loading} className="w-full mt-2">
                  {isLogin ? 'Sign In' : 'Create Account'}
                  {!loading && <ArrowRight size={16} className="ml-2" />}
                </Button>
              </form>

              <div className="my-6 flex items-center gap-4">
                <div className="h-px bg-gray-200 flex-1"></div>
                <span className="text-xs text-gray-400 font-medium uppercase">Or continue with</span>
                <div className="h-px bg-gray-200 flex-1"></div>
              </div>

              <button 
                type="button"
                onClick={handleGoogleSignIn}
                disabled={loading}
                className="w-full flex items-center justify-center gap-3 bg-white border-2 border-gray-100 hover:border-gray-200 hover:bg-gray-50 text-nixtio-black font-medium py-3 px-4 rounded-xl transition-all duration-200 active:scale-95 disabled:opacity-50"
              >
                <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-5 h-5" />
                Sign in with Google
              </button>

              <div className="mt-8 text-center">
                <p className="text-sm text-gray-500">
                  {isLogin ? "Don't have an account?" : "Already have an account?"}
                  <button 
                    onClick={() => { setIsLogin(!isLogin); setError(''); }}
                    className="ml-2 font-bold text-nixtio-black hover:underline"
                  >
                    {isLogin ? 'Sign up' : 'Sign in'}
                  </button>
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};