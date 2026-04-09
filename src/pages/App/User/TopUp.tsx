import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Coins, CreditCard, ShieldCheck, Zap, Star, Loader2 } from 'lucide-react';
import { playSound } from '@/src/lib/sounds';
import { supabase } from '@/src/lib/supabase';
import { toast } from 'sonner';

export default function TopUpPage({ profile }: { profile: any }) {
  const [selectedPack, setSelectedPack] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const packs = [
    { id: 1, amount: 500, price: 15000, bonus: 0, color: 'from-nexus-blue/20 to-black' },
    { id: 2, amount: 1200, price: 35000, bonus: 100, color: 'from-nexus-cyan/20 to-black' },
    { id: 3, amount: 2500, price: 70000, bonus: 300, color: 'from-nexus-purple/20 to-black' },
    { id: 4, amount: 6000, price: 150000, bonus: 1000, color: 'from-yellow-500/20 to-black' },
    { id: 5, amount: 15000, price: 350000, bonus: 3000, color: 'from-red-600/20 to-black' },
  ];

  const handlePurchase = async () => {
    if (!selectedPack || !profile) return;
    setLoading(true);
    playSound('click');
    
    const totalCoins = selectedPack.amount + selectedPack.bonus;
    
    // 1. Create Transaction Record
    const { error: txError } = await supabase
      .from('transactions')
      .insert([{
        user_id: profile.id,
        amount: selectedPack.price,
        nexus_coins: totalCoins,
        status: 'completed'
      }]);

    if (txError) {
      toast.error("Transaction failed: " + txError.message);
      setLoading(false);
      return;
    }

    // 2. Update Profile Coins
    const { error: profileError } = await supabase
      .from('profiles')
      .update({ nexus_coins: (profile.nexus_coins || 0) + totalCoins })
      .eq('id', profile.id);

    if (profileError) {
      toast.error("Failed to update balance: " + profileError.message);
    } else {
      playSound('success');
      toast.success(`Successfully recharged ${totalCoins} Nexus Coins!`);
      
      // Log activity
      await supabase.from('activity_logs').insert([{
        user_id: profile.id,
        action: 'TOP_UP',
        details: { amount: selectedPack.price, coins: totalCoins }
      }]);
      
      setSelectedPack(null);
    }
    setLoading(false);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-10">
      <div className="flex items-center gap-4">
        <Coins className="text-yellow-500" size={32} />
        <div>
          <h2 className="text-3xl font-black tracking-tight uppercase">Nexus Recharge</h2>
          <p className="text-nexus-cyan/40 font-mono text-[10px] uppercase tracking-[0.3em]">Power Up Your Account</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {packs.map((pack) => (
          <motion.div
            key={pack.id}
            whileHover={{ y: -10 }}
            onClick={() => {
              setSelectedPack(pack);
              playSound('click');
            }}
            className={`relative p-8 rounded-[2.5rem] bg-gradient-to-b ${pack.color} border transition-all cursor-pointer group nexus-panel ${selectedPack?.id === pack.id ? 'border-nexus-cyan shadow-[0_0_30px_rgba(0,242,255,0.2)]' : 'border-nexus-cyan/10'}`}
          >
            <div className="relative z-10 space-y-6 text-center">
              <div className="w-20 h-20 bg-black/40 rounded-2xl mx-auto border border-nexus-cyan/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Coins size={40} className="text-yellow-500" />
              </div>
              <div className="space-y-1">
                <h3 className="text-3xl font-black tracking-tight uppercase">{pack.amount} <span className="text-nexus-cyan text-sm">COINS</span></h3>
                {pack.bonus > 0 && (
                  <p className="text-[10px] text-green-500 font-mono uppercase tracking-widest">+ {pack.bonus} BONUS COINS</p>
                )}
              </div>
              <div className="pt-4">
                <p className="text-xl font-black text-white">Rp {pack.price.toLocaleString()}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Checkout Section */}
      {selectedPack && (
        <motion.section 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-black/40 border border-nexus-cyan/10 rounded-[2.5rem] p-10 space-y-8 nexus-panel"
        >
          <div className="flex justify-between items-center">
            <h3 className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] flex items-center gap-3 text-nexus-blue">
              <CreditCard size={16} /> Secure Checkout
            </h3>
            <div className="flex items-center gap-3 text-green-500 font-mono text-[9px] uppercase tracking-widest">
              <ShieldCheck size={14} /> Encrypted Transaction
            </div>
          </div>
          
          <div className="grid md:grid-cols-2 gap-10">
            <div className="space-y-6">
              <div className="p-6 bg-black/60 rounded-2xl border border-nexus-cyan/5 flex justify-between items-center">
                <div>
                  <p className="text-[9px] text-nexus-cyan/40 font-mono uppercase tracking-widest mb-1">Total Amount</p>
                  <p className="text-2xl font-black uppercase text-white">{selectedPack.amount + selectedPack.bonus} COINS</p>
                </div>
                <div className="text-right">
                  <p className="text-[9px] text-nexus-cyan/40 font-mono uppercase tracking-widest mb-1">Price</p>
                  <p className="text-2xl font-black uppercase text-nexus-cyan">Rp {selectedPack.price.toLocaleString()}</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                {['QRIS', 'GOPAY', 'DANA'].map((method) => (
                  <button key={method} className="py-4 bg-black border border-nexus-cyan/10 rounded-xl font-mono text-[10px] uppercase tracking-widest hover:border-nexus-cyan transition-all">
                    {method}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-col justify-center space-y-6">
              <button 
                onClick={handlePurchase}
                disabled={loading}
                className="nexus-button !h-16 flex items-center justify-center gap-3"
              >
                {loading ? <Loader2 className="animate-spin" size={24} /> : 'Complete Payment'}
              </button>
              <p className="text-[9px] text-nexus-cyan/20 font-mono text-center uppercase tracking-widest leading-relaxed">
                By completing this transaction, you agree to the Nexus terms of service. Coins will be credited instantly after payment confirmation.
              </p>
            </div>
          </div>
        </motion.section>
      )}
    </div>
  );
}
