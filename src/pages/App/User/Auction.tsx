import React, { useEffect, useState } from 'react';
import { supabase } from '@/src/lib/supabase';
import { motion } from 'motion/react';
import { Gavel, Clock, TrendingUp, Coins } from 'lucide-react';
import { playSound } from '@/src/lib/sounds';
import { toast } from 'sonner';

export default function AuctionPage() {
  const [auctions, setAuctions] = useState<any[]>([]);

  useEffect(() => {
    const fetchAuctions = async () => {
      const { data } = await supabase
        .from('auctions')
        .select(`
          *,
          user_cards (
            cards (*)
          ),
          profiles:seller_id (username)
        `)
        .eq('is_completed', false);
      if (data) setAuctions(data);
    };

    fetchAuctions();

    const subscription = supabase
      .channel('auctions')
      .on('postgres_changes' as any, { event: '*', schema: 'public', table: 'auctions' }, fetchAuctions)
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const handleBid = async (auctionId: string, currentPrice: number) => {
    playSound('click');
    const bidAmount = currentPrice + 100;
    
    const { error } = await supabase
      .from('auctions')
      .update({ current_price: bidAmount })
      .eq('id', auctionId);

    if (error) toast.error(error.message);
    else toast.success('Bid placed successfully!');
  };

  return (
    <div className="space-y-10">
      <div className="flex items-center gap-4">
        <Gavel className="text-orange-500" size={32} />
        <div>
          <h2 className="text-3xl font-black tracking-tight uppercase">Auction House</h2>
          <p className="text-nexus-cyan/40 font-mono text-[10px] uppercase tracking-[0.3em]">Live Player Trading</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {auctions.map((auction) => (
          <motion.div 
            key={auction.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-black/40 border border-nexus-cyan/10 rounded-[2.5rem] p-8 space-y-6 group hover:border-orange-500/50 transition-all nexus-panel"
          >
            <div className="aspect-square bg-black rounded-2xl overflow-hidden relative">
              <img 
                src={auction.user_cards?.cards?.image_url || "https://picsum.photos/seed/card/400/400"} 
                alt="card" 
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
              />
              <div className="absolute top-4 right-4 px-3 py-1 bg-black/80 backdrop-blur-md rounded-lg border border-nexus-cyan/20 text-[9px] font-mono font-bold uppercase tracking-widest text-nexus-cyan">
                {auction.user_cards?.cards?.rarity}
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-2xl font-black tracking-tight uppercase">{auction.user_cards?.cards?.name}</h3>
              <p className="text-[9px] text-nexus-cyan/40 font-mono uppercase tracking-widest">Seller: {auction.profiles?.username}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-black/60 p-4 rounded-2xl border border-nexus-cyan/5">
                <p className="text-[8px] text-nexus-cyan/40 font-mono uppercase mb-1 flex items-center gap-2 tracking-widest">
                  <Coins size={12} /> Current Bid
                </p>
                <p className="text-xl font-black text-orange-500">{auction.current_price}</p>
              </div>
              <div className="bg-black/60 p-4 rounded-2xl border border-nexus-cyan/5">
                <p className="text-[8px] text-nexus-cyan/40 font-mono uppercase mb-1 flex items-center gap-2 tracking-widest">
                  <Clock size={12} /> Time Left
                </p>
                <p className="text-xl font-black text-nexus-blue">08:42</p>
              </div>
            </div>

            <button 
              onClick={() => handleBid(auction.id, auction.current_price)}
              className="nexus-button !h-14 !border-orange-500 !text-orange-500 hover:!bg-orange-500 hover:!text-white flex items-center justify-center gap-3"
            >
              <TrendingUp size={20} /> Place Bid (+100)
            </button>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
