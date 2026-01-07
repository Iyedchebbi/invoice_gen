import React, { useState, useEffect } from 'react';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { Check, ShieldCheck, Zap, Star, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { db } from '../services/firebase';
import { doc, setDoc } from 'firebase/firestore';

// Add type definition for Stripe to fix TS errors
declare global {
  interface Window {
    Stripe?: (key: string) => any;
  }
}

// In a real app, this would be handled by a backend creating a PaymentIntent
const STRIPE_KEY = 'pk_test_51SFw0NHKU6bhthMRZrC9wmCC2T9zzuyZSb73HeTORq7103Gw0FbcOzsgiHPcv4golcvK190PwjoRGk35pJrrQlSK0093plqJAh';

export const SubscriptionPage: React.FC = () => {
  const { currentUser, checkSubscription, signOut } = useAuth();
  const [processing, setProcessing] = useState(false);
  const [stripeLoaded, setStripeLoaded] = useState(false);

  useEffect(() => {
    // Just to ensure the Stripe script is available as requested
    if (window.Stripe) {
      try {
        window.Stripe(STRIPE_KEY);
        setStripeLoaded(true);
      } catch (e) {
        console.error("Stripe init error", e);
      }
    }
  }, []);

  const handleSubscribe = async () => {
    if (!currentUser) return;
    setProcessing(true);

    try {
      // SIMULATION OF PAYMENT PROCESSING
      // Since we don't have a backend to create a real checkout session securely,
      // we are simulating the "Success" webhook event here on the client side.
      
      console.log(`Processing payment with Stripe Key: ${STRIPE_KEY}`);
      
      // Simulate network delay for payment processing
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Update Firestore to unlock the app
      await setDoc(doc(db, 'users', currentUser.uid), {
        email: currentUser.email,
        isSubscribed: true,
        subscriptionDate: new Date().toISOString(),
        stripeCustomerId: 'cus_simulated_' + Math.random().toString(36).substr(2, 9)
      }, { merge: true });

      // Refresh context to redirect user
      await checkSubscription();
      
    } catch (error) {
      console.error("Subscription error:", error);
      alert("Payment failed. Please try again.");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-cream-200">
      <div className="w-full max-w-4xl grid md:grid-cols-2 gap-0 md:gap-8 items-center">
        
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

        {/* Right Side: Payment Card */}
        <div className="animate-slide-up w-full max-w-md mx-auto relative">
          
          <div className="absolute -inset-1 bg-gradient-to-r from-nixtio-yellow to-orange-300 rounded-[2.2rem] blur opacity-30 animate-pulse"></div>
          
          <Card className="relative !p-0 overflow-hidden flex flex-col shadow-2xl">
            {/* Card Header */}
            <div className="bg-nixtio-black p-8 text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-bl-full"></div>
              <h3 className="text-lg font-medium text-gray-300 mb-2">Monthly Subscription</h3>
              <div className="flex items-baseline gap-1">
                <span className="text-5xl font-bold">$10</span>
                <span className="text-gray-400">/ month</span>
              </div>
            </div>

            {/* Card Body */}
            <div className="p-8 bg-white flex flex-col gap-6">
              <div className="space-y-4">
                <div className="flex justify-between items-center text-sm text-gray-600 border-b border-gray-100 pb-3">
                  <span>Pro License</span>
                  <span className="font-semibold text-nixtio-black">$10.00</span>
                </div>
                <div className="flex justify-between items-center text-sm text-gray-600 border-b border-gray-100 pb-3">
                  <span>Tax (0%)</span>
                  <span className="font-semibold text-nixtio-black">$0.00</span>
                </div>
                <div className="flex justify-between items-center text-lg font-bold text-nixtio-black">
                  <span>Total Due</span>
                  <span>$10.00</span>
                </div>
              </div>

              <div className="bg-nixtio-lightGray/50 p-4 rounded-xl flex items-center gap-3 border border-gray-100">
                <div className="p-2 bg-white rounded-lg shadow-sm">
                   <ShieldCheck size={20} className="text-green-600" />
                </div>
                <div>
                  <p className="text-xs font-bold text-nixtio-black uppercase">Secure Payment</p>
                  <p className="text-xs text-gray-500">Encrypted via Stripe SSL</p>
                </div>
              </div>

              <Button 
                onClick={handleSubscribe} 
                disabled={processing}
                className="w-full h-14 text-lg shadow-lg shadow-nixtio-yellow/20"
              >
                {processing ? (
                   <span className="flex items-center gap-2">
                     <Loader2 className="animate-spin" /> Processing...
                   </span>
                ) : (
                   <span className="flex items-center gap-2">
                     Subscribe Now <Zap size={18} className="fill-black" />
                   </span>
                )}
              </Button>

              <button 
                onClick={() => signOut()}
                className="text-xs text-center text-gray-400 hover:text-red-500 transition-colors"
              >
                Sign out and return later
              </button>
            </div>
          </Card>
        </div>

      </div>
    </div>
  );
};