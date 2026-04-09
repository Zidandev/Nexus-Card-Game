import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Package, Sparkles, Coins, Loader2, Zap, Star } from 'lucide-react';
import { playSound } from '@/src/lib/sounds';
import { supabase } from '@/src/lib/supabase';
import { toast } from 'sonner';

export default function PacksPage({ profile }: { profile: any }) {
  const [packTypes, setPackTypes] = useState<any[]>([]);
  const [isOpening, setIsOpening] = useState(false);
  const [revealedCard, setRevealedCard] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPacks = async () => {
      const { data } = await supabase.from('pack_types').select('*').eq('is_active', true);
      if (data) setPackTypes(data);
      setLoading(false);
    };
    fetchPacks();
  }, []);

  const handleOpenPack = async (pack: any) => {
    if (!profile) return;
    if (profile.nexus_coins < pack.price) {
      toast.error("Insufficient Nexus Coins!");
      return;
    }

    playSound('click');
    setIsOpening(true);

    // 1. Fetch all cards to pick from
    const { data: allCards } = await supabase.from('cards').select('*');
    if (!allCards || allCards.length === 0) {
      toast.error("No cards found in database!");
      setIsOpening(false);
      return;
    }

    // 2. Gacha Logic based on pack odds
    const rand = Math.random();
    let cumulative = 0;
    let selectedRarity = 'Common';
    
    for (const [rarity, prob] of Object.entries(pack.odds)) {
      cumulative += prob as number;
      if (rand <= cumulative) {
        selectedRarity = rarity;
        break;
      }
    }

    const possibleCards = allCards.filter(c => c.rarity.toLowerCase() === selectedRarity.toLowerCase());
    const selectedCard = possibleCards[Math.floor(Math.random() * possibleCards.length)] || allCards[0];

    // 3. Deduct Coins & Add Card
    const { error: deductError } = await supabase
      .from('profiles')
      .update({ nexus_coins: profile.nexus_coins - pack.price })
      .eq('id', profile.id);

    if (deductError) {
      toast.error("Transaction failed: " + deductError.message);
      setIsOpening(false);
      return;
    }

    const { error: addError } = await supabase
      .from('user_cards')
      .insert([{ user_id: profile.id, card_id: selectedCard.id }]);

    if (addError) {
      toast.error("Failed to add card to collection: " + addError.message);
      setIsOpening(false);
      return;
    }

    // Log activity
    await supabase.from('activity_logs').insert([{
      user_id: profile.id,
      action: 'OPENED_PACK',
      details: { pack: pack.name, card: selectedCard.name, rarity: selectedCard.rarity }
    }]);

    // Simulate delay for dramatic effect
    setTimeout(() => {
      setRevealedCard(selectedCard);
      playSound('success');
    }, 2000);
  };

  if (loading) return (
    <div className="h-full flex items-center justify-center">
      <Loader2 className="animate-spin text-nexus-cyan" size={40} />
    </div>
  );

  return (
    <div className="space-y-10">
      <div className="flex items-center gap-4">
        <Package className="text-nexus-blue" size={32} />
        <div>
          <h2 className="text-3xl font-black tracking-tight uppercase">Card Packs</h2>
          <p className="text-nexus-cyan/40 font-mono text-[10px] uppercase tracking-[0.3em]">Gacha New Power</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
        {packTypes.map((pack) => (
          <motion.div
            key={pack.id}
            whileHover={{ y: -15, scale: 1.02 }}
            className="relative p-10 rounded-[2.5rem] bg-black/40 border border-nexus-cyan/10 shadow-2xl overflow-hidden group nexus-panel"
          >
            <div className="relative z-10 space-y-8 text-center">
              <div className="w-28 h-36 bg-black/40 backdrop-blur-md rounded-2xl mx-auto border border-nexus-cyan/20 flex items-center justify-center group-hover:rotate-12 transition-transform duration-500">
                <Package size={56} className="text-nexus-blue opacity-80" />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-black tracking-tight uppercase">{pack.name}</h3>
                <p className="text-[9px] text-nexus-cyan/40 font-mono uppercase tracking-[0.2em]">{pack.description}</p>
              </div>
              <button
                onClick={() => handleOpenPack(pack)}
                disabled={isOpening}
                className="nexus-button !h-14 flex items-center justify-center gap-3"
              >
                {isOpening ? <Loader2 className="animate-spin" /> : <><Coins size={20} /> {pack.price}</>}
              </button>
            </div>
            
            {/* Odds display */}
            <div className="grid grid-cols-4 gap-2 pt-6 border-t border-nexus-cyan/5 relative z-10">
              {Object.entries(pack.odds).map(([rarity, prob]: [string, any]) => (
                <div key={rarity} className="text-center">
                  <p className="text-[7px] font-mono text-nexus-cyan/30 uppercase">{rarity}</p>
                  <p className="text-[9px] font-mono font-bold text-nexus-cyan">{(prob * 100).toFixed(0)}%</p>
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Gacha Animation Overlay */}
      <AnimatePresence>
        {isOpening && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-3xl flex items-center justify-center p-8"
          >
            {!revealedCard ? (
              <div className="text-center space-y-6">
                <motion.div
                  animate={{ rotate: 360, scale: [1, 1.2, 1] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                >
                  <Sparkles size={80} className="text-nexus-cyan" />
                </motion.div>
                <p className="text-2xl font-black tracking-tight uppercase animate-pulse text-nexus-cyan">Opening Pack...</p>
              </div>
            ) : (
              <motion.div
                initial={{ scale: 0.5, rotateY: 180, opacity: 0 }}
                animate={{ scale: 1, rotateY: 0, opacity: 1 }}
                className="max-w-sm w-full bg-black border-2 border-nexus-cyan/20 rounded-[3rem] overflow-hidden shadow-[0_0_100px_rgba(0,242,255,0.2)] nexus-panel"
              >
                <div className="aspect-[2/3] relative overflow-hidden">
                  <img src={revealedCard.image_url || `https://picsum.photos/seed/${revealedCard.name}/400/600`} alt="card" className="w-full h-full object-cover" />
                  <div className="absolute top-6 right-6 px-4 py-1.5 bg-black/80 rounded-full border border-nexus-cyan/30 text-[10px] font-bold uppercase tracking-widest text-nexus-cyan">
                    {revealedCard.rarity}
                  </div>
                </div>
                <div className="p-10 text-center space-y-6">
                  <h3 className="text-3xl font-black tracking-tight uppercase">{revealedCard.name}</h3>
                  <div className="flex justify-center gap-8">
                    <div className="flex items-center gap-2 text-nexus-cyan">
                      <Zap size={18} />
                      <span className="text-xl font-mono font-bold">{revealedCard.power}</span>
                    </div>
                    <div className="flex items-center gap-2 text-nexus-purple">
                      <Star size={18} />
                      <span className="text-sm font-mono uppercase tracking-widest">{revealedCard.type}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setIsOpening(false);
                      setRevealedCard(null);
                      playSound('click');
                    }}
                    className="nexus-button !h-16"
                  >
                    Confirm
                  </button>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
