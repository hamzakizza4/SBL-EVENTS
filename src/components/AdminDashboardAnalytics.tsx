import React, { useState, useMemo } from 'react';
import { Booking, InventoryItem } from '../types';
import { useApp } from '../context/AppContext';
import {
  Boxes,
  Star,
  Calendar,
  Truck,
  MessageSquare,
  ArrowRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

interface AdminDashboardAnalyticsProps {
  bookings: Booking[];
  inventory: InventoryItem[];
  onNavigateToTab?: (tab: string) => void;
}

export const AdminDashboardAnalytics: React.FC<AdminDashboardAnalyticsProps> = ({
  bookings,
  inventory,
  onNavigateToTab,
}) => {
  const { testimonials, approveTestimonial } = useApp();
  const [inventoryViewMode, setInventoryViewMode] = useState<'chart' | 'list'>('chart');

  const totalFleetUnits = useMemo(() => {
    return inventory.reduce((sum, item) => sum + (item.totalQuantity || 0), 0);
  }, [inventory]);

  const availableFleetUnits = useMemo(() => {
    return inventory.reduce((sum, item) => sum + (item.availableQuantity || 0), 0);
  }, [inventory]);

  const deployedFleetUnits = Math.max(0, totalFleetUnits - availableFleetUnits);
  const utilizationPercentage = totalFleetUnits > 0 ? Math.round((deployedFleetUnits / totalFleetUnits) * 100) : 0;

  const inventoryCategoryData = useMemo(() => {
    const categoryMap: Record<string, { name: string; total: number; available: number; deployed: number; itemsCount: number }> = {};

    inventory.forEach((item) => {
      const rawCat = (item.category || '').toLowerCase().trim();
      let catLabel = 'Accessories & Misc';

      if (rawCat.includes('tent')) {
        catLabel = 'Mega Tents';
      } else if (rawCat.includes('screen') || rawCat.includes('video') || rawCat.includes('led')) {
        catLabel = 'LED Screens';
      } else if (rawCat.includes('sound') || rawCat.includes('audio') || rawCat.includes('disco')) {
        catLabel = 'Audio & Sound';
      } else if (rawCat.includes('light')) {
        catLabel = 'Lighting & FX';
      } else if (rawCat.includes('stag') || rawCat.includes('truss') || rawCat.includes('rigging')) {
        catLabel = 'Staging & Truss';
      } else if (rawCat.includes('restroom') || rawCat.includes('sanitation')) {
        catLabel = 'VIP Restrooms';
      } else if (rawCat.includes('power') || rawCat.includes('gen') || rawCat.includes('logistic')) {
        catLabel = 'Power & Logistics';
      } else if (rawCat.includes('decor') || rawCat.includes('seat') || rawCat.includes('chair') || rawCat.includes('table')) {
        catLabel = 'Decor & Seating';
      } else if (item.category && item.category.trim().length > 0) {
        catLabel = item.category.trim();
      }

      if (!categoryMap[catLabel]) {
        categoryMap[catLabel] = {
          name: catLabel,
          total: 0,
          available: 0,
          deployed: 0,
          itemsCount: 0,
        };
      }

      categoryMap[catLabel].total += item.totalQuantity || 0;
      categoryMap[catLabel].available += item.availableQuantity || 0;
      categoryMap[catLabel].deployed += Math.max(0, (item.totalQuantity || 0) - (item.availableQuantity || 0));
      categoryMap[catLabel].itemsCount += 1;
    });

    return Object.values(categoryMap);
  }, [inventory]);

  const averageRating = useMemo(() => {
    if (testimonials.length === 0) return 5.0;
    const total = testimonials.reduce((sum, t) => sum + t.rating, 0);
    return Number((total / testimonials.length).toFixed(1));
  }, [testimonials]);

  const pendingReviews = useMemo(() => {
    return testimonials.filter((t) => !t.approved);
  }, [testimonials]);

  const verifiedReviewsCount = useMemo(() => {
    return testimonials.filter((t) => t.verified).length;
  }, [testimonials]);

  const ratingDistribution = useMemo(() => {
    const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    testimonials.forEach((t) => {
      const r = Math.min(5, Math.max(1, Math.round(t.rating))) as 1 | 2 | 3 | 4 | 5;
      counts[r] = (counts[r] || 0) + 1;
    });
    return [
      { stars: '5 Stars', count: counts[5], color: '#5B48A3' },
      { stars: '4 Stars', count: counts[4], color: '#7BAEE2' },
      { stars: '3 Stars', count: counts[3], color: '#F5A989' },
      { stars: '2 Stars', count: counts[2], color: '#9BA5C9' },
      { stars: '1 Star', count: counts[1], color: '#D6DCF0' },
    ];
  }, [testimonials]);

  return (
    <div className="space-y-8">
      {/* Top Fleet & Operational Metrics Grid (2-at-a-time) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Metric 1: Total Fleet Inventory */}
        <div className="p-5 rounded-3xl border border-[#5C6CA8]/20 bg-[#F9FBFF] text-[#18203B] shadow-[0_14px_34px_-22px_rgba(56,72,128,0.22)] space-y-2.5">
          <div className="flex items-center justify-between text-[#566085]">
            <span className="text-xs font-semibold tracking-wide">Fleet Inventory Stock</span>
            <div className="p-2 rounded-xl bg-[#EBF3FC] text-[#2B5C8F]">
              <Boxes className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-[#18203B] font-mono tabular-nums tracking-tight">
              {totalFleetUnits}
            </span>
            <span className="text-xs text-[#2B5C8F] font-semibold">Total Units</span>
          </div>
          <div className="flex items-center justify-between text-xs text-[#566085] pt-2 border-t border-[#5C6CA8]/14 tabular-nums">
            <span className="text-[#2B5C8F] font-semibold">{availableFleetUnits} Available</span>
            <span className="text-[#18203B] font-medium">{deployedFleetUnits} In Field</span>
          </div>
        </div>

        {/* Metric 2: Fleet Utilization */}
        <div className="p-5 rounded-3xl border border-[#5C6CA8]/20 bg-[#F9FBFF] text-[#18203B] shadow-[0_14px_34px_-22px_rgba(56,72,128,0.22)] space-y-2.5">
          <div className="flex items-center justify-between text-[#566085]">
            <span className="text-xs font-semibold tracking-wide">Fleet Dispatch Rate</span>
            <div className="p-2 rounded-xl bg-[#EFEAF9] text-[#4E458E]">
              <Truck className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-[#4E458E] font-mono tabular-nums tracking-tight">
              {utilizationPercentage}%
            </span>
            <span className="text-xs text-[#566085]">Active Deployment</span>
          </div>
          <div className="w-full bg-[#EBF3FC] rounded-full h-2 overflow-hidden mt-1">
            <div
              className="bg-gradient-to-r from-[#7BAEE2] via-[#9E8CE0] to-[#F5A989] h-2 rounded-full transition-all duration-500"
              style={{ width: `${utilizationPercentage}%` }}
            />
          </div>
        </div>

        {/* Metric 3: Live User Reviews */}
        <div className="p-5 rounded-3xl border border-[#5C6CA8]/20 bg-[#F9FBFF] text-[#18203B] shadow-[0_14px_34px_-22px_rgba(56,72,128,0.22)] space-y-2.5">
          <div className="flex items-center justify-between text-[#566085]">
            <span className="text-xs font-semibold tracking-wide">Customer Satisfaction</span>
            <div className="p-2 rounded-xl bg-[#FCE4D8] text-[#B55432]">
              <Star className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-[#18203B] font-mono tabular-nums tracking-tight flex items-center gap-1">
              {averageRating} <span className="text-xl text-[#D47A52]">★</span>
            </span>
            <span className="text-xs text-[#566085] tabular-nums">({testimonials.length} Reviews)</span>
          </div>
          <div className="flex items-center justify-between text-xs text-[#566085] pt-2 border-t border-[#5C6CA8]/14 tabular-nums">
            <span className="text-[#18203B] font-medium">{verifiedReviewsCount} Verified</span>
            {pendingReviews.length > 0 ? (
              <span className="text-[#B55432] font-semibold">{pendingReviews.length} Pending Approval</span>
            ) : (
              <span className="text-[#566085]">All Approved</span>
            )}
          </div>
        </div>

        {/* Metric 4: Active Event Operations */}
        <div className="p-5 rounded-3xl border border-[#5C6CA8]/20 bg-[#F9FBFF] text-[#18203B] shadow-[0_14px_34px_-22px_rgba(56,72,128,0.22)] space-y-2.5">
          <div className="flex items-center justify-between text-[#566085]">
            <span className="text-xs font-semibold tracking-wide">Scheduled Events</span>
            <div className="p-2 rounded-xl bg-[#EBF3FC] text-[#2B5C8F]">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-[#18203B] font-mono tabular-nums tracking-tight">
              {bookings.filter((b) => b.status === 'confirmed').length}
            </span>
            <span className="text-xs text-[#2B5C8F] font-semibold">Confirmed Events</span>
          </div>
          <div className="flex items-center justify-between text-xs text-[#566085] pt-2 border-t border-[#5C6CA8]/14 tabular-nums">
            <span className="text-[#B55432] font-medium">{bookings.filter((b) => b.status === 'pending').length} Inquiries</span>
            <span className="text-[#18203B] font-medium">{bookings.filter((b) => b.status === 'completed').length} Completed</span>
          </div>
        </div>
      </div>

      {/* Main 2-Column Operations Split: Inventory Breakdown & Live User Reviews */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
        {/* LEFT COLUMN */}
        <div className="lg:col-span-7 space-y-6">
          <div className="p-6 rounded-3xl border border-[#5C6CA8]/20 bg-[#F9FBFF] text-[#18203B] space-y-5 shadow-[0_18px_42px_-26px_rgba(56,72,128,0.24)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#5C6CA8]/14">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#EBF3FC] flex items-center justify-center text-[#2B5C8F] shrink-0">
                  <Boxes className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-lg font-bold text-[#18203B] font-['Syne']">
                      Fleet Inventory Breakdown
                    </h3>
                    <span className="text-xs font-semibold text-[#4E458E] tabular-nums">
                      · {inventory.length} Stock Types
                    </span>
                  </div>
                  <p className="text-xs text-[#566085]">
                    Real-time available stock vs active field deployment across Masaka &amp; Kampala depots
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setInventoryViewMode(inventoryViewMode === 'chart' ? 'list' : 'chart')}
                  className="btn-effect-glass-3d px-4 py-1.5 text-xs cursor-pointer whitespace-nowrap shrink-0"
                >
                  {inventoryViewMode === 'chart' ? 'View List' : 'View Chart'}
                </button>
                {onNavigateToTab && (
                  <button
                    type="button"
                    onClick={() => onNavigateToTab('inventory')}
                    className="btn-effect-magnetic-outline px-3.5 py-1.5 text-xs font-semibold text-[#4E458E] flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>Manage Fleet</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {inventoryViewMode === 'chart' ? (
              <div className="space-y-4">
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={inventoryCategoryData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(92,108,168,0.14)" vertical={false} />
                      <XAxis
                        dataKey="name"
                        stroke="#566085"
                        fontSize={11}
                        tickLine={false}
                        angle={-15}
                        textAnchor="end"
                      />
                      <YAxis stroke="#566085" fontSize={11} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#FFFFFF',
                          borderColor: 'rgba(92,108,168,0.24)',
                          borderRadius: '14px',
                          color: '#18203B',
                          fontSize: '12px',
                          boxShadow: '0 12px 30px -10px rgba(56,72,128,0.2)',
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px', color: '#18203B' }} />
                      <Bar dataKey="available" name="Available in Depot" fill="#7BAEE2" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="deployed" name="Deployed on Site" fill="#C3B4EE" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* 2-at-a-time category grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                  {inventoryCategoryData.map((cat, idx) => (
                    <div key={`${cat.name}-${idx}`} className="p-3.5 rounded-2xl bg-[#F4F8FE] space-y-2">
                      <div className="flex items-center justify-between text-xs gap-2">
                        <span className="font-semibold text-[#18203B] truncate">{cat.name}</span>
                        <span className="font-mono tabular-nums text-[#4E458E] font-bold shrink-0">
                          {cat.available}/{cat.total}
                        </span>
                      </div>
                      <div className="w-full bg-white rounded-full h-1.5 overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-[#7BAEE2] to-[#9E8CE0] h-1.5 rounded-full"
                          style={{ width: `${(cat.available / (cat.total || 1)) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                {inventory.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-2xl bg-[#F4F8FE] flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <span className="font-semibold text-[#18203B] block truncate">{item.name}</span>
                      <span className="text-[11px] text-[#566085] capitalize">
                        {item.category} · Masaka &amp; Kampala
                      </span>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right tabular-nums">
                        <span className="font-mono font-bold text-[#4E458E] text-sm">
                          {item.availableQuantity}
                        </span>
                        <span className="text-[10px] text-[#566085] block">of {item.totalQuantity} Units</span>
                      </div>
                      <span
                        className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
                          item.availableQuantity > 0
                            ? 'bg-[#EBF3FC] text-[#2B5C8F]'
                            : 'bg-[#FCE4D8] text-[#B55432]'
                        }`}
                      >
                        {item.availableQuantity > 0 ? 'Ready' : 'Out'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: LIVE REVIEWS FEED */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 rounded-3xl border border-[#5C6CA8]/20 bg-[#F9FBFF] text-[#18203B] space-y-4 shadow-[0_18px_42px_-26px_rgba(56,72,128,0.24)]">
            <div className="flex items-center justify-between pb-3 border-b border-[#5C6CA8]/14">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-[#EFEAF9] flex items-center justify-center text-[#4E458E] shrink-0">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#18203B] font-['Syne']">
                    Live Client Reviews
                  </h3>
                  <p className="text-xs text-[#566085]">
                    Real-time customer feedback &amp; testimonials
                  </p>
                </div>
              </div>

              {onNavigateToTab && (
                <button
                  type="button"
                  onClick={() => onNavigateToTab('testimonials')}
                  className="btn-effect-magnetic-outline px-3 py-1.5 text-xs font-semibold text-[#4E458E] flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span className="tabular-nums">All ({testimonials.length})</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Rating Stars Summary */}
            <div className="p-4 rounded-2xl bg-[#F4F8FE] flex items-center justify-between gap-4">
              <div>
                <div className="text-3xl font-bold text-[#18203B] font-mono tabular-nums">
                  {averageRating}
                </div>
                <div className="flex items-center gap-1 mt-0.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-3.5 h-3.5 ${
                        star <= Math.round(averageRating) ? 'fill-[#DF8762] text-[#DF8762]' : 'text-[#5C6CA8]/25'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-[11px] text-[#566085] block mt-1 tabular-nums">
                  Based on {testimonials.length} reviews
                </span>
              </div>

              <div className="space-y-1.5 text-[11px] text-[#566085] flex-1 max-w-[170px]">
                {ratingDistribution.slice(0, 3).map((r) => (
                  <div key={r.stars} className="flex items-center gap-2">
                    <span className="w-12 text-[#566085]">{r.stars}</span>
                    <div className="flex-1 bg-white rounded-full h-1.5 overflow-hidden">
                      <div
                        className="h-1.5 rounded-full"
                        style={{
                          backgroundColor: r.color,
                          width: `${testimonials.length > 0 ? (r.count / testimonials.length) * 100 : 0}%`,
                        }}
                      />
                    </div>
                    <span className="font-mono tabular-nums text-[#18203B] font-bold">{r.count}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Live Reviews Feed List */}
            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
              {testimonials.length === 0 ? (
                <div className="py-8 text-center text-[#566085] text-xs">
                  No client reviews submitted yet.
                </div>
              ) : (
                testimonials.slice(0, 5).map((review) => (
                  <div
                    key={review.id}
                    className="p-3.5 rounded-2xl bg-[#F4F8FE] space-y-2 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-semibold text-[#18203B] block">{review.author}</span>
                        <div className="flex items-center gap-1.5 text-[11px] text-[#566085] flex-wrap">
                          <span className="capitalize">{review.eventType}</span>
                          {review.companyOrEvent && (
                            <>
                              <span>·</span>
                              <span>{review.companyOrEvent}</span>
                            </>
                          )}
                          <span>·</span>
                          <span className="tabular-nums">{review.date}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-0.5 shrink-0">
                        {[...Array(review.rating)].map((_, i) => (
                          <Star key={i} className="w-3 h-3 fill-[#DF8762] text-[#DF8762]" />
                        ))}
                      </div>
                    </div>

                    <p className="text-[#566085] text-xs italic leading-relaxed line-clamp-2">
                      "{review.content}"
                    </p>

                    <div className="flex items-center justify-between pt-2 border-t border-[#5C6CA8]/14 text-[11px]">
                      <span className="text-[#566085]">
                        Status:{' '}
                        <strong className={review.approved ? 'text-[#2B5C8F]' : 'text-[#B55432]'}>
                          {review.approved ? 'Live Approved' : 'Pending Review'}
                        </strong>
                      </span>

                      {!review.approved && (
                        <button
                          type="button"
                          onClick={() => approveTestimonial(review.id)}
                          className="btn-effect-peach px-3 py-1 text-[11px] font-bold cursor-pointer whitespace-nowrap shrink-0"
                        >
                          Approve Review
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
