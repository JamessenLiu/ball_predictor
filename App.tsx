'use client';

import React, { useState, useCallback } from 'react';
import { fetchLotteryHistory } from './services/lotteryService';
import { generatePredictions } from './services/geminiService';
import { Prediction, AppStatus } from './types';
import Ball from './components/Ball';
import { Loader2, Ticket, Sparkles, TrendingUp, AlertCircle } from 'lucide-react';

const App: React.FC = () => {
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleStart = useCallback(async () => {
    setStatus(AppStatus.FETCHING_HISTORY);
    setErrorMsg(null);
    setPredictions([]);

    try {
      // Step 1: Fetch History
      const history = await fetchLotteryHistory();
      
      if (history.length === 0) {
        throw new Error("未获取到足够的历史数据");
      }

      // Step 2: Analyze with Gemini
      setStatus(AppStatus.ANALYZING);
      const results = await generatePredictions(history);
      
      setPredictions(results);
      setStatus(AppStatus.SUCCESS);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "发生未知错误");
      setStatus(AppStatus.ERROR);
    }
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-gradient-to-tr from-red-500 to-blue-500 p-2 rounded-lg">
              <Ticket className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-red-600 to-blue-600">
              双色球 AI 预测
            </h1>
          </div>
          <div className="text-xs font-medium text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
            Powered by Gemini 3 Flash
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-4xl mx-auto px-4 py-8 w-full">
        
        {/* Hero / Intro */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 text-center mb-8">
          <h2 className="text-3xl font-extrabold text-slate-800 mb-4">
            AI 智能选号助手
          </h2>
          <p className="text-slate-600 mb-8 max-w-lg mx-auto leading-relaxed">
            基于 Google Gemini 强大的推理能力，分析历史开奖数据，结合概率统计模型，为您推荐 5 组高潜力号码。
          </p>
          
          <button
            onClick={handleStart}
            disabled={status === AppStatus.FETCHING_HISTORY || status === AppStatus.ANALYZING}
            className={`
              group relative inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-white transition-all duration-200 
              bg-gradient-to-r from-red-600 to-blue-600 rounded-full shadow-lg hover:shadow-xl hover:-translate-y-0.5
              disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:shadow-none
            `}
          >
            {status === AppStatus.IDLE || status === AppStatus.SUCCESS || status === AppStatus.ERROR ? (
              <>
                <Sparkles className="w-5 h-5 mr-2 animate-pulse" />
                开始预测号码
              </>
            ) : (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                {status === AppStatus.FETCHING_HISTORY ? "正在获取历史数据..." : "AI 正在深度分析..."}
              </>
            )}
          </button>
        </div>

        {/* Status Indicators */}
        {status === AppStatus.ANALYZING && (
          <div className="text-center py-12 animate-in fade-in zoom-in duration-500">
            <div className="inline-block p-4 bg-white rounded-full shadow-xl mb-4 relative">
               <div className="absolute inset-0 bg-blue-100 rounded-full animate-ping opacity-75"></div>
               <TrendingUp className="w-12 h-12 text-blue-600 relative z-10" />
            </div>
            <h3 className="text-xl font-semibold text-slate-800">正在计算概率模型</h3>
            <p className="text-slate-500 mt-2">分析冷热号码、区间分布与遗漏值...</p>
          </div>
        )}

        {/* Error Message */}
        {status === AppStatus.ERROR && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3 text-red-700 mb-8">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <p>{errorMsg}</p>
          </div>
        )}

        {/* Results */}
        {status === AppStatus.SUCCESS && predictions.length > 0 && (
          <div className="space-y-6 animate-in slide-in-from-bottom-8 duration-700">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-yellow-500" />
                本期推荐号码
              </h3>
              <span className="text-sm text-slate-500">
                仅供参考，理性购彩
              </span>
            </div>

            <div className="grid gap-4">
              {predictions.map((pred, index) => (
                <div 
                  key={index} 
                  className="bg-white rounded-xl shadow-sm border border-slate-100 p-5 transition-all hover:shadow-md hover:border-blue-100"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex flex-col gap-2">
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                        组合 #{index + 1}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {pred.red.map((num, i) => (
                          <Ball key={`r-${i}`} number={num} type="red" />
                        ))}
                        <div className="w-px h-10 bg-slate-200 mx-2 hidden md:block"></div>
                        <Ball number={pred.blue} type="blue" />
                      </div>
                    </div>
                    {pred.reasoning && (
                      <div className="md:w-1/3 bg-slate-50 p-3 rounded-lg text-sm text-slate-600 border border-slate-100">
                        <span className="font-semibold text-slate-700 block mb-1">推荐理由:</span>
                        {pred.reasoning}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-100 py-6 mt-auto">
        <div className="max-w-4xl mx-auto px-4 text-center text-slate-400 text-sm">
          <p>© {new Date().getFullYear()} SSQ AI Predictor.</p>
          <p className="mt-2 text-xs">
            免责声明：本工具仅供娱乐和技术研究，不保证中奖。彩票有风险，购买需谨慎。
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;