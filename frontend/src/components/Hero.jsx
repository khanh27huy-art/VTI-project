import React, { useState } from 'react';
import { Search, KeyRound, User, Sparkles, Plane } from 'lucide-react';

const Hero = ({ onCheckTicket, onGetAllTickets }) => {
  const [bookingCode, setBookingCode] = useState('');
  const [fullName, setFullName] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (bookingCode && fullName) {
      onCheckTicket(bookingCode, fullName);
    }
  };

  return (
    <section className="relative hero-gradient pt-12 pb-24 px-4 sm:px-6 lg:px-8 text-white overflow-hidden">
      {/* Background Decorators */}
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <div className="absolute top-10 left-10 w-96 h-96 bg-sky-400 rounded-full blur-3xl" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-blue-400 rounded-full blur-3xl" />
      </div>

      <div className="max-w-5xl mx-auto relative z-10">
        {/* Title */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md text-xs font-semibold text-sky-200 mb-4 border border-white/10">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            Tra Cứu Vé Máy Bay Thời Gian Thực
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
            Kiểm Tra Tình Trạng Vé Máy Bay
          </h1>
          <p className="mt-4 text-base sm:text-lg text-sky-100/90 font-medium">
            Nhập Mã Đặt Chỗ (Booking Code / PNR) và Họ Tên Hành Khách để xác thực và xem chi tiết chuyến bay.
          </p>
        </div>

        {/* Verification Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 text-slate-800 shadow-2xl shadow-blue-950/40 border border-slate-100">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              
              {/* Booking Code Input */}
              <div className="md:col-span-5 bg-slate-50 p-4 rounded-2xl border border-slate-200 hover:border-blue-500 transition">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1 flex items-center gap-1.5">
                  <KeyRound className="w-4 h-4 text-blue-600" /> Mã Đặt Chỗ (Booking Code)
                </label>
                <input
                  type="text"
                  required
                  value={bookingCode}
                  onChange={(e) => setBookingCode(e.target.value.toUpperCase())}
                  placeholder="Ví dụ: VN8899, VJ1520..."
                  className="w-full bg-transparent font-black text-slate-800 text-lg uppercase tracking-wider focus:outline-none placeholder:font-normal placeholder:text-slate-300 placeholder:normal-case"
                />
              </div>

              {/* Full Name Input */}
              <div className="md:col-span-4 bg-slate-50 p-4 rounded-2xl border border-slate-200 hover:border-blue-500 transition">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1 flex items-center gap-1.5">
                  <User className="w-4 h-4 text-sky-600" /> Họ & Tên Hành Khách
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ví dụ: NGUYEN VAN A"
                  className="w-full bg-transparent font-bold text-slate-800 text-base focus:outline-none placeholder:font-normal placeholder:text-slate-300"
                />
              </div>

              {/* Submit Button */}
              <div className="md:col-span-3">
                <button
                  type="submit"
                  className="w-full py-4 bg-gradient-to-r from-blue-600 to-sky-500 hover:from-blue-700 hover:to-sky-600 text-white font-extrabold rounded-2xl shadow-lg shadow-blue-500/30 flex items-center justify-center gap-2 transition transform hover:-translate-y-0.5"
                >
                  <Search className="w-5 h-5" />
                  <span>XÁC THỰC VÉ</span>
                </button>
              </div>

            </div>
          </form>

          <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Hoặc xem danh sách tất cả các vé đã tạo trong hệ thống</span>
            <button
              onClick={onGetAllTickets}
              className="text-blue-600 font-bold hover:underline flex items-center gap-1"
            >
              <Plane className="w-3.5 h-3.5" /> Xem tất cả vé
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
