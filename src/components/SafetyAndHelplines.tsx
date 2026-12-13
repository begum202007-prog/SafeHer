import React, { useEffect, useRef, useState } from 'react';
import {
  Ambulance,
  Baby,
  Flame,
  Laptop,
  PhoneCall,
  Shield,
  ShieldAlert,
  Siren,
} from 'lucide-react';
import type { TranslationBundle } from '../i18n/translations';
import type {
  GpsPosition,
  HelplineItem,
  LanguageCode,
  LiveAddress,
  PoliceStation,
} from '../types';
import { AiDangerDetector } from './AiDangerDetector';
import { FakeCallPanel } from './FakeCallSystem';

interface SafetyAndHelplinesProps {
  helplinesT: TranslationBundle['helplines'];
  tipsT: TranslationBundle['safetyTips'];
  aiDangerT: TranslationBundle['aiDanger'];
  fakeCallT: TranslationBundle['fakeCall'];
  language: LanguageCode;
  gps: GpsPosition | null;
  liveAddress: LiveAddress | null;
  nearestStation: PoliceStation | null;
  focusSection: 'ai-danger' | 'fake-call' | null;
  onFocusHandled: () => void;
  onEscalateSos: () => void;
  onEscalateSafeRoute: () => void;
  // Fake Call Panel props
  selectedPresetIdx: number;
  callerName: string;
  callerPhone: string;
  delaySeconds: number;
  fakeCallCountdown: number | null;
  onSelectPreset: (idx: number) => void;
  onChangeCallerName: (name: string) => void;
  onChangeCallerPhone: (phone: string) => void;
  onChangeDelay: (sec: number) => void;
  onStartFakeCall: () => void;
  onCancelFakeCallCountdown: () => void;
}

const HELPLINES: HelplineItem[] = [
  { number: '112', key: 'national', accent: 'pink' },
  { number: '181', key: 'women', accent: 'purple' },
  { number: '100', key: 'police', accent: 'navy' },
  { number: '101', key: 'fire', accent: 'pink' },
  { number: '102', key: 'ambulance', accent: 'purple' },
  { number: '1098', key: 'child', accent: 'navy' },
  { number: '1930', key: 'cyber', accent: 'purple' },
];

type TipCategoryKey = 'all' | 'personal' | 'travel' | 'online' | 'emergency' | 'selfDefense';

const TIP_IMAGES: Partial<Record<Exclude<TipCategoryKey, 'all'>, string>> = {
  personal: '/src/assets/images/tip_personal_safety_1797002864202.jpg',
  travel: '/src/assets/images/tip_travel_safety_1797002864475.jpg',
  online: '/src/assets/images/tip_online_safety_1797002865971.jpg',
  selfDefense: '/src/assets/images/tip_self_defense_1797002866617.jpg',
};

function renderHelplineIcon(key: HelplineItem['key']) {
  switch (key) {
    case 'national':
      return <ShieldAlert className="w-6 h-6" />;
    case 'women':
      return <Shield className="w-6 h-6" />;
    case 'police':
      return <Siren className="w-6 h-6" />;
    case 'fire':
      return <Flame className="w-6 h-6" />;
    case 'ambulance':
      return <Ambulance className="w-6 h-6" />;
    case 'child':
      return <Baby className="w-6 h-6" />;
    case 'cyber':
      return <Laptop className="w-6 h-6" />;
  }
}

export const SafetyAndHelplines: React.FC<SafetyAndHelplinesProps> = ({
  helplinesT,
  tipsT,
  aiDangerT,
  fakeCallT,
  language,
  gps,
  liveAddress,
  nearestStation,
  focusSection,
  onFocusHandled,
  onEscalateSos,
  onEscalateSafeRoute,
  selectedPresetIdx,
  callerName,
  callerPhone,
  delaySeconds,
  fakeCallCountdown,
  onSelectPreset,
  onChangeCallerName,
  onChangeCallerPhone,
  onChangeDelay,
  onStartFakeCall,
  onCancelFakeCallCountdown,
}) => {
  const [selectedCat, setSelectedCat] = useState<TipCategoryKey>('all');
  const [failedImgs, setFailedImgs] = useState<Record<string, boolean>>({});
  const aiDangerRef = useRef<HTMLDivElement | null>(null);
  const fakeCallRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (focusSection === 'ai-danger') {
      aiDangerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      onFocusHandled();
    } else if (focusSection === 'fake-call') {
      fakeCallRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      onFocusHandled();
    }
  }, [focusSection, onFocusHandled]);

  const tipKeys: Exclude<TipCategoryKey, 'all'>[] = [
    'personal',
    'travel',
    'online',
    'emergency',
    'selfDefense',
  ];

  const visibleTips = selectedCat === 'all' ? tipKeys : [selectedCat];

  return (
    <div className="space-y-12">
      {/* AI Danger Detection */}
      <div ref={aiDangerRef}>
        <AiDangerDetector
          t={aiDangerT}
          language={language}
          gps={gps}
          liveAddress={liveAddress}
          nearestStation={nearestStation}
          onEscalateSos={onEscalateSos}
          onEscalateFakeCall={onStartFakeCall}
          onEscalateSafeRoute={onEscalateSafeRoute}
        />
      </div>

      {/* Fake Call Escape Simulator & How to Use Guide */}
      <div ref={fakeCallRef}>
        <FakeCallPanel
          t={fakeCallT}
          selectedPresetIdx={selectedPresetIdx}
          callerName={callerName}
          callerPhone={callerPhone}
          delaySeconds={delaySeconds}
          countdownRemaining={fakeCallCountdown}
          onSelectPreset={onSelectPreset}
          onChangeCallerName={onChangeCallerName}
          onChangeCallerPhone={onChangeCallerPhone}
          onChangeDelay={onChangeDelay}
          onStartFakeCall={onStartFakeCall}
          onCancelCountdown={onCancelFakeCallCountdown}
        />
      </div>

      {/* Indian Emergency Helplines */}
      <section className="space-y-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {helplinesT.title}
          </h1>
          <p className="text-sm text-slate-600 mt-1">{helplinesT.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {HELPLINES.map((item) => {
            const copy = helplinesT.items[item.key];
            const iconStyle =
              item.accent === 'pink'
                ? 'bg-pink-100 text-pink-700'
                : item.accent === 'purple'
                  ? 'bg-purple-100 text-purple-700'
                  : 'bg-slate-900 text-white';

            return (
              <div
                key={item.number}
                className="rounded-2xl bg-white border border-slate-200 p-5 flex flex-col justify-between gap-4"
              >
                <div className="flex items-start gap-3.5">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${iconStyle}`}>
                    {renderHelplineIcon(item.key)}
                  </div>
                  <div className="min-w-0">
                    <div className="text-2xl font-extrabold text-slate-900 tabular-nums leading-none" dir="ltr">
                      {item.number}
                    </div>
                    <h2 className="text-base font-bold text-slate-900 mt-1.5">{copy.title}</h2>
                    <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                      {copy.desc}
                    </p>
                  </div>
                </div>

                <a
                  href={`tel:${item.number}`}
                  className="min-h-[46px] w-full px-4 py-2.5 rounded-xl bg-pink-600 text-white text-sm font-bold hover:bg-pink-700 transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span>
                    {helplinesT.callNow} · {item.number}
                  </span>
                </a>
              </div>
            );
          })}
        </div>
      </section>

      {/* Safety Tips & Illustrated Guides */}
      <section className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{tipsT.title}</h2>
            <p className="text-sm text-slate-600 mt-1 max-w-2xl">{tipsT.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl border border-slate-200">
            {(Object.keys(tipsT.categories) as TipCategoryKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedCat(key)}
                className={`min-h-[38px] px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  selectedCat === key
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tipsT.categories[key]}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {visibleTips.map((key) => {
            const card = tipsT.cards[key];
            const imgSrc = TIP_IMAGES[key];

            return (
              <article
                key={key}
                className="rounded-3xl bg-white border border-slate-200 overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3] w-full bg-slate-100 overflow-hidden">
                  {imgSrc && !failedImgs[key] ? (
                    <img
                      src={imgSrc}
                      alt={card.title}
                      referrerPolicy="no-referrer"
                      onError={() => setFailedImgs((prev) => ({ ...prev, [key]: true }))}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    /* Custom inline geometric SVG visual for Emergency Awareness */
                    <div className="w-full h-full bg-gradient-to-br from-slate-950 via-purple-950 to-pink-900 flex items-center justify-center p-8">
                      <svg
                        viewBox="0 0 240 160"
                        className="w-full max-w-[240px] h-auto"
                        aria-hidden="true"
                      >
                        <circle cx="120" cy="80" r="64" fill="none" stroke="#F472B6" strokeOpacity="0.3" strokeWidth="2" />
                        <circle cx="120" cy="80" r="46" fill="none" stroke="#C084FC" strokeOpacity="0.45" strokeWidth="2" />
                        <path
                          d="M120 34L76 54v32c0 28 19 53 44 61 25-8 44-33 44-61V54l-44-20z"
                          fill="#E11D74"
                          fillOpacity="0.9"
                          stroke="#FFFFFF"
                          strokeWidth="3"
                        />
                        <path d="M120 68v24M108 80h24" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" />
                      </svg>
                    </div>
                  )}
                </div>

                <div className="p-6 space-y-4 flex-1 flex flex-col">
                  <div>
                    <div className="text-xs font-semibold text-purple-700">
                      {tipsT.categories[key]}
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mt-1">{card.title}</h3>
                    <p className="text-sm text-slate-600 mt-1">{card.summary}</p>
                  </div>

                  <ul className="space-y-2.5 text-sm text-slate-700 pt-2 border-t border-slate-100">
                    {card.points.map((pt, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="font-bold text-pink-600 tabular-nums shrink-0">
                          0{idx + 1}.
                        </span>
                        <span className="leading-relaxed">{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
