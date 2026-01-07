import React, { useEffect, useState } from 'react';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { Check, ShieldCheck, Star, Loader2, ArrowRight, ExternalLink } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { db } from '../services/firebase';
import { doc, setDoc } from 'firebase/firestore';

// ------------------------------------------------------------------
// CONFIGURATION
// ------------------------------------------------------------------
// 1. Go to https://dashboard.stripe.com/payment-links
// 2. Create a new payment link for your product
// 3. Paste the URL below (e.g., https://buy.stripe.com/test_...)
// 4. IMPORTANT: In Stripe "After payment" settings, set redirect to: 
//    https://your-app-url.web.app/?success=true
// ------------------------------------------------------------------
const STRIPE_PAYMENT_LINK = "https://buy.stripe.com/test_dRmaEX47x3f87ny40C6sw01";

export const SubscriptionPage: React.FC = () => {
  const { currentUser, checkSubscription, signOut } = useAuth();
  const [loading, setLoading] = useState(false);
  const [activating, setActivating] = useState(false);

  useEffect(() => {
    // Check for success flag from Stripe Redirect
    const checkPaymentSuccess = async () => {
      const params = new URLSearchParams(window.location.search);
      if (params.get('success') === 'true' && currentUser) {
        setActivating(true);
        try {
          // 1. Update Firestore
          await setDoc(doc(db, 'users', currentUser.uid), {
            email: currentUser.email,
            isSubscribed: true,
            subscriptionDate: new Date().toISOString(),
            paymentProvider: 'stripe_payment_link',
            status: 'active'
          }, { merge: true });

          // 2. Refresh Context
          await checkSubscription();
          
          // 3. Clean URL (remove ?success=true)
          window.history.replaceState({}, '', window.location.pathname);
          
        } catch (error) {
          console.error("Activation error:", error);
          alert("Error activating subscription. Please contact support.");
          setActivating(false);
        }
      }
    };

    checkPaymentSuccess();
  }, [currentUser, checkSubscription]);

  const handleSubscribe = () => {
    setLoading(true);
    // Redirect to Stripe Hosted Checkout
    window.location.href = STRIPE_PAYMENT_LINK;
  };

  if (activating) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream-200">
        <Card className="flex flex-col items-center gap-4 p-10 animate-fade-in">
          <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-2">
            <Loader2 size={32} className="animate-spin" />
          </div>
          <h2 className="text-2xl font-bold text-nixtio-black">Activating Account</h2>
          <p className="text-gray-500">Verifying payment and setting up your workspace...</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-cream-200">
      <div className="w-full max-w-4xl grid md:grid-cols-2 gap-8 items-center">
        
        {/* Left Side: Value Prop */}
        <div className="hidden md:flex flex-col gap-6 animate-slide-right p-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-nixtio-yellow/20 text-yellow-800 text-sm font-bold w-fit">
            <Star size={14} className="fill-yellow-800" />
            Premium Access
          </div>
          <h1 className="text-4xl lg:text-5xl font-bold leading-tight text-nixtio-black">
            Upgrade your <br />
            <span className="relative">
              workflow.
              <span className="absolute bottom-1 left-0 w-full h-3 bg-nixtio-yellow/40 -z-10 rounded-full"></span>
            </span>
          </h1>
          <p className="text-lg text-gray-500 leading-relaxed">
            Unlock the full power of Nixtio Invoice Gen. Generate unlimited AI-powered invoices and impress your clients.
          </p>
          
          <div className="grid gap-4 mt-4">
            {[
              { title: 'Unlimited Invoices', desc: 'Create as many as you need' },
              { title: 'AI Description Polishing', desc: 'Professional rewriting instantly' },
              { title: 'Premium Templates', desc: 'Access all design styles' },
              { title: 'Priority Support', desc: '24/7 dedicated assistance' }
            ].map((feature, i) => (
              <div key={i} className="flex gap-4 items-start animate-fade-in" style={{ animationDelay: `${i * 100}ms` }}>
                <div className="mt-1 w-6 h-6 rounded-full bg-nixtio-black text-nixtio-yellow flex items-center justify-center flex-shrink-0">
                  <Check size={14} strokeWidth={3} />
                </div>
                <div>
                  <h4 className="font-bold text-nixtio-black">{feature.title}</h4>
                  <p className="text-sm text-gray-500">{feature.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Side: Checkout Card */}
        <div className="animate-slide-up w-full max-w-md mx-auto relative">
           <div className="absolute -inset-1 bg-gradient-to-r from-nixtio-yellow to-orange-300 rounded-[2.2rem] blur opacity-30 animate-pulse"></div>
          
           <Card className="relative !p-0 overflow-hidden flex flex-col shadow-2xl">
              <div className="bg-nixtio-black p-8 text-white relative overflow-hidden h-40 flex items-center">
                 <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-bl-full"></div>
                 <div>
                    <h3 className="text-gray-300 font-medium mb-1">Monthly Subscription</h3>
                    <div className="flex items-baseline gap-1">
                      <span className="text-5xl font-bold">$10</span>
                      <span className="text-gray-400">/ month</span>
                    </div>
                 </div>
              </div>

              <div className="p-8 bg-white flex flex-col gap-6">
                 <div className="space-y-4">
                    <div className="flex justify-between items-center text-sm text-gray-600 border-b border-gray-100 pb-3">
                      <span>Pro License</span>
                      <span className="font-semibold text-nixtio-black">$10.00</span>
                    </div>
                    <div className="flex justify-between items-center text-lg font-bold text-nixtio-black">
                      <span>Total Due</span>
                      <span>$10.00</span>
                    </div>
                 </div>

                 <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl flex items-start gap-3">
                    <ShieldCheck size={20} className="text-blue-600 flex-shrink-0 mt-0.5" />
                    <div className="text-sm text-blue-900">
                       <p className="font-bold mb-1">Secure Checkout</p>
                       <p className="opacity-80 leading-relaxed">
                         You will be redirected to Stripe to complete your purchase securely. We do not store your card details.
                       </p>
                    </div>
                 </div>

                 <Button 
                   onClick={handleSubscribe}
                   disabled={loading}
                   className="w-full h-14 text-lg shadow-lg shadow-nixtio-yellow/20"
                 >
                    {loading ? (
                      <span className="flex items-center gap-2"><Loader2 className="animate-spin" /> Redirecting...</span>
                    ) : (
                      <span className="flex items-center gap-2">Proceed to Payment <ArrowRight size={18} /></span>
                    )}
                 </Button>

                 <div className="text-center">
                    <button onClick={() => signOut()} className="text-xs text-gray-400 hover:text-red-500 transition-colors">
                       Sign out
                    </button>
                 </div>
              </div>
           </Card>
        </div>

      </div>
    </div>
  );
};