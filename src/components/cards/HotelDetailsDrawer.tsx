import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, MapPin, Star, Train, Plane, Bed, CheckCircle2, 
  Baby, CigaretteOff, PawPrint, CreditCard, Users, ShieldCheck, ArrowRight
} from 'lucide-react';
import { useLanguage } from '../../lib/LanguageContext';

interface HotelDetailsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  hotel: any;
  onBookNow?: (hotelId: string) => void;
}

export function HotelDetailsDrawer({
  isOpen,
  onClose,
  hotel,
  onBookNow
}: HotelDetailsDrawerProps) {
  const { lang, t } = useLanguage();
  const [selectedTab, setSelectedTab] = useState<'overview' | 'amenities' | 'reviews' | 'policies'>('overview');
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);

  if (!isOpen || !hotel) return null;

  // Tabs for layout
  const tabs = [
    { id: 'overview', zh: '概述', en: 'Overview' },
    { id: 'amenities', zh: '设施', en: 'Amenities' },
    { id: 'reviews', zh: '评价', en: 'Reviews' },
    { id: 'policies', zh: '政策', en: 'Policies' }
  ];

  const photos = hotel.photos || [hotel.cover];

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

        {/* Full-style Panel sheet (2/3 Height) */}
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

          {/* Hotel Summary Row */}
          <div className="px-5 pb-3 flex items-start justify-between shrink-0 border-b border-gray-100 bg-white">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h3 className="text-base sm:text-lg font-black text-gray-950 tracking-tight truncate max-w-[85%]">
                  {hotel.name}
                </h3>
                {hotel.brand && (
                  <span className="text-[9px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded leading-none shrink-0 border border-blue-100/50">
                    {hotel.brand}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 mt-1">
                <span className="flex items-center text-orange-400">
                  {Array.from({ length: hotel.starRating || 5 }).map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </span>
                <span className="text-[11px] font-bold text-gray-400">
                  {lang === 'zh' ? '酒店详情页面' : 'Complete Property View'}
                </span>
              </div>
            </div>
            
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Sub Tab selection bar */}
          <div className="p-3 bg-white shrink-0 border-b border-gray-100 flex gap-1 overflow-x-auto scrollbar-hide">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setSelectedTab(tab.id as any)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                  selectedTab === tab.id
                    ? 'bg-blue-600 text-white shadow-sm shadow-blue-100'
                    : 'bg-gray-50 text-gray-500 hover:bg-gray-100'
                }`}
              >
                {lang === 'zh' ? tab.zh : tab.en}
              </button>
            ))}
          </div>

          {/* Scrollable content area */}
          <div className="flex-1 overflow-y-auto scrollbar-hide px-4 py-4 pb-12">
            
            {/* OVERVIEW TAB */}
            {selectedTab === 'overview' && (
              <div className="space-y-4 animate-in fade-in duration-200">
                {/* Visual Cover Photo Slideshow Grid */}
                <div className="grid grid-cols-4 gap-2 h-44 rounded-2xl overflow-hidden shadow-sm border border-gray-100">
                  <div className="col-span-3 h-full relative group">
                    <img 
                      src={photos[activePhotoIdx]} 
                      alt="" 
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute bottom-2 left-2 bg-black/60 text-[9px] font-bold text-white px-2 py-0.5 rounded-full backdrop-blur-sm">
                      {lang === 'zh' ? '主图' : 'Main View'}
                    </div>
                  </div>
                  
                  <div className="col-span-1 flex flex-col gap-2 h-full">
                    {photos.slice(0, 3).map((photo: string, idx: number) => (
                      <button 
                        key={idx}
                        onClick={() => setActivePhotoIdx(idx)}
                        className={`flex-1 overflow-hidden rounded-lg border-2 ${
                          activePhotoIdx === idx ? 'border-blue-500 scale-102' : 'border-transparent'
                        } transition-all relative`}
                      >
                        <img src={photo} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Info summary block */}
                <div className="bg-white rounded-2xl border border-gray-100 p-4 space-y-3">
                  <div className="flex items-start gap-1.5">
                    <MapPin className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                    <div className="text-xs text-gray-700 font-medium">
                      <p className="font-extrabold text-gray-950">{lang === 'zh' ? '酒店地址' : 'Address'}</p>
                      <p className="mt-0.5">{hotel.address}</p>
                    </div>
                  </div>

                  <hr className="border-gray-50" />

                  <div className="text-xs text-gray-600 leading-relaxed font-normal">
                    <p className="font-extrabold text-gray-950 mb-1">{lang === 'zh' ? '关于这家饭店' : 'Description'}</p>
                    {hotel.description}
                  </div>
                </div>

                {/* Transport Guide tips */}
                {hotel.transportTips && hotel.transportTips.length > 0 && (
                  <div className="bg-white rounded-2xl border border-gray-100 p-4">
                    <p className="text-xs font-extrabold text-gray-950 mb-2.5">{lang === 'zh' ? '便捷出行与交通' : 'Transit Options'}</p>
                    <div className="space-y-2">
                      {hotel.transportTips.map((tip: any, i: number) => (
                        <div key={i} className="flex items-center gap-3 text-xs text-gray-600 bg-gray-50 p-2.5 rounded-xl border border-gray-100/50">
                          {tip.type === 'train' ? (
                            <Train className="w-4 h-4 text-blue-500 shrink-0" />
                          ) : (
                            <Plane className="w-4 h-4 text-teal-500 shrink-0" />
                          )}
                          <span className="font-medium text-gray-700">{tip.text}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* AMENITIES TAB */}
            {selectedTab === 'amenities' && (
              <div className="space-y-4 animate-in fade-in duration-200">
                {/* Hotel amenities */}
                <div className="bg-white rounded-2xl border border-gray-100 p-4">
                  <p className="text-xs font-black text-gray-900 border-b border-gray-100 pb-2 mb-3">
                    🏢 {lang === 'zh' ? '酒店级基础设备' : 'Hotel Level Amenities'}
                  </p>
                  <div className="grid grid-cols-2 gap-2.5">
                    {hotel.amenities?.hotelLevel?.map((am: string, i: number) => (
                      <div key={i} className="flex items-center gap-2 text-xs text-gray-700 bg-gray-50 p-2 rounded-xl">
                        <CheckCircle2 className="w-4 h-4 text-blue-500 shrink-0" />
                        <span className="font-semibold text-gray-800">{am}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Room Level amenities */}
                <div className="bg-white rounded-2xl border border-gray-100 p-4">
                  <p className="text-xs font-black text-gray-900 border-b border-gray-100 pb-2 mb-3">
                    🛏️ {lang === 'zh' ? '客房贴心私享设施' : 'In-Room Private Offerings'}
                  </p>
                  <div className="grid grid-cols-2 gap-2.5">
                    {hotel.amenities?.roomLevel?.map((am: string, i: number) => (
                      <div key={i} className="flex items-center gap-2 text-xs text-gray-700 bg-gray-50 p-2 rounded-xl">
                        <Bed className="w-4 h-4 text-green-500 shrink-0" />
                        <span className="font-semibold text-gray-800">{am}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* REVIEWS TAB */}
            {selectedTab === 'reviews' && (
              <div className="space-y-4 animate-in fade-in duration-200">
                <div className="bg-white rounded-2xl border border-gray-100 p-4">
                  <div className="flex items-center gap-3.5 pb-4 border-b border-gray-100">
                    <span className="text-4xl font-extrabold text-blue-600 tracking-tight leading-none">
                      {hotel.reviewScore}
                    </span>
                    <div>
                      <p className="text-sm font-black text-gray-950 leading-none">{hotel.reviewText}</p>
                      <p className="text-[10px] text-gray-400 mt-1 font-medium">
                        {lang === 'zh' ? `基于真实旅居记录共享评测 · ${hotel.reviewCount}位房客说好` : `Based on validated room stays · ${hotel.reviewCount} traveler reports`}
                      </p>
                    </div>
                  </div>

                  {/* Rating breakdown details */}
                  <div className="pt-4 space-y-2.5">
                    {hotel.dimensionScores?.map((dim: any, i: number) => (
                      <div key={i} className="flex items-center gap-2">
                        <span className="w-12 text-gray-500 text-right text-[11px] font-bold">{dim.name}</span>
                        <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-blue-500 rounded-full" 
                            style={{ width: `${(dim.score / 10) * 100}%` }} 
                          />
                        </div>
                        <span className="w-6 text-gray-900 font-extrabold text-right text-[11px]">{dim.score}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Highlights and Concerns */}
                <div className="grid grid-cols-2 gap-3">
                  {/* Good highlights */}
                  <div className="bg-green-50/20 border border-green-100 p-3 rounded-2xl">
                    <p className="text-[11px] font-extrabold text-green-700 mb-2">🎈 {lang === 'zh' ? '住客好评标签' : 'Pros Highlight'}</p>
                    <div className="flex flex-wrap gap-1">
                      {hotel.highlights?.map((h: string, idx: number) => (
                        <span key={idx} className="px-2 py-0.5 bg-green-50 text-green-700 border border-green-100/50 text-[9.5px] font-bold rounded-lg leading-none">
                          {h}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Cons / concerns */}
                  <div className="bg-amber-50/20 border border-amber-100 p-3 rounded-2xl">
                    <p className="text-[11px] font-extrabold text-amber-700 mb-2">⚠️ {lang === 'zh' ? '待优化建议' : 'Cons Highlight'}</p>
                    <div className="flex flex-wrap gap-1">
                      {hotel.concerns?.map((c: string, idx: number) => (
                        <span key={idx} className="px-2 py-0.5 bg-amber-50 text-amber-700 border border-amber-100/50 text-[9.5px] font-bold rounded-lg leading-none">
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* POLICIES TAB */}
            {selectedTab === 'policies' && (
              <div className="space-y-4 animate-in fade-in duration-200">
                <div className="bg-white rounded-2xl border border-gray-100 p-4 space-y-4">
                  <div>
                    <p className="text-xs font-black text-gray-950 mb-2.5">🕐 {lang === 'zh' ? '入住与离店时段' : 'Check-in & Check-out'}</p>
                    <div className="flex items-center gap-3 bg-gray-50 p-2.5 rounded-xl text-xs font-semibold text-gray-700">
                      <p>{lang === 'zh' ? '最早入住：14:00' : 'Earliest Check-in: 14:00'}</p>
                      <span className="text-gray-300">|</span>
                      <p>{lang === 'zh' ? '最晚退房：12:00' : 'Latest Check-out: 12:00'}</p>
                    </div>
                  </div>

                  <hr className="border-gray-50" />

                  {/* Rule details policies */}
                  <div className="space-y-2.5">
                    {[
                      { icon: <Baby className="w-4 h-4 text-gray-500 shrink-0" />, text: t('kidFriendly') },
                      { icon: <CigaretteOff className="w-4 h-4 text-red-400 shrink-0" />, text: t('nonSmoking') },
                      { icon: <PawPrint className="w-4 h-4 text-orange-400 shrink-0" />, text: t('noPets') },
                      { icon: <CreditCard className="w-4 h-4 text-gray-500 shrink-0" />, text: t('creditCardRequired') }
                    ].map((row, idx) => (
                      <div key={idx} className="flex items-start gap-2 text-xs text-gray-700 font-medium leading-relaxed">
                        {row.icon}
                        <span>{row.text}</span>
                      </div>
                    ))}
                  </div>

                  <hr className="border-gray-50" />

                  {/* Target suitability */}
                  <div>
                    <p className="text-xs font-black text-gray-950 mb-2">{t('detailsTargetGuests')}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {hotel.suitableFor?.map((s: string, i: number) => (
                        <span key={i} className="flex items-center gap-1 px-2.5 py-1 bg-gray-50 border border-gray-150 text-gray-600 text-xs font-bold rounded-full">
                          <Users className="w-3.5 h-3.5 text-blue-500" /> {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Sticky Book Now Bottom Bar */}
          <div className="p-4 bg-white border-t border-gray-100 shrink-0 flex items-center justify-between shadow-[0_-4px_16px_rgba(0,0,0,0.02)]">
            <div className="flex flex-col">
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">{lang === 'zh' ? '起售价' : 'STARTING RATE'}</span>
              <div className="flex items-baseline gap-0.5 leading-none mt-0.5">
                <span className="text-[11px] font-bold text-gray-900">¥</span>
                <span className="text-xl font-black text-gray-900 tracking-tight">{hotel.price}</span>
                <span className="text-xs text-gray-500 font-normal ml-0.5">{lang === 'zh' ? '起/夜' : ' up/night'}</span>
              </div>
            </div>

            <button
              onClick={() => {
                onBookNow && onBookNow(hotel.id);
                onClose();
              }}
              className="px-6 py-2.5 rounded-xl bg-blue-600 text-white font-extrabold text-sm hover:bg-blue-700 shadow-sm shadow-blue-100 transition-all flex items-center gap-1.5 active:scale-95 leading-none"
            >
              <span>{lang === 'zh' ? '查看房型并预订' : 'Select Room Plan'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
