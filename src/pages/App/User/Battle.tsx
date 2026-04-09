import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sword, Shield, Zap, Trophy, Users, Globe, Loader2, Heart, MessageSquare, X } from 'lucide-react';
import { playSound } from '@/src/lib/sounds';
import { supabase } from '@/src/lib/supabase';
import { toast } from 'sonner';

interface Card {
  id: string;
  name: string;
  power: number;
  rarity: string;
  type: string;
  image_url: string;
}

interface BattleState {
  id: string;
  player1_id: string;
  player2_id: string;
  player1_hp: number;
  player2_hp: number;
  current_turn: string;
  status: string;
  player1_deck: Card[];
  player2_deck: Card[];
  logs: string[];
  winner_id?: string;
}

export default function BattlePage({ profile }: { profile: any }) {
  const [isSearching, setIsSearching] = useState(false);
  const [battle, setBattle] = useState<BattleState | null>(null);
  const [myDeck, setMyDeck] = useState<Card[]>([]);

  useEffect(() => {
    fetchMyDeck();
  }, []);

  const fetchMyDeck = async () => {
    const { data: deckData } = await supabase
      .from('decks')
      .select('card_ids')
      .eq('user_id', profile.id)
      .eq('is_active', true)
      .single();
    
    if (deckData?.card_ids && deckData.card_ids.length > 0) {
      const { data: cards } = await supabase
        .from('cards')
        .select('*')
        .in('id', deckData.card_ids);
      if (cards) setMyDeck(cards);
    }
  };

  const handleFindMatch = async () => {
    if (myDeck.length === 0) {
      toast.error("Set your Lineup Deck first in Collection!");
      return;
    }

    playSound('click');
    setIsSearching(true);

    // 1. Look for an open battle
    const { data: openBattles } = await supabase
      .from('battles')
      .select('*')
      .eq('status', 'searching')
      .neq('player1_id', profile.id)
      .limit(1);

    if (openBattles && openBattles.length > 0) {
      // Join existing battle
      const targetBattle = openBattles[0];
      const { data: joinedBattle, error } = await supabase
        .from('battles')
        .update({
          player2_id: profile.id,
          player2_deck: myDeck,
          status: 'active',
          current_turn: targetBattle.player1_id // Player 1 starts
        })
        .eq('id', targetBattle.id)
        .select()
        .single();

      if (joinedBattle) {
        setBattle(joinedBattle);
        setIsSearching(false);
        playSound('transition');
      }
    } else {
      // Create new battle
      const { data: newBattle } = await supabase
        .from('battles')
        .insert([{
          player1_id: profile.id,
          player1_deck: myDeck,
          status: 'searching'
        }])
        .select()
        .single();

      if (newBattle) {
        // Subscribe to this battle
        const channel = supabase
          .channel(`battle:${newBattle.id}`)
          .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'battles', filter: `id=eq.${newBattle.id}` }, (payload) => {
            setBattle(payload.new as BattleState);
            if (payload.new.status === 'active') {
              setIsSearching(false);
              playSound('transition');
            }
          })
          .subscribe();
      }
    }
  };

  const handleAttack = async (card: Card) => {
    if (!battle || battle.current_turn !== profile.id) return;

    playSound('transition');
    const isPlayer1 = battle.player1_id === profile.id;
    const opponentHp = isPlayer1 ? battle.player2_hp : battle.player1_hp;
    const newOpponentHp = Math.max(0, opponentHp - card.power / 10);
    
    const nextTurn = isPlayer1 ? battle.player2_id : battle.player1_id;
    const logEntry = `${profile.username} used ${card.name} for ${Math.floor(card.power / 10)} damage!`;

    const updateData: any = {
      current_turn: nextTurn,
      logs: [...battle.logs, logEntry]
    };

    if (isPlayer1) updateData.player2_hp = newOpponentHp;
    else updateData.player1_hp = newOpponentHp;

    if (newOpponentHp <= 0) {
      updateData.status = 'finished';
      updateData.winner_id = profile.id;
      toast.success("VICTORY!");
      playSound('success');
    }

    await supabase
      .from('battles')
      .update(updateData)
      .eq('id', battle.id);
  };

  if (battle && battle.status !== 'searching') {
    const isPlayer1 = battle.player1_id === profile.id;
    const myHp = isPlayer1 ? battle.player1_hp : battle.player2_hp;
    const opponentHp = isPlayer1 ? battle.player2_hp : battle.player1_hp;
    const myTurn = battle.current_turn === profile.id;

    return (
      <div className="h-full flex flex-col space-y-6">
        {/* Battle Header */}
        <div className="flex justify-between items-center px-10 py-6 bg-black/40 border border-nexus-cyan/10 rounded-[2rem] nexus-panel">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl border border-nexus-blue/30 overflow-hidden">
              <img src={`https://api.dicebear.com/7.x/pixel-art/svg?seed=${isPlayer1 ? 'p1' : 'p2'}`} alt="me" />
            </div>
            <div>
              <p className="text-[10px] font-mono text-nexus-cyan/40 uppercase">You</p>
              <div className="flex items-center gap-3">
                <div className="h-2 w-32 bg-black rounded-full overflow-hidden border border-nexus-cyan/10">
                  <motion.div animate={{ width: `${myHp}%` }} className="h-full bg-green-500" />
                </div>
                <span className="text-xs font-mono font-bold">{Math.floor(myHp)}%</span>
              </div>
            </div>
          </div>

          <div className="text-center">
            <div className={`px-6 py-2 rounded-full border font-mono text-[10px] uppercase tracking-widest ${myTurn ? 'bg-nexus-cyan/20 border-nexus-cyan text-nexus-cyan animate-pulse' : 'bg-red-500/10 border-red-500/30 text-red-500'}`}>
              {myTurn ? "Your Turn" : "Opponent Turn"}
            </div>
          </div>

          <div className="flex items-center gap-4 text-right">
            <div>
              <p className="text-[10px] font-mono text-nexus-cyan/40 uppercase">Opponent</p>
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono font-bold">{Math.floor(opponentHp)}%</span>
                <div className="h-2 w-32 bg-black rounded-full overflow-hidden border border-nexus-cyan/10">
                  <motion.div animate={{ width: `${opponentHp}%` }} className="h-full bg-red-500" />
                </div>
              </div>
            </div>
            <div className="w-12 h-12 rounded-xl border border-red-500/30 overflow-hidden">
              <img src={`https://api.dicebear.com/7.x/pixel-art/svg?seed=${isPlayer1 ? 'p2' : 'p1'}`} alt="opp" />
            </div>
          </div>
        </div>

        {/* Battle Arena */}
        <div className="flex-1 grid grid-cols-12 gap-6">
          {/* Logs */}
          <div className="col-span-3 bg-black/40 border border-nexus-cyan/10 rounded-[2rem] p-6 nexus-panel overflow-y-auto max-h-[500px] custom-scrollbar">
            <h4 className="text-[9px] font-mono text-nexus-cyan/40 uppercase tracking-widest mb-4 flex items-center gap-2">
              <MessageSquare size={12} /> Combat Log
            </h4>
            <div className="space-y-2">
              {battle.logs.map((log, i) => (
                <p key={i} className="text-[10px] font-mono text-white/60 leading-tight uppercase tracking-wider">{log}</p>
              ))}
            </div>
          </div>

          {/* Field */}
          <div className="col-span-9 space-y-6">
            <div className="grid grid-cols-5 gap-4">
              {myDeck.map((card) => (
                <motion.button
                  key={card.id}
                  whileHover={myTurn ? { y: -10, scale: 1.05 } : {}}
                  whileTap={myTurn ? { scale: 0.95 } : {}}
                  onClick={() => handleAttack(card)}
                  disabled={!myTurn}
                  className={`relative aspect-[3/4] rounded-2xl overflow-hidden border-2 transition-all ${myTurn ? 'border-nexus-cyan/40 hover:border-nexus-cyan shadow-[0_0_20px_rgba(0,242,255,0.1)]' : 'border-white/5 grayscale opacity-50 cursor-not-allowed'}`}
                >
                  <img src={card.image_url} alt={card.name} className="w-full h-full object-cover" />
                  <div className="absolute inset-x-0 bottom-0 bg-black/80 p-2 text-center">
                    <p className="text-[8px] font-black uppercase truncate">{card.name}</p>
                    <p className="text-[10px] font-mono text-nexus-cyan font-bold">{card.power}</p>
                  </div>
                </motion.button>
              ))}
            </div>
            
            {battle.status === 'finished' && (
              <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md">
                <div className="text-center space-y-6">
                  <h2 className="text-6xl font-black uppercase tracking-tighter text-nexus-cyan">
                    {battle.winner_id === profile.id ? "Victory" : "Defeat"}
                  </h2>
                  <button 
                    onClick={() => setBattle(null)}
                    className="nexus-button !w-auto px-10"
                  >
                    Return to Lobby
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col space-y-10">
      <div className="flex items-center gap-4">
        <Sword className="text-red-500" size={32} />
        <div>
          <h2 className="text-3xl font-black tracking-tight uppercase">Battle Arena</h2>
          <p className="text-nexus-cyan/40 font-mono text-[10px] uppercase tracking-[0.3em]">Prove Your Dominance</p>
        </div>
      </div>

      <div className="flex-1 grid lg:grid-cols-2 gap-8">
        <div className="bg-black/40 border border-nexus-cyan/10 rounded-[2.5rem] p-12 flex flex-col items-center justify-center text-center space-y-8 relative overflow-hidden group nexus-panel">
          <div className="relative z-10 space-y-6">
            <div className="w-24 h-24 bg-red-600/10 rounded-3xl flex items-center justify-center mx-auto border border-red-600/30 group-hover:scale-110 transition-transform">
              <Globe size={48} className="text-red-500" />
            </div>
            <div className="space-y-2">
              <h3 className="text-3xl font-black tracking-tight uppercase">Random Match</h3>
              <p className="text-nexus-cyan/40 font-mono text-[10px] uppercase tracking-widest">Battle against a random opponent</p>
            </div>
            <button 
              onClick={handleFindMatch}
              disabled={isSearching}
              className="nexus-button max-w-[280px] mx-auto !text-red-500 !border-red-500 hover:!bg-red-500 hover:!text-white"
            >
              {isSearching ? (
                <div className="flex items-center gap-3">
                  <Loader2 className="animate-spin" /> Finding Opponent...
                </div>
              ) : "Find Match"}
            </button>
          </div>
        </div>

        <div className="bg-black/40 border border-nexus-cyan/10 rounded-[2.5rem] p-12 flex flex-col items-center justify-center text-center space-y-8 relative overflow-hidden group nexus-panel">
          <div className="relative z-10 space-y-6">
            <div className="w-24 h-24 bg-nexus-blue/10 rounded-3xl flex items-center justify-center mx-auto border border-nexus-blue/30 group-hover:scale-110 transition-transform">
              <Users size={48} className="text-nexus-blue" />
            </div>
            <div className="space-y-2">
              <h3 className="text-3xl font-black tracking-tight uppercase">Private Room</h3>
              <p className="text-nexus-cyan/40 font-mono text-[10px] uppercase tracking-widest">Challenge a friend with a code</p>
            </div>
            <div className="flex gap-3">
              <input 
                type="text" 
                placeholder="ROOM_CODE" 
                className="nexus-input text-center font-mono text-xl font-bold uppercase w-48"
              />
              <button className="nexus-button !w-auto px-8">
                Join
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-black/40 border border-nexus-cyan/10 rounded-[2rem] p-8 flex flex-col md:flex-row items-center justify-between gap-8 nexus-panel">
        <div className="flex items-center gap-6">
          <div className="w-16 h-16 bg-black border border-nexus-cyan/20 rounded-2xl flex items-center justify-center">
            <Trophy size={32} className="text-yellow-500" />
          </div>
          <div>
            <p className="text-[9px] text-nexus-cyan/40 font-mono uppercase tracking-widest">Current Rank</p>
            <p className="text-xl font-black tracking-tight uppercase text-nexus-blue">Wood 1</p>
          </div>
        </div>
        
        <div className="flex-1 max-w-md w-full space-y-3">
          <div className="flex justify-between text-[9px] font-mono uppercase tracking-widest">
            <span className="text-nexus-cyan/60">Progress</span>
            <span className="text-nexus-cyan">35 / 50 XP</span>
          </div>
          <div className="h-2 w-full bg-black rounded-full overflow-hidden border border-nexus-cyan/10">
            <div className="h-full bg-nexus-cyan w-[70%] shadow-[0_0_10px_#00f2ff]" />
          </div>
        </div>

        <div className="flex gap-10">
          <div className="text-center">
            <p className="text-[9px] text-nexus-cyan/40 font-mono uppercase tracking-widest">Wins</p>
            <p className="text-2xl font-black text-white">12</p>
          </div>
          <div className="text-center">
            <p className="text-[9px] text-nexus-cyan/40 font-mono uppercase tracking-widest">Losses</p>
            <p className="text-2xl font-black text-white">4</p>
          </div>
        </div>
      </div>
    </div>
  );
}
