import React from 'react';

export function Hero() {
  return (
    <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
      {/* Modern gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 via-white to-cyan-50/30 dark:from-gray-900 dark:via-gray-950 dark:to-slate-900" />

      {/* Decorative elements */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl px-4">
        <div className="relative z-10 text-center max-w-5xl mx-auto">
          <h1 className="heading-hero mb-6 animate-[fade-in-up_0.8s_ease-out]">
            خدمات رقمية وذكاء اصطناعي
          </h1>
          <p className="text-xl md:text-2xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto mb-8 leading-relaxed">
            نقدم حلولاً تقنية مبتكرة لتطوير أعمالك باستخدام أحدث تقنيات الذكاء الاصطناعي والتصميم الحديث
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <a
              href="#products"
              className="btn-primary group relative overflow-hidden"
            >
              <span className="relative z-10">تصفح منتجاتنا</span>
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-cyan-500 transform -translate-x-full group-hover:animate-shine" />
            </a>
            <a
              href="#services"
              className="btn-secondary border-2 border-gray-200 dark:border-gray-700 hover:border-blue-500 dark:hover:border-blue-400 text-gray-800 dark:text-gray-100 group"
            >
              <span className="flex items-center gap-2">
                استكشف خدماتنا
                <svg className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </span>
            </a>
          </div>

          {/* Stats preview */}
          <div className="mt-12 grid grid-cols-3 gap-8 max-w-2xl mx-auto">
            <div className="text-center">
              <div className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent">+500+</div>
              <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">عميل سعيد</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-500 bg-clip-text text-transparent">+200+</div>
              <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">مشروع مكتمل</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">98%</div>
              <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">معدل الرضا</div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating decorative shapes */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-blue-400/10 dark:bg-blue-600/10 rounded-full blur-3xl" />
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-400/10 dark:bg-purple-600/10 rounded-full blur-3xl" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-cyan-400/5 dark:bg-cyan-600/5 rounded-full blur-3xl" />
    </section>
  );
}
