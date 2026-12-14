import React, { useRef, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  Camera,
  CheckCircle2,
  Loader2,
  Mic,
  Navigation,
  PhoneCall,
  PhoneIncoming,
  ShieldAlert,
  Sparkles,
  Square,
  Trash2,
} from 'lucide-react';
import type { TranslationBundle } from '../i18n/translations';
import type {
  DangerAnalysisResult,
  DangerRiskLevel,
  GpsPosition,
  LanguageCode,
  LiveAddress,
  PoliceStation,
} from '../types';
import { formatDistance } from '../utils/location';

interface AiDangerDetectorProps {
  t: TranslationBundle['aiDanger'];
  language: LanguageCode;
  gps: GpsPosition | null;
  liveAddress: LiveAddress | null;
  nearestStation: PoliceStation | null;
  onEscalateSos: () => void;
  onEscalateFakeCall: () => void;
  onEscalateSafeRoute: () => void;
}

function fileToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const res = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = res.indexOf(',');
      resolve(commaIdx >= 0 ? res.slice(commaIdx + 1) : res);
    };
    reader.onerror = () => reject(new Error('Failed to read media attachment.'));
    reader.readAsDataURL(blob);
  });
}

async function encodeImageForAnalysis(file: File): Promise<{ mimeType: string; dataBase64: string }> {
  const mime = (file.type || 'image/jpeg').toLowerCase();
  const isNativeWeb = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(mime);
  if (isNativeWeb && file.size <= 900 * 1024) {
    return {
      mimeType: mime === 'image/jpg' ? 'image/jpeg' : mime,
      dataBase64: await fileToBase64(file),
    };
  }
  return new Promise((resolve, reject) => {
    const objUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objUrl);
      const maxDim = 1280;
      const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        void fileToBase64(file).then((b64) => resolve({ mimeType: 'image/jpeg', dataBase64: b64 })).catch(reject);
        return;
      }
      ctx.drawImage(img, 0, 0, w, h);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
      const commaIdx = dataUrl.indexOf(',');
      resolve({
        mimeType: 'image/jpeg',
        dataBase64: commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl,
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(objUrl);
      void fileToBase64(file)
        .then((b64) => resolve({ mimeType: mime === 'image/jpg' ? 'image/jpeg' : mime, dataBase64: b64 }))
        .catch(reject);
    };
    img.src = objUrl;
  });
}

function getRiskStyle(level: DangerRiskLevel) {
  switch (level) {
    case 'safe':
      return {
        box: 'bg-emerald-50 border-emerald-200 text-emerald-950',
        scoreBg: 'bg-emerald-600 text-white',
        icon: <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0" />,
      };
    case 'caution':
      return {
        box: 'bg-amber-50 border-amber-300 text-amber-950',
        scoreBg: 'bg-amber-500 text-slate-950',
        icon: <AlertTriangle className="w-6 h-6 text-amber-700 shrink-0" />,
      };
    case 'high':
      return {
        box: 'bg-orange-50 border-orange-300 text-orange-950',
        scoreBg: 'bg-orange-600 text-white',
        icon: <ShieldAlert className="w-6 h-6 text-orange-700 shrink-0" />,
      };
    case 'critical':
      return {
        box: 'bg-rose-50 border-rose-300 text-rose-950',
        scoreBg: 'bg-rose-600 text-white',
        icon: <AlertOctagon className="w-6 h-6 text-rose-700 shrink-0" />,
      };
  }
}

export const AiDangerDetector: React.FC<AiDangerDetectorProps> = ({
  t,
  language,
  gps,
  liveAddress,
  nearestStation,
  onEscalateSos,
  onEscalateFakeCall,
  onEscalateSafeRoute,
}) => {
  const [situation, setSituation] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DangerAnalysisResult | null>(null);

  const [mediaAttachment, setMediaAttachment] = useState<{
    kind: 'photo' | 'audio';
    mimeType: string;
    dataBase64: string;
  } | null>(null);

  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordStopTimerRef = useRef<number | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  const handlePhotoSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      setError('Image is larger than 15 MB. Please choose a smaller photo.');
      return;
    }
    try {
      const encoded = await encodeImageForAnalysis(file);
      setMediaAttachment({
        kind: 'photo',
        mimeType: encoded.mimeType,
        dataBase64: encoded.dataBase64,
      });
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to attach photo.');
    }
  };

  const stopRecording = () => {
    if (recordStopTimerRef.current !== null) {
      window.clearTimeout(recordStopTimerRef.current);
      recordStopTimerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const startAudioCapture = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === 'undefined') {
      setError('Microphone recording is not supported in this browser.');
      return;
    }
    setError(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const preferredMime = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : '';
      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);

      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        const mimeType = (recorder.mimeType || 'audio/webm').split(';')[0];
        const blob = new Blob(chunks, { type: mimeType });
        if (blob.size > 0) {
          if (blob.size > 4.5 * 1024 * 1024) {
            setError('Recorded audio is larger than 4.5 MB. Please record a shorter clip.');
            setIsRecording(false);
            return;
          }
          try {
            const dataBase64 = await fileToBase64(blob);
            setMediaAttachment({ kind: 'audio', mimeType, dataBase64 });
          } catch {
            setError('Failed to encode recorded audio.');
          }
        }
        setIsRecording(false);
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);

      recordStopTimerRef.current = window.setTimeout(() => {
        stopRecording();
      }, 8000);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Microphone permission was denied. You can still describe your situation in text.',
      );
      setIsRecording(false);
    }
  };

  const handleAnalyze = async (overrideText?: string) => {
    const textToSend = (overrideText ?? situation).trim();
    if (!textToSend && !mediaAttachment) {
      setError(t.inputPlaceholder);
      return;
    }

    setAnalyzing(true);
    setError(null);

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 35000);

    try {
      const response = await fetch('/api/analyze-danger', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        signal: controller.signal,
        body: JSON.stringify({
          situation: textToSend,
          language,
          locationContext: {
            address: liveAddress?.formatted,
            latitude: gps?.latitude,
            longitude: gps?.longitude,
            nearestPolice: nearestStation
              ? `${nearestStation.name} (${formatDistance(nearestStation.distanceMeters)})`
              : undefined,
            localTime: new Date().toLocaleTimeString(),
          },
          media: mediaAttachment
            ? {
                mimeType: mediaAttachment.mimeType,
                dataBase64: mediaAttachment.dataBase64,
              }
            : undefined,
        }),
      });

      const rawText = await response.text();
      let payload: (Partial<DangerAnalysisResult> & { error?: string }) | null = null;
      if (rawText.trim()) {
        try {
          const parsed = JSON.parse(rawText) as unknown;
          if (parsed && typeof parsed === 'object') {
            payload = parsed as Partial<DangerAnalysisResult> & { error?: string };
          }
        } catch {
          // Proxy, gateway, or server returned HTML/plain-text instead of JSON
          payload = null;
        }
      }

      if (!response.ok || !payload) {
        if (response.status === 413) {
          throw new Error('Attached photo or audio clip is too large. Please use a smaller file.');
        }
        if (payload?.error) {
          throw new Error(payload.error);
        }
        const trimmed = rawText.trim();
        const looksLikeGatewayPage = /^<!doctype|<html|^the page\b/i.test(trimmed);
        if (looksLikeGatewayPage || !payload) {
          throw new Error(
            `The server returned an unexpected response (HTTP ${response.status || 502}). Please retry in a moment — or tap SOS / Call 112 immediately in an emergency.`,
          );
        }
        throw new Error(`AI analysis failed (HTTP ${response.status}). Please try again.`);
      }

      if (payload.error && !payload.summary) {
        throw new Error(payload.error);
      }

      const validLevels: DangerRiskLevel[] = ['safe', 'caution', 'high', 'critical'];
      const normalizedLevel: DangerRiskLevel =
        payload.riskLevel && validLevels.includes(payload.riskLevel) ? payload.riskLevel : 'caution';
      const normalizedScore =
        typeof payload.riskScore === 'number' && Number.isFinite(payload.riskScore)
          ? Math.max(0, Math.min(100, Math.round(payload.riskScore)))
          : 50;
      const normalizedSummary =
        typeof payload.summary === 'string' && payload.summary.trim()
          ? payload.summary.trim()
          : 'Situational assessment completed. Stay alert and keep emergency options ready.';
      const normalizedActions = Array.isArray(payload.immediateActions)
        ? payload.immediateActions.filter((a): a is string => typeof a === 'string' && a.trim().length > 0)
        : [];

      setResult({
        riskLevel: normalizedLevel,
        riskScore: normalizedScore,
        summary: normalizedSummary,
        immediateActions:
          normalizedActions.length > 0
            ? normalizedActions
            : ['Move toward a well-lit public place and keep 112 / SOS ready.'],
        recommendedAction: payload.recommendedAction || 'safe_route',
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setError('AI request timed out. Please try again — or tap SOS / Call 112 in an emergency.');
      } else {
        setError(err instanceof Error ? err.message : 'Unable to complete AI danger detection.');
      }
    } finally {
      window.clearTimeout(timer);
      setAnalyzing(false);
    }
  };

  const riskStyle = result ? getRiskStyle(result.riskLevel) : null;

  return (
    <section className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 space-y-6">
      <div className="flex items-start gap-3.5">
        <div className="w-12 h-12 rounded-2xl bg-pink-100 text-pink-700 flex items-center justify-center shrink-0">
          <Sparkles className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">{t.title}</h2>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl leading-relaxed">{t.subtitle}</p>
        </div>
      </div>

      {/* Quick Scenario Buttons */}
      <div className="space-y-2">
        <div className="text-xs font-semibold text-slate-500">{t.quickScenariosLabel}</div>
        <div className="flex flex-wrap gap-2">
          {t.quickScenarios.map((scenario, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setSituation(scenario);
                void handleAnalyze(scenario);
              }}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-50 hover:bg-purple-50 border border-slate-200 hover:border-purple-300 text-xs font-semibold text-slate-800 text-left transition-colors cursor-pointer"
            >
              {scenario}
            </button>
          ))}
        </div>
      </div>

      {/* Situation Textarea + Media Attachments */}
      <div className="space-y-3">
        <label htmlFor="ai-danger-textarea" className="block text-xs font-semibold text-slate-600">
          {t.inputLabel}
        </label>
        <textarea
          id="ai-danger-textarea"
          rows={3}
          value={situation}
          onChange={(e) => setSituation(e.target.value)}
          placeholder={t.inputPlaceholder}
          maxLength={1500}
          className="w-full px-4 py-3 rounded-2xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-pink-600"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <input
              ref={photoInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => void handlePhotoSelected(e)}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => photoInputRef.current?.click()}
              className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-800 inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Camera className="w-4 h-4 text-purple-700" />
              <span>{t.attachPhoto}</span>
            </button>

            {!isRecording ? (
              <button
                type="button"
                onClick={() => void startAudioCapture()}
                className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-800 inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <Mic className="w-4 h-4 text-pink-600" />
                <span>{t.recordAudio}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={stopRecording}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-amber-400 text-slate-950 text-xs font-extrabold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap animate-pulse"
              >
                <Square className="w-4 h-4 fill-current" />
                <span>{t.stopRecording}</span>
              </button>
            )}

            {mediaAttachment && (
              <button
                type="button"
                onClick={() => setMediaAttachment(null)}
                className="min-h-[42px] px-3.5 py-2 rounded-xl bg-purple-50 border border-purple-200 text-purple-900 text-xs font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <span>
                  {mediaAttachment.kind === 'photo' ? t.photoAttached : t.audioAttached}
                </span>
                <Trash2 className="w-3.5 h-3.5 text-rose-600" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => void handleAnalyze()}
            disabled={analyzing || isRecording}
            className="min-h-[48px] px-6 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 disabled:opacity-65 text-white text-sm font-extrabold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
          >
            {analyzing ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4 text-pink-400" />
            )}
            <span>{analyzing ? t.analyzingBtn : t.analyzeBtn}</span>
          </button>
        </div>

        <p className="text-xs text-slate-500">{t.includeLocationLabel}</p>
      </div>

      {error && (
        <div className="rounded-2xl bg-amber-50 border border-amber-300 p-4 text-xs sm:text-sm text-amber-950 font-medium">
          {error}
        </div>
      )}

      {/* Structured AI Threat Result */}
      {result && riskStyle && (
        <div className={`rounded-2xl border p-5 sm:p-6 space-y-5 ${riskStyle.box}`}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              {riskStyle.icon}
              <div>
                <div className="text-xs font-semibold opacity-75">{t.summaryLabel}</div>
                <div className="text-lg sm:text-xl font-extrabold">
                  {t.riskLevels[result.riskLevel]}
                </div>
              </div>
            </div>

            <div className={`px-4 py-2 rounded-xl text-sm font-extrabold tabular-nums ${riskStyle.scoreBg}`}>
              {t.riskScoreLabel}: {result.riskScore}/100
            </div>
          </div>

          <p className="text-sm sm:text-base font-medium leading-relaxed">{result.summary}</p>

          <div className="space-y-2.5 pt-2 border-t border-black/10">
            <div className="text-xs font-bold uppercase tracking-wide opacity-80">
              {t.immediateStepsLabel}
            </div>
            <ul className="space-y-2 text-sm">
              {result.immediateActions.map((act, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="font-extrabold tabular-nums shrink-0">0{i + 1}.</span>
                  <span className="leading-relaxed">{act}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* 1-Tap Action Escalations */}
          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={onEscalateSos}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-pink-600 hover:bg-pink-700 text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <AlertOctagon className="w-4 h-4" />
              <span>{t.escalateSos}</span>
            </button>

            <a
              href="tel:100"
              className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap"
            >
              <PhoneCall className="w-4 h-4 text-pink-400" />
              <span>{t.escalatePolice}</span>
            </a>

            <button
              type="button"
              onClick={onEscalateFakeCall}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <PhoneIncoming className="w-4 h-4" />
              <span>{t.escalateFakeCall}</span>
            </button>

            <button
              type="button"
              onClick={onEscalateSafeRoute}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-900 text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Navigation className="w-4 h-4 text-purple-700" />
              <span>{t.escalateSafeRoute}</span>
            </button>
          </div>
        </div>
      )}

      <p className="text-xs text-slate-500">{t.disclaimer}</p>
    </section>
  );
};
