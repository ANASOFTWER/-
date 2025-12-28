import React, { useState, useRef } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { Button } from './components/Button';
import { generateRoomDesign } from './services/geminiService';
import { RoomType, DesignStyle } from './types';

function App() {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [furnitureImage, setFurnitureImage] = useState<string | null>(null); // New state for furniture
  const [showFurnitureUpload, setShowFurnitureUpload] = useState(false); // Toggle for furniture section
  
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [roomType, setRoomType] = useState<RoomType>(RoomType.LIVING_ROOM);
  const [designStyle, setDesignStyle] = useState<DesignStyle>(DesignStyle.MODERN);
  const [additionalPrompt, setAdditionalPrompt] = useState('');

  const resultSectionRef = useRef<HTMLDivElement>(null);

  const handleReset = () => {
    setOriginalImage(null);
    setFurnitureImage(null);
    setGeneratedImage(null);
    setError(null);
    setAdditionalPrompt('');
    setShowFurnitureUpload(false);
  };

  const handleGenerate = async () => {
    if (!originalImage) {
      setError("الرجاء رفع صورة الغرفة أولاً");
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const resultImage = await generateRoomDesign({
        image: originalImage,
        furnitureImage: furnitureImage || undefined,
        roomType,
        style: designStyle,
        additionalPrompt: additionalPrompt.trim()
      });
      
      setGeneratedImage(resultImage);
      
      // Smooth scroll to result
      setTimeout(() => {
        resultSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);

    } catch (err: any) {
      setError(err.message || "حدث خطأ غير متوقع");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50/30 pb-20">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-lg">
              AI
            </div>
            <h1 className="text-xl font-bold text-indigo-900">المصمم الذكي</h1>
          </div>
          <a href="#" className="text-sm text-slate-500 hover:text-indigo-600 font-medium">عن التطبيق</a>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {/* Intro */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-4 leading-tight">
            جدد ديكور منزلك <span className="text-indigo-600">بذكاء</span>
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            ارفع صورة لأي غرفة، ويمكنك أيضًا دمج قطع أثاثك الخاصة في التصميم الجديد بلمسة واحدة.
          </p>
        </div>

        {/* Input Section */}
        <div className="bg-white rounded-3xl shadow-xl shadow-indigo-100 overflow-hidden border border-slate-100">
          <div className="grid md:grid-cols-2 gap-0">
            
            {/* Left: Main Room Image Upload */}
            <div className="p-8 border-b md:border-b-0 md:border-l border-slate-100 bg-slate-50/50">
              <h3 className="font-bold text-lg text-slate-800 mb-4 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-sm">1</span>
                ارفع صورة الغرفة
              </h3>
              <ImageUploader 
                onImageSelected={setOriginalImage} 
                selectedImage={originalImage}
                label="اضغط لرفع صورة الغرفة"
              />
              {originalImage && (
                <div className="mt-4 flex justify-center">
                   <button onClick={handleReset} className="text-sm text-red-500 hover:underline">
                     حذف الصورة والبدء من جديد
                   </button>
                </div>
              )}
            </div>

            {/* Right: Controls & Furniture */}
            <div className="p-8 flex flex-col justify-center">
              <h3 className="font-bold text-lg text-slate-800 mb-6 flex items-center gap-2">
                 <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-sm">2</span>
                 إعدادات التصميم
              </h3>

              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">نوع الغرفة</label>
                    <select 
                      value={roomType}
                      onChange={(e) => setRoomType(e.target.value as RoomType)}
                      className="w-full px-3 py-3 rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm"
                    >
                      {Object.values(RoomType).map((type) => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">النمط</label>
                    <select 
                      value={designStyle}
                      onChange={(e) => setDesignStyle(e.target.value as DesignStyle)}
                      className="w-full px-3 py-3 rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm"
                    >
                      {Object.values(DesignStyle).map((style) => (
                        <option key={style} value={style}>{style}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Optional Furniture Upload */}
                <div className="border rounded-xl p-4 bg-slate-50 border-slate-200">
                  <div className="flex items-center justify-between mb-2 cursor-pointer" onClick={() => setShowFurnitureUpload(!showFurnitureUpload)}>
                    <label className="text-sm font-bold text-slate-700 flex items-center gap-2 cursor-pointer">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-indigo-500" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 2a4 4 0 00-4 4v1H5a1 1 0 00-.994.89l-1 9A1 1 0 004 18h12a1 1 0 001-1.11l-1-9A1 1 0 0015 7h-1V6a4 4 0 00-4-4zm2 5V6a2 2 0 10-4 0v1h4zm-6 3a1 1 0 112 0 1 1 0 01-2 0zm7-1a1 1 0 100 2 1 1 0 000-2z" clipRule="evenodd" />
                      </svg>
                      دمج قطعة أثاث (اختياري)
                    </label>
                    <span className={`transform transition-transform text-slate-400 ${showFurnitureUpload ? 'rotate-180' : ''}`}>
                       ▼
                    </span>
                  </div>
                  
                  {showFurnitureUpload && (
                    <div className="mt-3 animate-in slide-in-from-top-2 duration-200">
                      <p className="text-xs text-slate-500 mb-3">ارفع صورة للكنب، السرير، أو أي قطعة تريد وضعها في الغرفة.</p>
                      <ImageUploader 
                         onImageSelected={setFurnitureImage}
                         selectedImage={furnitureImage}
                         className="h-32 md:h-40 border-indigo-200 bg-white"
                         label="صورة الأثاث"
                      />
                      {furnitureImage && (
                        <button 
                          onClick={(e) => { e.stopPropagation(); setFurnitureImage(null); }}
                          className="text-xs text-red-500 mt-2 hover:underline"
                        >
                          إزالة قطعة الأثاث
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">تعليمات إضافية</label>
                  <textarea
                    rows={2}
                    placeholder="أضف أي تفاصيل أخرى..."
                    value={additionalPrompt}
                    onChange={(e) => setAdditionalPrompt(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow outline-none resize-none text-sm"
                  />
                </div>

                {error && (
                  <div className="p-3 bg-red-50 text-red-600 rounded-xl text-sm border border-red-100">
                    {error}
                  </div>
                )}

                <Button 
                  onClick={handleGenerate} 
                  isLoading={isLoading} 
                  disabled={!originalImage}
                  className="w-full text-lg shadow-lg shadow-indigo-200 mt-2"
                >
                  {isLoading ? 'جاري التصميم...' : 'صمم الآن ✨'}
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Results Section */}
        {(generatedImage || isLoading) && (
           <div ref={resultSectionRef} className="mt-12 animate-in fade-in slide-in-from-bottom-10 duration-700">
              <div className="flex items-center gap-4 mb-6">
                <div className="h-px flex-1 bg-slate-200"></div>
                <h2 className="text-2xl font-bold text-slate-900">النتيجة النهائية</h2>
                <div className="h-px flex-1 bg-slate-200"></div>
              </div>

              <div className="grid md:grid-cols-2 gap-8">
                {/* Original (Comparison) */}
                <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col h-full">
                  <span className="inline-block px-3 py-1 bg-slate-100 text-slate-600 text-xs font-bold rounded-full mb-3 self-start">المدخلات (قبل)</span>
                  
                  <div className="flex flex-col gap-4 flex-1">
                    <div className="aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 relative">
                       <img src={originalImage!} alt="Original Room" className="w-full h-full object-cover" />
                       <div className="absolute bottom-0 right-0 bg-black/50 text-white text-xs px-2 py-1 rounded-tl-md">الغرفة</div>
                    </div>
                    
                    {furnitureImage && (
                      <div className="flex items-center gap-4 p-3 bg-slate-50 rounded-xl border border-slate-200">
                        <div className="w-16 h-16 rounded-lg overflow-hidden bg-white border border-slate-200 flex-shrink-0">
                          <img src={furnitureImage} alt="Furniture" className="w-full h-full object-cover" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-700">تم دمج قطعة الأثاث</p>
                          <p className="text-xs text-slate-500">تمت إضافة هذه القطعة إلى التصميم الجديد</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Generated */}
                <div className="bg-white p-4 rounded-2xl shadow-lg border border-indigo-100 relative overflow-hidden flex flex-col h-full">
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>
                  <span className="inline-block px-3 py-1 bg-indigo-100 text-indigo-700 text-xs font-bold rounded-full mb-3 self-start">بعد ({designStyle})</span>
                  
                  <div className="aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 relative group flex-1">
                    {isLoading ? (
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-50 text-slate-400">
                         <div className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-4"></div>
                         <p className="animate-pulse">جاري معالجة الديكور ودمج الأثاث...</p>
                      </div>
                    ) : (
                      <>
                        <img src={generatedImage!} alt="Generated Design" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                        <a 
                          href={generatedImage!} 
                          download={`design-${designStyle}-${new Date().getTime()}.png`}
                          className="absolute bottom-4 left-4 bg-white/90 backdrop-blur text-slate-800 p-3 rounded-full shadow-lg hover:scale-110 transition-all z-10"
                          title="تحميل الصورة"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                          </svg>
                        </a>
                      </>
                    )}
                  </div>
                </div>
              </div>
           </div>
        )}

      </main>
      
      {/* Footer */}
      <footer className="fixed bottom-0 w-full text-center py-4 text-slate-400 text-sm pointer-events-none">
        <span className="bg-white/80 px-4 py-1 rounded-full backdrop-blur-sm shadow-sm pointer-events-auto">
          تم تصميمه بواسطة Wolf AI Studio
        </span>
      </footer>
    </div>
  );
}

export default App;