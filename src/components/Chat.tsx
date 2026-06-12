import React, { useState, useRef, useEffect } from 'react';
import { Send, User as UserIcon, Bot, Wrench } from 'lucide-react';
import { cn } from '../lib/utils';
import { mockSearchCards, mockHotelDetails, mockRoomRates, mockPreviewDetail, mockBookingSuccess, mockOrders } from '../lib/mockData';
import { HorizontalScroller } from './HorizontalScroller';
import { TagsSelector } from './TagsSelector';
import { useLanguage } from '../lib/LanguageContext';
import {
  SearchCard, DetailCardGroup, RoomRateCards, BookingPreviewCards,
  FormCard, PaymentCard, SuccessCards, OrderListCards, AllOrdersDrawer, RoomRatesDrawer, HotelDetailsDrawer
} from './cards';
import { AlipayCashier } from './AlipayCashier';

type MessageType = 'text' | 'tags' | 'hotel-search' | 'hotel-detail' | 'room-rates' | 'booking-preview' | 'guest-form' | 'payment' | 'booking-success' | 'order-list';

interface Message {
  id: string;
  sender: 'ai' | 'user';
  text?: string;
  toolCall?: string;
  type?: MessageType;
  data?: any;
}

const tagTranslations: Record<string, string> = {
  '五星级': '5 Star',
  '四星级': '4 Star',
  '经济型': 'Budget',
  '泳池': 'Pool',
  '含早餐': 'Breakfast Included',
  '可免费取消': 'Free Cancellation',
  '免费停车': 'Free Parking',
  '健身房': 'Gym',
  '浴缸': 'Bathtub',
  '亲子酒店': 'Kid-Friendly',
  '江景房': 'River View',
  '近地铁': 'Near Subway',
  '商务出行': 'Business'
};

function ToolCall({ text }: { text: string }) {
  const { lang } = useLanguage();
  return (
    <div className="flex items-center gap-1.5 text-[11px] text-gray-400 mb-1.5 bg-gray-50/50 w-fit max-w-full px-2 py-0.5 rounded-full border border-gray-100">
      <Wrench className="w-3 h-3 flex-shrink-0" />
      <span className="truncate">{lang === 'zh' ? '已调用' : 'Called'} {text}</span>
    </div>
  );
}

const INITIAL_MESSAGES: Message[] = [
  {
    id: 'msg-0',
    sender: 'user',
    text: '我想订上海外滩附近的酒店'
  },
  {
    id: 'msg-1',
    sender: 'ai',
    toolCall: 'getHotelSearchFacets',
    text: '上海外滩附近有不少好酒店，您关心哪些方面？',
    type: 'tags',
    data: [
      { 
        category: '星级/价格', 
        tags: [
          { label: '五星级', icon: 'Star' }, 
          { label: '四星级', icon: 'Star' }, 
          { label: '经济型', icon: 'Wallet' }
        ] 
      },
      { 
        category: '设施/服务', 
        tags: [
          { label: '泳池', icon: 'Waves' }, 
          { label: '含早餐', icon: 'Coffee' }, 
          { label: '可免费取消', icon: 'RefreshCcw' }, 
          { label: '免费停车', icon: 'Car' }, 
          { label: '健身房', icon: 'Dumbbell' }, 
          { label: '浴缸', icon: 'Bath' }
        ] 
      },
      { 
        category: '特色/人群', 
        tags: [
          { label: '亲子酒店', icon: 'Baby' }, 
          { label: '江景房', icon: 'Building' }, 
          { label: '近地铁', icon: 'Train' }, 
          { label: '商务出行', icon: 'Briefcase' }
        ] 
      }
    ]
  }
];

export function Chat() {
  const { lang, setLang, t } = useLanguage();
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState('');
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [showAlipayModal, setShowAlipayModal] = useState(false);
  const [showAllOrdersDrawer, setShowAllOrdersDrawer] = useState(false);
  const [showRoomRatesDrawer, setShowRoomRatesDrawer] = useState(false);
  const [activeRoomRatesData, setActiveRoomRatesData] = useState<any>(null);
  const [showHotelDetailsDrawer, setShowHotelDetailsDrawer] = useState(false);
  const [activeHotelDetailsData, setActiveHotelDetailsData] = useState<any>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const addMsg = (msg: Omit<Message, 'id'>) => {
    const newMsg = { ...msg, id: Date.now().toString() };
    setMessages(prev => [...prev, newMsg]);
  };

  const handleSend = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim()) return;
    
    addMsg({ sender: 'user', text: input.trim() });
    
    const text = input.trim().toLowerCase();
    setInput('');
    
    if (text.includes('查订单') || text.includes('我的订单') || text.includes('order') || text.includes('booking')) {
      setTimeout(() => {
        addMsg({
          sender: 'ai',
          toolCall: 'getHotelBooking',
          text: '为您查找到以下订单：',
          type: 'order-list',
          data: mockOrders
        });
      }, 800);
    } else if (text.includes('取消') || text.includes('退订') || text.includes('cancel')) {
      setTimeout(() => {
        addMsg({
          sender: 'ai',
          toolCall: 'cancelHotelBooking',
          text: '✅ 订单已取消\n\n退款金额：¥1,760\n退款将在3-5个工作日原路退回'
        });
      }, 800);
    } else {
      setTimeout(() => {
        addMsg({
          sender: 'ai',
          toolCall: lang === 'zh' ? `searchHotels（${input.trim()}）` : `searchHotels("${input.trim()}")`,
          text: '找到一些符合条件的酒店，为您推荐：',
          type: 'hotel-search',
          data: mockSearchCards
        });
      }, 1000);
    }
  };

  const handleTagsConfirm = (selectedTags: string[]) => {
    const tagsStr = selectedTags.join(' · ');
    addMsg({ sender: 'user', text: `我需要：${tagsStr}` });
    
    setTimeout(() => {
      const translatedTagsStr = selectedTags.map(tag => tagTranslations[tag] || tag).join(' · ');
      addMsg({
        sender: 'ai',
        toolCall: lang === 'zh' ? `searchHotels（上海外滩 · ${tagsStr}）` : `searchHotels("Shanghai Bund · ${translatedTagsStr}")`,
        text: '找到 10 家符合条件的酒店，为您推荐：',
        type: 'hotel-search',
        data: mockSearchCards
      });
    }, 1000);
  };

  const handleDetail = (id: string) => {
    // Build Chinese details
    const fallbackZh = mockSearchCards.zh.find((h: any) => h.id === id);
    const hotelZh = mockHotelDetails.zh[id] || {
      ...fallbackZh,
      photos: [
        fallbackZh?.cover || '',
        'https://images.unsplash.com/photo-1584132967334-10e028b1840dc?auto=format&fit=crop&w=400&q=80',
        'https://images.unsplash.com/photo-1590490360182-c33d13264426?auto=format&fit=crop&w=400&q=80'
      ],
      description: '位于外滩腹地，地理位置优越，环境优美。',
      address: '上海市黄浦区',
      transportTips: [
        { type: 'train', text: '地铁1/2/8号线人民广场站 步行约5分钟' },
        { type: 'plane', text: '距虹桥机场约16公里 车程约30分钟' }
      ],
      amenities: {
        hotelLevel: ['免费WiFi', '健身房', '餐厅', '室外泳池'],
        roomLevel: ['独立卫浴', '电视', '空调', '浴缸']
      },
      highlights: ['位置优越', '视野开阔'],
      concerns: [],
      suitableFor: ['情侣度假', '商务出行']
    };

    // Build English details
    const fallbackEn = mockSearchCards.en.find((h: any) => h.id === id);
    const hotelEn = mockHotelDetails.en[id] || {
      ...fallbackEn,
      photos: [
        fallbackEn?.cover || '',
        'https://images.unsplash.com/photo-1584132967334-10e028b1840dc?auto=format&fit=crop&w=400&q=80',
        'https://images.unsplash.com/photo-1590490360182-c33d13264426?auto=format&fit=crop&w=400&q=80'
      ],
      description: 'Located in the core area of the Bund, with excellent location and environment.',
      address: 'Huangpu District, Shanghai',
      transportTips: [
        { type: 'train', text: 'Metro Line 1/2/8 People\'s Square Station, 5 mins walk' },
        { type: 'plane', text: 'Approx. 16 km from Hongqiao Airport, 30 mins drive' }
      ],
      amenities: {
        hotelLevel: ['Free WiFi', 'Gym', 'Restaurant', 'Outdoor Pool'],
        roomLevel: ['Private Bathroom', 'TV', 'A/C', 'Bathtub']
      },
      highlights: ['Prime Location', 'Excellent View'],
      concerns: [],
      suitableFor: ['Couple Vacation', 'Business Trip']
    };
    
    setActiveHotelDetailsData(lang === 'zh' ? hotelZh : hotelEn);
    setShowHotelDetailsDrawer(true);
  };

  const handleSelectHotel = (id: string) => {
    const hotelNameZh = mockHotelDetails.zh[id]?.name || mockSearchCards.zh.find((h: any) => h.id === id)?.name || '未知酒店';
    const hotelNameEn = mockHotelDetails.en[id]?.name || mockSearchCards.en.find((h: any) => h.id === id)?.name || 'Radisson';
    const textToSend = lang === 'zh' 
      ? `查看${hotelNameZh}具体有哪些房型` 
      : `Check what room types are available for ${hotelNameEn}`;

    addMsg({ 
      sender: 'user', 
      text: textToSend,
      data: { hotelId: id }
    });
    setTimeout(() => {
      const hotelName = lang === 'zh' ? hotelNameZh : hotelNameEn;
      const hotelZh = mockHotelDetails.zh[id] || mockSearchCards.zh.find((h: any) => h.id === id) || {};
      const hotelEn = mockHotelDetails.en[id] || mockSearchCards.en.find((h: any) => h.id === id) || {};

      addMsg({
        sender: 'ai',
        toolCall: lang === 'zh' ? `getHotelRoomRates（${hotelName} · 2晚 · 2成人）` : `getHotelRoomRates("${hotelName} · 2 Nights · 2 Adults")`,
        text: `${hotelName} 有以下房型：`,
        type: 'room-rates',
        data: {
          zh: {
            hotelName: hotelNameZh,
            brand: hotelZh.brand || '舒适',
            reviewScore: hotelZh.reviewScore || 9.2,
            reviewText: hotelZh.reviewText || '优秀',
            plans: mockRoomRates.zh
          },
          en: {
            hotelName: hotelNameEn,
            brand: hotelEn.brand || 'Comfort',
            reviewScore: hotelEn.reviewScore || 9.2,
            reviewText: hotelEn.reviewText || 'Excellent',
            plans: mockRoomRates.en
          }
        }
      });
    }, 1000);
  };

  const handleSelectPlan = (planId: string, roomName?: string, hotelName?: string, dateStr?: string) => {
    const activeData = messages.find(m => m.type === 'room-rates')?.data;
    const isStructured = activeData && typeof activeData === 'object' && ('zh' in activeData || 'en' in activeData);
    
    const dateStrZh = dateStr || '5月13日-5月15日 2晚';
    const dateStrEn = dateStr || 'May 13 - May 15 · 2 Nights';

    const hNameZh = (isStructured ? activeData.zh?.hotelName : null) || hotelName || '上海新世界丽笙大酒店';
    const hNameEn = (isStructured ? activeData.en?.hotelName : null) || hotelName || 'Radisson Blu Hotel';

    const currentPlanZh = isStructured 
      ? activeData.zh.plans?.find((p: any) => p.id === planId)
      : mockRoomRates.zh.find((p: any) => p.id === planId);

    const currentPlanEn = isStructured
      ? activeData.en.plans?.find((p: any) => p.id === planId)
      : mockRoomRates.en.find((p: any) => p.id === planId);

    const rNameZh = currentPlanZh?.roomName || roomName || '豪华大床房';
    const rNameEn = currentPlanEn?.roomName || roomName || 'Deluxe King Room';

    const textToSend = lang === 'zh'
      ? `预订 ${dateStrZh} ${hNameZh} ${rNameZh}`
      : `Book ${rNameEn} at ${hNameEn} for ${dateStrEn}`;

    const details = {
      planId,
      hotelNameZh: hNameZh,
      hotelNameEn: hNameEn,
      roomNameZh: rNameZh,
      roomNameEn: rNameEn,
      dateStrZh,
      dateStrEn,
      ratePlanNameZh: currentPlanZh?.ratePlanName || '含双早',
      ratePlanNameEn: currentPlanEn?.ratePlanName || 'Double Breakfast Included',
      price: {
        baseZh: currentPlanZh?.price?.base || '1,568',
        taxZh: currentPlanZh?.price?.tax || '192',
        totalZh: currentPlanZh?.price?.totalAmount || '1,760',
        baseEn: currentPlanEn?.price?.base || '1,568',
        taxEn: currentPlanEn?.price?.tax || '192',
        totalEn: currentPlanEn?.price?.totalAmount || '1,760'
      }
    };
    setSelectedPlan(details);

    addMsg({ 
      sender: 'user', 
      text: textToSend,
      data: {
        bookingSelection: {
          dateStrZh,
          dateStrEn,
          hotelNameZh: hNameZh,
          hotelNameEn: hNameEn,
          roomNameZh: rNameZh,
          roomNameEn: rNameEn
        }
      }
    });

    setTimeout(() => {
      const toolCallTextZh = `previewHotelBooking（${rNameZh} · ${currentPlanZh?.ratePlanName || '含双早'}）`;
      const toolCallTextEn = `previewHotelBooking("${rNameEn} · ${currentPlanEn?.ratePlanName || 'Double Breakfast Included'}")`;
      
      const dynamicPreviewDetail = JSON.parse(JSON.stringify(mockPreviewDetail));
      if (dynamicPreviewDetail.zh) {
        dynamicPreviewDetail.zh.roomName = rNameZh;
        dynamicPreviewDetail.zh.hotelName = hNameZh;
        dynamicPreviewDetail.zh.dates = dateStrZh;
        dynamicPreviewDetail.zh.planSummary = currentPlanZh?.ratePlanName || '含双早 · 可免费取消';
        dynamicPreviewDetail.zh.price = {
          base: currentPlanZh?.price?.base || '1,568',
          tax: currentPlanZh?.price?.tax || '192',
          total: currentPlanZh?.price?.totalAmount || '1,760'
        };
        if (currentPlanZh && currentPlanZh.cancelable === false) {
          dynamicPreviewDetail.zh.cancellation = {
            summary: '不可取消，预订后不可退款',
            tiers: [
              { time: '预订成功后', desc: '取消费用：全额房费，不予退还' }
            ]
          };
        } else if (currentPlanZh?.cancellationSummary) {
          dynamicPreviewDetail.zh.cancellation.summary = currentPlanZh.cancellationSummary;
        }
      }
      if (dynamicPreviewDetail.en) {
        dynamicPreviewDetail.en.roomName = rNameEn;
        dynamicPreviewDetail.en.hotelName = hNameEn;
        dynamicPreviewDetail.en.dates = dateStrEn;
        dynamicPreviewDetail.en.planSummary = currentPlanEn?.ratePlanName || '2 Breakfasts · Free Cancellation';
        dynamicPreviewDetail.en.price = {
          base: currentPlanEn?.price?.base || '1,568',
          tax: currentPlanEn?.price?.tax || '192',
          total: currentPlanEn?.price?.totalAmount || '1,760'
        };
        if (currentPlanEn && currentPlanEn.cancelable === false) {
          dynamicPreviewDetail.en.cancellation = {
            summary: 'Non-refundable once reserved',
            tiers: [
              { time: 'After reservation', desc: 'Cancellation charge: 100% of full amount' }
            ]
          };
        } else if (currentPlanEn?.cancellationSummary) {
          dynamicPreviewDetail.en.cancellation.summary = currentPlanEn.cancellationSummary;
        }
      }

      addMsg({
        sender: 'ai',
        toolCall: lang === 'zh' ? toolCallTextZh : toolCallTextEn,
        type: 'booking-preview',
        data: dynamicPreviewDetail
      });
    }, 1000);
  };

  const handleReselect = () => {
    addMsg({ sender: 'user', text: lang === 'zh' ? '重新选择' : 'Reselect Room' });
    setTimeout(() => {
      const ratesMsg = [...messages].reverse().find(m => m.type === 'room-rates');
      if (ratesMsg) {
        addMsg({
          sender: 'ai',
          text: lang === 'zh' ? '好的，已为您返回房型方案。请重新选择：' : 'Returned to the room types list. Please reselect:',
          type: 'room-rates',
          data: ratesMsg.data
        });
      } else {
        addMsg({
          sender: 'ai',
          text: lang === 'zh' ? '已为您返回房型方案列表。请重新选择：' : 'Returned to the room types list. Please reselect:',
          type: 'room-rates',
          data: mockRoomRates
        });
      }
    }, 800);
  };

  const handleAlipaySuccess = () => {
    setShowAlipayModal(false);
    handlePaid();
  };

  const handleConfirmOrder = () => {
    addMsg({ sender: 'user', text: lang === 'zh' ? '确认下单，立即支付' : 'Confirm Order & Pay' });
    setShowAlipayModal(true);
  };

  const handleCancelOrderFromList = (order: any) => {
    addMsg({ sender: 'user', text: lang === 'zh' ? `取消订单：${order.hotelName}` : `Cancel order: ${order.hotelName}` });
    setTimeout(() => {
      addMsg({
        sender: 'ai',
        toolCall: 'cancelHotelBooking',
        text: lang === 'zh'
          ? `✅ 订单已取消\n\n退款金额：¥${order.amount}\n退款将在3-5个工作日原路退回`
          : `✅ Booking canceled\n\nRefund: ¥${order.amount}\nRefund will return to original payment method in 3-5 business days`
      });
    }, 1000);
  };

  const handlePayOrderFromList = (order: any) => {
    const isRadisson = (order.hotelName || '').includes('丽笙') || (order.hotelName || '').includes('Radisson');
    setSelectedPlan({
      hotelNameZh: isRadisson ? '上海新世界丽笙大酒店' : '上海外滩茂悦大酒店',
      hotelNameEn: isRadisson ? 'Radisson Blu Hotel Shanghai New World' : 'Hyatt on the Bund',
      roomNameZh: isRadisson ? '豪华大床房' : '豪华客房',
      roomNameEn: isRadisson ? 'Deluxe King Room' : 'Deluxe Room',
      dateStrZh: order.dates || '5月13日-15日 · 2晚',
      dateStrEn: order.dates || 'May 13-15 · 2 Nights',
      price: {
        baseZh: isRadisson ? '1,568' : '2,300',
        taxZh: isRadisson ? '192' : '260',
        totalZh: order.amount || '1,760',
        baseEn: isRadisson ? '1,568' : '2,300',
        taxEn: isRadisson ? '192' : '260',
        totalEn: order.amount || '1,760'
      }
    });

    addMsg({ sender: 'user', text: lang === 'zh' ? `前往支付：${order.hotelName}` : `Pay order: ${order.hotelName}` });
    setShowAlipayModal(true);
  };

  const handleDetailFromList = (order: any) => {
    const isRadisson = (order.hotelName || '').includes('丽笙') || (order.hotelName || '').includes('Radisson');
    handleDetail(isRadisson ? 'h1' : 'h2');
  };

  const handleFormSubmit = () => {
    addMsg({ sender: 'user', text: lang === 'zh' ? '提交订单' : 'Submit Order' });
    setTimeout(() => {
      const amountStr = selectedPlan ? `${selectedPlan.price.totalZh}.00` : '1,760.00';
      const hotelZh = selectedPlan?.hotelNameZh || '上海新世界丽笙大酒店';
      const hotelEn = selectedPlan?.hotelNameEn || 'Radisson Blu Hotel Shanghai New World';
      const roomZh = selectedPlan?.roomNameZh || '豪华大床房';
      const roomEn = selectedPlan?.roomNameEn || 'Deluxe King Room';
      const dateZh = selectedPlan ? `${selectedPlan.dateStrZh}` : '5月13日-15日 · 2晚';
      const dateEn = selectedPlan ? `${selectedPlan.dateStrEn}` : 'May 13 - 15 · 2 Nights';

      addMsg({
        sender: 'ai',
        toolCall: 'createHotelBooking + createHotelPaymentSession',
        text: lang === 'zh' ? '订单已创建，请在30分钟内完成支付：' : 'Order created, please complete payment within 30 minutes:',
        type: 'payment',
        data: {
          zh: {
            bookingId: 'BK2026051301',
            hotelName: hotelZh,
            roomName: roomZh,
            dates: dateZh,
            amount: amountStr,
            expiresAt: '08:30'
          },
          en: {
            bookingId: 'BK2026051301',
            hotelName: hotelEn,
            roomName: roomEn,
            dates: dateEn,
            amount: amountStr,
            expiresAt: '08:30'
          }
        }
      });
    }, 1200);
  };

  const handlePaid = () => {
    addMsg({ sender: 'user', text: lang === 'zh' ? '我已支付完成' : 'I Have Paid' });
    setTimeout(() => {
      const dynamicSuccess = JSON.parse(JSON.stringify(mockBookingSuccess));
      if (selectedPlan) {
        if (dynamicSuccess.zh) {
          dynamicSuccess.zh.hotelName = selectedPlan.hotelNameZh;
          dynamicSuccess.zh.roomName = `${selectedPlan.roomNameZh} · ${selectedPlan.ratePlanNameZh}`;
          dynamicSuccess.zh.amount = selectedPlan.price.totalZh;
          dynamicSuccess.zh.checkIn = selectedPlan.dateStrZh.split('-')[0] || '5月13日';
          dynamicSuccess.zh.checkOut = selectedPlan.dateStrZh.split('-')[1]?.split(' ')[0] || '5月15日';
        }
        if (dynamicSuccess.en) {
          dynamicSuccess.en.hotelName = selectedPlan.hotelNameEn;
          dynamicSuccess.en.roomName = `${selectedPlan.roomNameEn} with ${selectedPlan.ratePlanNameEn}`;
          dynamicSuccess.en.amount = selectedPlan.price.totalEn;
          dynamicSuccess.en.checkIn = 'May 13';
          dynamicSuccess.en.checkOut = 'May 15';
        }
      }

      addMsg({
        sender: 'ai',
        toolCall: 'confirmHotelBooking',
        type: 'booking-success',
        data: dynamicSuccess
      });
    }, 1200);
  };

  const renderMessageContent = (msg: Message) => {
    const activeData = (() => {
      const data = msg.data;
      if (!data) return data;
      if (Array.isArray(data)) return data;
      if (typeof data === 'object') {
        if ('zh' in data || 'en' in data) {
          return data[lang] || data.zh;
        }
      }
      return data;
    })();

    switch (msg.type) {
      case 'tags':
        return <TagsSelector groups={activeData} onConfirm={handleTagsConfirm} />;
      case 'hotel-search':
        return (
          <div className="mt-3 w-full min-w-0">
            <HorizontalScroller>
              {activeData?.map((hotel: any) => (
                <div key={hotel.id} className="w-full h-full">
                  <SearchCard hotel={hotel} onDetail={handleDetail} onSelect={handleSelectHotel} />
                </div>
              ))}
            </HorizontalScroller>
          </div>
        );
      case 'hotel-detail':
        return (
          <div className="mt-3 w-full min-w-0">
            <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm flex flex-col gap-3">
              <div className="flex gap-3">
                <div className="w-16 h-16 rounded-xl flex-shrink-0 overflow-hidden relative bg-gray-50 border border-gray-100">
                  <img src={activeData?.photos?.[0] || activeData?.cover} alt={activeData?.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                </div>
                <div className="flex-grow min-w-0 flex flex-col justify-center">
                  <h4 className="text-[14px] font-bold text-gray-950 truncate">{activeData?.name}</h4>
                  <p className="text-[11px] text-gray-500 mt-0.5 font-medium leading-none">
                    {activeData?.brand} · {activeData?.reviewScore}分 · {activeData?.reviewText}
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setActiveHotelDetailsData(activeData);
                  setShowHotelDetailsDrawer(true);
                }}
                className="w-full py-2.5 px-4 bg-blue-50 hover:bg-blue-105 border border-blue-100/30 rounded-xl text-xs font-bold text-blue-600 transition-all flex items-center justify-center gap-1.5 active:scale-98"
              >
                <span>🔍 {lang === 'zh' ? '在独立页面中查看详情与政策' : 'View Full Details & Policies'}</span>
              </button>
            </div>
          </div>
        );
      case 'room-rates':
        return (
          <div className="mt-3 w-full min-w-0">
            <RoomRateCards 
              dateSummary={lang === 'zh' ? '5月13日入住 · 5月15日离店 · 2晚' : '5/13 Check-in · 5/15 Check-out · 2 Nights'} 
              plans={activeData} 
              onSelectPlan={handleSelectPlan} 
              onShowAllRates={() => {
                setActiveRoomRatesData(activeData);
                setShowRoomRatesDrawer(true);
              }}
            />
          </div>
        );
      case 'booking-preview':
        return (
          <div className="mt-3 w-full min-w-0 flex justify-center">
            <BookingPreviewCards detail={activeData} onConfirm={handleConfirmOrder} onReselect={handleReselect} />
          </div>
        );
      case 'guest-form':
        return (
          <div className="mt-3 w-full min-w-0 flex justify-center">
            <FormCard onSubmit={handleFormSubmit} />
          </div>
        );
      case 'payment':
        return (
          <div className="mt-3 w-full min-w-0 flex justify-center">
            <PaymentCard payment={activeData} onPaid={handlePaid} onCancel={() => setMessages(INITIAL_MESSAGES)} onAlipayClick={() => setShowAlipayModal(true)} />
          </div>
        );
      case 'booking-success':
        return (
          <div className="mt-3 w-full min-w-0 flex justify-center">
            <SuccessCards booking={activeData} />
          </div>
        );
      case 'order-list':
        return (
          <div className="mt-3 w-full min-w-0 flex justify-center">
            <OrderListCards 
              orders={activeData} 
              onCancel={handleCancelOrderFromList}
              onPay={handlePayOrderFromList}
              onDetail={handleDetailFromList}
              onShowAllOrders={() => setShowAllOrdersDrawer(true)}
            />
          </div>
        );
      default:
        return null;
    }
  };

  const getTranslatedText = (msg: Message) => {
    if (msg.id === 'msg-0') {
      return t('initialUserMsg');
    }
    if (msg.id === 'msg-1') {
      return t('initialAiMsg');
    }
    
    if (msg.text?.startsWith('我需要：') || msg.text?.startsWith('I need: ')) {
      const suffix = msg.text.replace('我需要：', '').replace('I need: ', '');
      const parts = suffix.split(' · ');
      const translatedParts = parts.map(p => {
        if (lang === 'en') {
          return tagTranslations[p] || p;
        } else {
          const foundZh = Object.keys(tagTranslations).find(k => tagTranslations[k] === p);
          return foundZh || p;
        }
      });
      return `${t('selectedTagsLabel')}${translatedParts.join(' · ')}`;
    }

    if (msg.text === '找到一些符合条件的酒店，为您推荐：' || msg.text === 'Found some matching hotels for you:') {
      return t('searchRecommend');
    }

    if (msg.text === '找到 10 家符合条件的酒店，为您推荐：' || msg.text === 'Found 10 matching hotels, here are our recommendations:') {
      return t('searchResultPrefix');
    }

    if (msg.text === '查看详情' || msg.text === 'Details') {
      return t('viewDetails');
    }

    if (msg.text === '选这家看房型' || msg.text === 'Select this hotel' || msg.data?.hotelId) {
      if (msg.data?.hotelId) {
        const hotelId = msg.data.hotelId;
        const hotelNameZh = mockHotelDetails.zh[hotelId]?.name || mockSearchCards.zh.find((h: any) => h.id === hotelId)?.name || '未知酒店';
        const hotelNameEn = mockHotelDetails.en[hotelId]?.name || mockSearchCards.en.find((h: any) => h.id === hotelId)?.name || 'Radisson';
        return lang === 'zh' 
          ? `查看${hotelNameZh}具体有哪些房型` 
          : `Check what room types are available for ${hotelNameEn}`;
      }
      return t('detailsBookBtn');
    }

    if (msg.text?.includes('有以下房型：') || msg.text?.includes('offers the following room types:')) {
      const parts = msg.text.split(/ 有以下房型：| offers the following room types:/);
      const extractedName = parts[0] || 'RADISSON';
      return `${extractedName}${t('ratesPrefix')}`;
    }

    if (msg.text === '选择此方案' || msg.text === 'Select this plan' || msg.data?.bookingSelection) {
      if (msg.data?.bookingSelection) {
        const { dateStrZh, dateStrEn, hotelNameZh, hotelNameEn, roomNameZh, roomNameEn } = msg.data.bookingSelection;
        return lang === 'zh'
          ? `预订 ${dateStrZh} ${hotelNameZh} ${roomNameZh}`
          : `Book ${roomNameEn} at ${hotelNameEn} for ${dateStrEn}`;
      }
      return t('selectHotelBtn');
    }

    if (msg.text === '确认下单，填写信息' || msg.text === 'Confirm Order & Fill Details') {
      return lang === 'zh' ? '确认下单，填写信息' : 'Confirm Order & Fill Details';
    }

    if (msg.text === '提交订单' || msg.text === 'Submit Order') {
      return t('submitOrderBtn');
    }

    if (msg.text === '订单已创建，请在30分钟内完成支付：' || msg.text === 'Order created, please complete payment within 30 minutes:') {
      return t('timeoutPaymentHint');
    }

    if (msg.text === '我已支付完成' || msg.text === 'I Have Paid') {
      return t('payConfirmBtn');
    }

    if (msg.text === '为您查找到以下订单：' || msg.text === 'Found the following bookings for you:') {
      return t('orderChecked');
    }

    if (msg.text?.includes('订单已取消') || msg.text?.includes('Order has been cancelled')) {
      return t('orderCancelSuccess');
    }

    return msg.text;
  };

  const toggleLanguage = () => {
    setLang(lang === 'zh' ? 'en' : 'zh');
  };

  return (
    <div className="max-w-md mx-auto w-full h-full bg-white flex flex-col font-sans relative overflow-hidden">
      <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between sticky top-0 z-10">
        <div className="w-12"></div>
        <div className="text-center flex-1">
          <h1 className="font-bold text-gray-900 leading-none">DIDA</h1>
          <p className="text-[10px] text-gray-400 mt-1 font-medium">{lang === 'zh' ? 'AI酒店预订演示' : 'AI Hotel Booking Demo'}</p>
        </div>
        <button 
          onClick={toggleLanguage}
          className="px-2.5 py-1 text-[11px] font-bold rounded-full border border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-600 transition-all active:scale-[0.96] flex items-center gap-1 shadow-sm h-7"
        >
          🌐 {lang === 'zh' ? 'EN' : '中文'}
        </button>
      </header>

      <main className="flex-1 overflow-y-auto overflow-x-hidden p-4 space-y-6 scrollbar-hide">
        {messages.map((msg) => (
          <div key={msg.id} className={cn("flex w-full", msg.sender === 'user' ? "justify-end" : "justify-start")}>
            <div className={cn("flex flex-col min-w-0 w-full", msg.sender === 'user' ? "items-end max-w-[95%]" : "items-start max-w-full")}>
                {msg.text && (
                  <div className={cn(
                    "px-3 py-2 rounded-2xl text-[15px] leading-relaxed relative whitespace-pre-wrap break-words shadow-sm animate-in fade-in duration-200",
                    msg.sender === 'user' 
                      ? "bg-blue-600 text-white rounded-tr-sm" 
                      : "bg-white text-gray-800 border border-gray-100 rounded-tl-sm w-fit max-w-[95%]"
                  )}>
                    {getTranslatedText(msg)}
                  </div>
                )}
                
                {renderMessageContent(msg)}
              </div>
          </div>
        ))}
        <div ref={endRef} />
      </main>

      <footer className="bg-white border-t border-gray-200 p-3">
        <form onSubmit={handleSend} className="relative">
          <input 
            type="text" 
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder={t('inputPlaceholder')} 
            className="w-full bg-gray-100 rounded-full pl-4 pr-12 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 transition-shadow text-gray-900"
          />
          <button 
            type="submit"
            disabled={!input.trim()}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center bg-blue-600 text-white rounded-full hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Send className="w-4 h-4 -mr-0.5" />
          </button>
        </form>
      </footer>

      <AlipayCashier
        isOpen={showAlipayModal}
        onClose={() => setShowAlipayModal(false)}
        amount={
          selectedPlan?.price?.totalZh || 
          messages.find(m => m.type === 'payment')?.data?.zh?.amount || 
          messages.find(m => m.type === 'booking-preview')?.data?.price?.total || 
          '1,760'
        }
        hotelName={
          selectedPlan?.hotelNameZh || 
          messages.find(m => m.type === 'payment')?.data?.zh?.hotelName || 
          messages.find(m => m.type === 'booking-preview')?.data?.hotelName || 
          (lang === 'zh' ? '上海新世界丽笙大酒店' : 'Radisson Blu Hotel')
        }
        roomName={
          selectedPlan?.roomNameZh || 
          messages.find(m => m.type === 'payment')?.data?.zh?.roomName || 
          messages.find(m => m.type === 'booking-preview')?.data?.roomName || 
          (lang === 'zh' ? '豪华大床房' : 'Deluxe King Room')
        }
        dates={
          selectedPlan?.dateStrZh || 
          messages.find(m => m.type === 'payment')?.data?.zh?.dates || 
          messages.find(m => m.type === 'booking-preview')?.data?.dates || 
          (lang === 'zh' ? '5月13日-15日 · 2晚' : 'May 13 - 15 · 2 Nts')
        }
        onPaymentSuccess={handleAlipaySuccess}
      />

      <AllOrdersDrawer
        isOpen={showAllOrdersDrawer}
        onClose={() => setShowAllOrdersDrawer(false)}
        orders={mockOrders[lang as 'zh' | 'en']}
        onCancel={handleCancelOrderFromList}
        onPay={handlePayOrderFromList}
        onDetail={handleDetailFromList}
      />

      <RoomRatesDrawer
        isOpen={showRoomRatesDrawer}
        onClose={() => setShowRoomRatesDrawer(false)}
        hotelData={activeRoomRatesData}
        onSelectPlan={handleSelectPlan}
      />

      <HotelDetailsDrawer
        isOpen={showHotelDetailsDrawer}
        onClose={() => setShowHotelDetailsDrawer(false)}
        hotel={activeHotelDetailsData}
        onBookNow={handleSelectHotel}
      />
    </div>
  );
}
