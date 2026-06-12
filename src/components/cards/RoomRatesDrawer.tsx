import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Calendar, Flame, Stars, CheckCircle2, ShieldCheck, Tag } from 'lucide-react';
import { useLanguage } from '../../lib/LanguageContext';

interface RoomRatesDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  hotelData: any;
  onSelectPlan: (planId: string, roomName: string, hotelName: string, dateStr: string) => void;
}

export function RoomRatesDrawer({
  isOpen,
  onClose,
  hotelData,
  onSelectPlan
}: RoomRatesDrawerProps) {
  const { lang } = useLanguage();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  
  // States of filter
  const [filterType, setFilterType] = useState<'all' | 'breakfast' | 'cancellable'>('all');

  if (!isOpen || !hotelData) return null;

  const hotelName = hotelData.hotelName || (lang === 'zh' ? '上海新世界丽笙大酒店' : 'Radisson Blu Hotel');
  const brand = hotelData.brand || (lang === 'zh' ? '舒适' : 'Comfort');
  const reviewScore = hotelData.reviewScore || 9.2;
  const reviewText = hotelData.reviewText || (lang === 'zh' ? '优秀' : 'Excellent');
  const actualPlans = hotelData.plans || [];

  // Room Image Map matching RoomRateCards.tsx
  const getRoomImage = (roomName: string) => {
    const name = (roomName || '').toLowerCase();
    if (name.includes('双床') || name.includes('twin') || name.includes('double')) {
      return 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=300&q=80';
    }
    if (name.includes('套房') || name.includes('suite') || name.includes('executive')) {
      return 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=300&q=80';
    }
    return 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=300&q=80';
  };

  const getFilteredPlans = () => {
    return actualPlans.filter((plan: any) => {
      const hasBreakfast = (plan.ratePlanName || '').includes('早') && !(plan.ratePlanName || '').includes('不含早') && !(plan.ratePlanName || '').includes('无早') || (plan.benefits || []).some((b: string) => b.includes('早') || b.toLowerCase().includes('breakfast'));
      const isCancellable = plan.cancelable || !(plan.ratePlanName || '').includes('不可取消') && !(plan.ratePlanName || '').includes('non-refundable');

      if (filterType === 'breakfast') return hasBreakfast;
      if (filterType === 'cancellable') return isCancellable;
      return true;
    });
  };

  const filteredPlans = getFilteredPlans();

  return (
    <AnimatePresence>
      <div className="absolute inset-0 z-50 flex items-end justify-center overflow-hidden">
        {/* Backdrop overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        />

        {/* Content sheet - 2/3 Height (66vh) to match user requested height and be beautifully contained */}
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 220 }}
          className="relative bg-gray-50 rounded-t-[32px] w-full max-w-lg h-[66vh] flex flex-col shadow-2xl overflow-hidden border-t border-white"
        >
          {/* Header Drag Bar Handle */}
          <div className="w-full flex justify-center pt-3 pb-1 shrink-0 bg-white">
            <div className="w-12 h-1.5 bg-gray-300 rounded-full" />
          </div>

          {/* Header Title Section */}
          <div className="px-5 pb-3 flex items-start justify-between shrink-0 border-b border-gray-100 bg-white">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h3 className="text-base sm:text-lg font-black text-gray-950 tracking-tight truncate max-w-[85%]">
                  {hotelName}
                </h3>
                {brand && (
                  <span className="text-[9px] font-bold text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded leading-none shrink-0">
                    {brand}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-gray-500 font-semibold mt-1 flex items-center gap-1.5">
                <span className="text-blue-600 font-bold bg-blue-50 px-1.5 py-0.5 rounded">{reviewScore}分 · {reviewText}</span>
                <span>{lang === 'zh' ? '· 在售全部房型及其优惠方案' : '· Complete room types and rate plans'}</span>
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Filter Tab Row */}
          <div className="p-3 bg-white shrink-0 border-b border-gray-100 flex gap-1.5 overflow-x-auto scrollbar-hide">
            {[
              { id: 'all', zh: '全部房型', en: 'All Rooms' },
              { id: 'breakfast', zh: '含早餐', en: 'Breakfast Included' },
              { id: 'cancellable', zh: '免费取消', en: 'Free Cancellation' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setFilterType(tab.id as any)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                  filterType === tab.id
                    ? 'bg-blue-600 text-white shadow-sm shadow-blue-100'
                    : 'bg-gray-50 text-gray-500 hover:bg-gray-100'
                }`}
              >
                {lang === 'zh' ? tab.zh : tab.en}
              </button>
            ))}
          </div>

          {/* Room List scroll section */}
          <div className="flex-1 overflow-y-auto scrollbar-hide px-4 py-4 space-y-3.5 pb-10">
            {filteredPlans.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center text-gray-400 bg-white rounded-2xl border border-gray-100 p-8 shadow-sm">
                <span className="text-3xl mb-2">🛏️</span>
                <p className="text-sm font-bold text-gray-500">
                  {lang === 'zh' ? '暂未符合条件的房型方案' : 'No room rates found matching filters'}
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  {lang === 'zh' ? '请尝试切换其他过滤器' : 'Try switching filter tabs'}
                </p>
              </div>
            ) : (
              filteredPlans.map((plan: any, idx: number) => {
                const hasBreakfast = (plan.ratePlanName || '').includes('早') && !(plan.ratePlanName || '').includes('不含早') && !(plan.ratePlanName || '').includes('无早') || (plan.benefits || []).some((b: string) => b.includes('早') || b.toLowerCase().includes('breakfast'));
                const breakfastText = lang === 'zh' 
                  ? (hasBreakfast ? '含早餐' : '无早餐') 
                  : (hasBreakfast ? 'Breakfast' : 'No Breakfast');

                const specsGroup = [
                  breakfastText,
                  plan.bedSummary,
                  lang === 'zh' ? `${plan.maxOccupancy}人入住` : `${plan.maxOccupancy} Guests`,
                  plan.roomSize
                ].filter(Boolean).join(' · ');

                const isCancellable = plan.cancelable || !(plan.ratePlanName || '').includes('不可取消') && !(plan.ratePlanName || '').includes('non-refundable');

                return (
                  <div
                    key={plan.id || idx}
                    className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm relative flex flex-col gap-3 group hover:border-gray-200 transition-all duration-200"
                  >
                    <div className="flex gap-3">
                      {/* Room Image */}
                      <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl flex-shrink-0 overflow-hidden relative bg-gray-50 border border-gray-100">
                        <img
                          src={getRoomImage(plan.roomName)}
                          alt={plan.roomName}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <span className="absolute bottom-1 right-1 bg-black/40 text-[7px] text-white px-1 py-0.5 rounded tracking-wide font-bold scale-90 translate-x-0.5 translate-y-0.5 whitespace-nowrap">
                          DIDA
                        </span>
                      </div>

                      {/* Content side */}
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-start gap-2">
                            <h4 className="text-[14.5px] font-bold text-gray-900 tracking-tight leading-snug truncate">
                              {plan.roomName}
                            </h4>
                            
                            {isCancellable ? (
                              <span className="text-[8.5px] font-black bg-teal-50 text-teal-700 px-1.5 py-0.5 rounded leading-none border border-teal-100 shrink-0 uppercase tracking-wider">
                                {lang === 'zh' ? '可免退' : 'Free Cancel'}
                              </span>
                            ) : (
                              <span className="text-[8.5px] font-bold bg-amber-50 text-amber-700 px-1.5 py-0.5 rounded leading-none border border-amber-100 shrink-0 uppercase tracking-wider">
                                {lang === 'zh' ? '不可退' : 'Non-Ref'}
                              </span>
                            )}
                          </div>
                          
                          <p className="text-[11px] text-gray-500 font-medium truncate mt-0.5">
                            {specsGroup}
                          </p>

                          {/* Cancellation summary */}
                          <div className="flex items-center gap-1 mt-1 text-[10px] font-semibold text-teal-600/95">
                            <ShieldCheck className="w-3.5 h-3.5 text-teal-500 flex-shrink-0" />
                            <span className="truncate">{plan.cancellationSummary || (lang === 'zh' ? '18点前可免费取消' : 'Free cancellation before 18:00')}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Benefit labels and values tag */}
                    {plan.benefits && plan.benefits.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-0.5">
                        {plan.benefits.map((b: string, i: number) => (
                          <span key={i} className="px-1.5 py-0.5 bg-gray-50 text-gray-600 border border-gray-100 text-[9.5px] font-bold rounded">
                            {b}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Footer rates & Booking Button */}
                    <div className="flex items-center justify-between border-t border-dashed border-gray-100 pt-3/2 pt-2 pb-0.5">
                      <div className="flex flex-col">
                        <div className="flex items-baseline gap-1 leading-none">
                          <span className="text-[11px] font-bold text-[#ff5e00]">¥</span>
                          <span className="text-[18px] font-black text-[#ff5e00] tracking-tight">{plan.price.averageNightlyRate}</span>
                          <span className="text-[9.5px] text-gray-400 font-medium ml-0.5">{lang === 'zh' ? '起/夜' : 'up/night'}</span>
                        </div>
                        {plan.price.totalAmount && (
                          <span className="text-[9.5px] text-gray-400 font-medium mt-0.5 scale-90 origin-left">
                            {lang === 'zh' ? `总价 ¥${plan.price.totalAmount} (含税及费)` : `Total ¥${plan.price.totalAmount} incl. tax & fees`}
                          </span>
                        )}
                      </div>

                      <button
                        onClick={() => {
                          onSelectPlan(plan.id, plan.roomName, hotelName, lang === 'zh' ? '5月13日-5月15日 2晚' : 'May 13 - May 15 · 2 Nights');
                          onClose();
                        }}
                        className="px-4.5 py-1.5 rounded-lg bg-blue-600 text-white font-extrabold text-[12px] shadow-sm shadow-blue-100 hover:bg-blue-700 transition-all active:scale-95 leading-none shrink-0"
                      >
                        {lang === 'zh' ? '立即预订' : 'Book Now'}
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
